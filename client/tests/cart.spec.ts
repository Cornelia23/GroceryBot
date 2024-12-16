import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("http://localhost:5173/");
  await page.getByPlaceholder("Enter your email address").click();
  await page
    .getByPlaceholder("Enter your email address")
    .fill("fakeuser@brown.edu");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.waitForTimeout(1000);
  await page.getByPlaceholder("Enter your password").click();
  await page.getByPlaceholder("Enter your password").fill("cs320isamazing");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForTimeout(3000);
});

/* After each test, log out if logged in */
test.afterEach(async ({ page }) => {
  const resetButton = page.getByRole("button", { name: "Reset" });
  if (await resetButton.isVisible()) {
    await resetButton.click();
  }
  await page.getByLabel("Open user button").click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
});

test("adding two items to page", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  await page.getByPlaceholder("Add item...").click();
  await page.getByPlaceholder("Add item...").fill("eggs");
  await page.getByRole("button", { name: "Add item" }).click();
  await page.getByRole("button", { name: "$3.99" }).first().click();
  await page.getByRole("button", { name: "Add to List" }).click();
  await expect(
    page.getByText(
      "Eggland's Best Eggs Large White (1) - OPIE Drive-Thru Grocery - $3.99Remove"
    )
  ).toBeVisible();
  await page.getByPlaceholder("Add item...").click();
  await page.getByPlaceholder("Add item...").fill("carrots");
  await page.getByRole("button", { name: "Add item" }).click();
  await page.locator("body").click();
  await expect(page.getByText("Rainbow Carrots, Locally")).toBeVisible();
  await expect(page.getByRole("button", { name: "$9.99" })).toBeVisible();
  await page.getByRole("button", { name: "Add to List" }).click();
  await expect(
    page.getByText(
      "Rainbow Carrots, Locally Grown, 2 Bunches (1) - Amazon.com - Seller - $"
    )
  ).toBeVisible();
});
