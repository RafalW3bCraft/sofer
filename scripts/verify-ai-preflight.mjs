import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.SOFER_SMOKE_URL;
if (!base) throw new Error('Set SOFER_SMOKE_URL to the deployed site.');
const browser = await chromium.launch();
const exchanges = [], violations = [], requests = [];
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(30000);
  await page.exposeFunction('recordCspViolation', event => violations.push(event));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', event => {
    window.recordCspViolation({ directive: event.effectiveDirective, blocked: event.blockedURI.split('?')[0] });
  }));
  page.on('response', response => {
    if (new URL(response.url()).hostname.endsWith('firebaseappcheck.googleapis.com')) exchanges.push(response.status());
  });
  // Abort all cloud inference requests BEFORE they reach the service. This
  // checks real App Check and SDK request construction, never an AI response.
  await page.route(/https:\/\/(firebasevertexai|generativelanguage)\.googleapis\.com\//, async route => {
    const request = route.request();
    const body = request.postDataJSON();
    requests.push({ blockedBeforeSend: true, appCheckHeaderPresent: Boolean(request.headers()['x-firebase-appcheck']), schemaPresent: Boolean(body?.generationConfig?.responseJsonSchema) });
    await route.abort();
  });
  await page.goto(new URL('/lessons/greetings-1', base).href);
  const tutor = page.locator('.ai-tutor').first();
  await tutor.locator('select').nth(1).selectOption('only_in_cloud');
  await tutor.getByRole('button', { name: 'Ask Sofer tutor', exact: true }).click();
  const deadline = Date.now() + 45000;
  while (!requests.length && Date.now() < deadline) await page.waitForTimeout(250);
  const passed = exchanges.includes(200) && requests.length > 0 && requests.every(r => r.appCheckHeaderPresent && r.schemaPresent) && !violations.length;
  const result = { base, checkedAt: new Date().toISOString(), scope: 'App Check and request construction only; zero model requests sent', passed, exchanges, requests, violations };
  await mkdir('test-results/hosting', { recursive: true });
  await writeFile('test-results/hosting/ai-preflight.json', JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
  if (!passed) process.exitCode = 1;
} finally {
  await browser.close();
}
