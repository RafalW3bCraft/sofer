import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
async function signup(page: Page, name: string) {
  await page.goto("/settings");
  await page
    .getByRole("button", { name: "Create an account", exact: true })
    .click();
  await page
    .getByLabel("Email", { exact: true })
    .fill(`${name}-${Date.now()}@example.invalid`);
  await page
    .getByLabel("Password", { exact: true })
    .fill("Emulator-only-password-42");
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await expect(
    page.getByText("Your account is ready.", { exact: true }),
  ).toBeVisible();
}
test("two learners discuss, exchange private messages, block and remove", async ({
  browser,
  baseURL,
}) => {
  const a = await browser.newContext({ baseURL }),
    b = await browser.newContext({ baseURL });
  const alice = await a.newPage(),
    bob = await b.newPage();
  try {
    await signup(alice, "alice");
    await signup(bob, "bob");
    await alice.goto("/community");
    await alice
      .getByLabel("Start a discussion")
      .fill("How do you practise Arabic every day? <script>alert(1)</script>");
    await alice
      .getByRole("button", { name: "Post message", exact: true })
      .click();
    await expect(
      alice
        .locator(".social-post__text")
        .filter({ hasText: "How do you practise Arabic every day" }),
    ).toBeVisible();
    await bob.goto("/community");
    await bob.getByRole("link", { name: "Open discussion" }).first().click();
    await bob.getByLabel("Your reply").fill("One reviewed sentence at a time.");
    await bob
      .getByRole("button", { name: "Post message", exact: true })
      .click();
    await expect(
      bob
        .locator(".social-post__text")
        .filter({ hasText: "One reviewed sentence at a time." }),
    ).toBeVisible();
    await alice.getByRole("link", { name: "Open discussion" }).first().click();
    await expect(
      alice.getByText("One reviewed sentence at a time.", { exact: true }),
    ).toBeVisible();
    await expect(alice.locator("main script")).toHaveCount(0);
    await bob
      .getByRole("button", { name: "Report", exact: true })
      .first()
      .click();
    await expect(
      bob.getByText("Report saved for moderator review."),
    ).toBeVisible();
    await bob.goto("/messenger");
    const code = await bob.getByLabel("Your contact code").inputValue();
    await alice.waitForTimeout(5200);
    await alice.goto("/messenger");
    await alice.getByLabel("Partner’s contact code").fill(code);
    await alice
      .getByRole("button", { name: "Open conversation", exact: true })
      .click();
    await expect(
      alice.getByRole("heading", { name: "Conversation", exact: true }),
    ).toBeVisible();
    await alice.waitForTimeout(5200); // Server-enforced anti-spam interval.
    await alice
      .getByLabel("Your message", { exact: true })
      .fill("Shall we practise greetings?");
    await alice
      .getByRole("button", { name: "Post message", exact: true })
      .click();
    await expect(
      alice
        .locator(".social-post__text")
        .filter({ hasText: "Shall we practise greetings?" }),
    ).toBeVisible();
    await bob.getByRole("button", { name: /^Learner / }).click();
    await expect(
      bob.getByText("Shall we practise greetings?", { exact: true }),
    ).toBeVisible();
    await bob
      .getByRole("button", { name: "Block conversation", exact: true })
      .click();
    await expect(
      bob.getByLabel("Your message", { exact: true }),
    ).toBeDisabled();
    await alice.waitForTimeout(5200);
    await alice
      .getByLabel("Your message", { exact: true })
      .fill("This must be blocked.");
    await alice
      .getByRole("button", { name: "Post message", exact: true })
      .click();
    await expect(alice.getByRole("alert")).toContainText("blocked");
    await bob
      .getByRole("button", { name: "Unblock conversation", exact: true })
      .click();
    await expect(bob.getByLabel("Your message", { exact: true })).toBeEnabled();
    await alice
      .getByRole("button", { name: "Remove my message", exact: true })
      .click();
    await alice
      .getByRole("button", { name: "Confirm remove", exact: true })
      .click();
    await expect(bob.getByText("[deleted]", { exact: true })).toBeVisible();
    const axe = await new AxeBuilder({ page: bob })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(axe.violations).toEqual([]);
  } finally {
    await a.close();
    await b.close();
  }
});
