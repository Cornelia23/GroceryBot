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
// test.describe('Location Input Tests', () => {

//   test('should handle valid ZIP code input', async ({ page }) => {
//     await page.fill('[data-testid="zip-input"]', '02912');
//     await page.click('[data-testid="zip-submit"]');

//     // Wait for location details to appear
//     await expect(page.locator('[data-testid="location-details"]')).toBeVisible();
//     await expect(page.locator('[data-testid="location-details"]')).toContainText('Providence');
//     await expect(page.locator('[data-testid="location-details"]')).toContainText('RI');
//   });

//   test('should handle invalid ZIP code', async ({ page }) => {
//     await page.fill('[data-testid="zip-input"]', '00000');
//     await page.click('[data-testid="zip-submit"]');

//     await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
//     await expect(page.locator('[data-testid="error-message"]')).toContainText('Failed to convert ZIP code');
//   });

//   test('should handle ZIP code with leading zeros', async ({ page }) => {
//     await page.fill('[data-testid="zip-input"]', '02906');
//     await page.click('[data-testid="zip-submit"]');

//     await expect(page.locator('[data-testid="location-details"]')).toBeVisible();
//     await expect(page.locator('[data-testid="location-details"]')).toContainText('Providence');
//   });

//   test('should validate ZIP code format', async ({ page }) => {
//     await page.fill('[data-testid="zip-input"]', '123');
//     await page.click('[data-testid="zip-submit"]');

//     await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
//     await expect(page.locator('[data-testid="error-message"]')).toContainText('Please enter a valid 5-digit ZIP code');
//   });

//   test('should show nearby stores after valid ZIP input', async ({ page }) => {
//     await page.fill('[data-testid="zip-input"]', '02912');
//     await page.click('[data-testid="zip-submit"]');

//     // Wait for stores list to appear
//     await expect(page.locator('[data-testid="stores-list"]')).toBeVisible();

//     // Check if both store types are present
//     await expect(page.locator('text=Walmart')).toBeVisible();
//     await expect(page.locator('text=Whole Foods')).toBeVisible();
//   });
// });
