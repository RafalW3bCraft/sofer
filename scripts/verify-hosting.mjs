import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const base=process.env.SOFER_SMOKE_URL;
if (!base) throw new Error('Set SOFER_SMOKE_URL to the deployed site or local production server.');
await mkdir('test-results/hosting', { recursive: true });
const browser=await chromium.launch({headless:true});
const page=await browser.newPage();page.setDefaultTimeout(25000);const errors=[];const violations=[];const failures=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('requestfailed',r=>failures.push({host:new URL(r.url()).hostname,path:new URL(r.url()).pathname,error:r.failure()?.errorText}));
await page.addInitScript(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push({directive:e.violatedDirective,blocked:e.blockedURI}));});
const routes=[];
for(const path of ['/','/lessons','/lessons/greetings-1','/alphabet','/progress','/settings','/practice','/review','/community','/messenger','/dictionary']){const r=await page.goto(base+path);await page.locator('main h1').waitFor();routes.push({path,status:r.status(),heading:await page.locator('main h1').innerText()});violations.push(...await page.evaluate(()=>window.__csp));}
await page.goto(base+'/lessons/greetings-1');await page.locator('button.token').first().click();await page.getByRole('button',{name:'Mark as tricky',exact:true}).click();await page.keyboard.press('Escape');await page.getByRole('radio',{name:/When you meet someone, as a general greeting/i}).click();await page.getByRole('button',{name:'Check answer',exact:true}).click();await page.getByText('Correct.',{exact:true}).waitFor();await page.getByRole('button',{name:'Next sentence',exact:true}).click();await page.reload();await page.getByText(/Sentence 2 of 3/).waitFor();
await page.goto(base+'/progress');await page.getByRole('link',{name:/Jump to lesson/i}).first().waitFor();
await page.setViewportSize({width:390,height:844});await page.goto(base+'/');await page.locator('main h1').waitFor();await page.screenshot({path:'test-results/hosting/home-mobile.png',fullPage:true});
const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
const result={base,checkedAt:new Date().toISOString(),routes,learnerFlow:'passed',mobileOverflow:overflow,errors,violations,failures};await writeFile('test-results/hosting/report.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));await browser.close();if(errors.length||violations.length||overflow||routes.some(r=>r.status!==200))process.exitCode=1;
