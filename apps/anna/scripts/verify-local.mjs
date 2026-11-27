import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  await page.goto(process.env.ANNA_SMOKE_URL ?? "http://127.0.0.1:5180");
  const app = page.frameLocator("iframe");
  await expect(
    app.getByText("Connected to Anna. Choose a sentence and ask for help."),
  ).toBeVisible();
  await app
    .getByRole("radio", {
      name: "When you meet someone, as a general greeting.",
    })
    .check();
  await app.getByRole("button", { name: "Check answer", exact: true }).click();
  await expect(app.locator("#feedback")).toContainText("Correct.");
  await expect(app.locator("#progress")).toContainText("1 sentence practised");
  console.log(
    "Native local harness: real Executa grading and app storage passed.",
  );
  await app.getByRole("button", { name: "Explain with Anna AI" }).click();
  await expect(app.locator("#coach-error")).toContainText("unavailable");
  console.log(
    "Native local harness: AI-disabled error recovery passed, no model call.",
  );
  await app
    .getByRole("button", { name: "Clear Anna practice history" })
    .click();
  await app.getByRole("button", { name: "Confirm clear", exact: true }).click();
  await expect(app.locator("#progress")).toHaveText("No saved practice yet.");
  await app.locator("#lesson").selectOption("numbers-1");
  await expect(app.locator("#arabic")).not.toBeEmpty();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: /Mobile/ }).click();
  const overflow = await app
    .locator("body")
    .evaluate(() => document.documentElement.scrollWidth > innerWidth);
  if (overflow) throw Error("Mobile overflow");
  console.log(
    "Native local harness: clear history, curriculum navigation and mobile layout passed.",
  );
} finally {
  await browser.close();
}
