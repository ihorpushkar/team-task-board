import { expect, test } from "@playwright/test";

test("login and open demo board", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("demo@team.local");
  await page.getByLabel("Password").fill("demo1234_qw");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\/boards$/);
  await page.getByRole("link", { name: "Product Launch" }).click();
  await expect(page).toHaveURL(/\/boards\/product-launch$/);
  await expect(page.getByRole("heading", { name: "Product Launch" })).toBeVisible();
});
