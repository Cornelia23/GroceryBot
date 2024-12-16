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

test("test location input with maximum Walmart and Whole Foods results", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  await page.getByText('Enter a ZIP code manually or').click();
  await page.getByText('Enter ZIP Code').click();

  // Check that the location input is visible
  await expect(page.getByRole('heading', { name: 'Store Location' })).toBeVisible();
  await expect(page.getByText('Enter a ZIP code manually or')).toBeVisible();
  await expect(page.getByText('Enter ZIP Code')).toBeVisible();
  await expect(page.getByPlaceholder('Enter ZIP code...')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Use My Location' })).toBeVisible();

  // Check that the location input is working 
  await page.getByPlaceholder('Enter ZIP code...').click();
  await page.getByPlaceholder('Enter ZIP code...').fill('02108');
  await page.getByRole('button', { name: 'Submit' }).click();

  // Check that the location input has the correct location
  await expect(page.getByText('Current Location:Coordinates')).toBeVisible();
  await expect(page.getByText('Current Location:')).toBeVisible();
  await expect(page.getByText('Coordinates: 42.3576, -')).toBeVisible();
  await expect(page.getByText('Boston, Massachusetts')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Use My Location' })).toBeVisible();

  // Add item to the cart so we can test the find best prices button
  await page.getByPlaceholder('Add item...').click();
  await page.getByPlaceholder('Add item...').fill('apples');
  await page.getByRole('button', { name: 'Add item' }).click();
  await page.getByRole('button', { name: 'Add to List' }).click();
  await page.getByRole('button', { name: 'Find Best Prices' }).click();

  // Check that there are accurate Walmart results
  await expect(page.getByText('Walmart: Saugus Supercenter')).toBeVisible();
  await expect(page.getByText('Walmart: Lynn Store')).toBeVisible();
  await expect(page.getByText('Walmart: Quincy Store')).toBeVisible();
  await expect(page.getByText('8.2 miles • 770 Broadway,')).toBeVisible();
  await expect(page.getByText('miles • 780 Lynnway, Lynn, MA 01905')).toBeVisible();
  await expect(page.getByText('9.3 miles • 301 Falls Blvd,')).toBeVisible();

  // Check that there are accurate Whole Foods results
  await expect(page.getByText('Whole Foods: Boston').first()).toBeVisible();
  await expect(page.getByText('0.3 miles • 181 Cambridge St')).toBeVisible();
  await expect(page.getByText('Whole Foods: Boston').nth(1)).toBeVisible();
  await expect(page.getByText('0.9 miles • 348 Harrison')).toBeVisible();
  await expect(page.getByText('Whole Foods: Charlestown')).toBeVisible();
  await expect(page.getByText('1.2 miles • 51 Austin St,')).toBeVisible();
});

test("test location input with 3 Walmart and 1 Whole Foods results", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  await page.getByText('Enter a ZIP code manually or').click();
  await page.getByPlaceholder('Enter ZIP code...').fill('92870');
  await page.getByRole('button', { name: 'Submit' }).click();

  // Check that the location input has the correct location 
  await expect(page.getByText('Placentia, California')).toBeVisible();
  await expect(page.getByText('Current Location:')).toBeVisible();
  await expect(page.getByText('Coordinates: 33.8829, -')).toBeVisible();

  // Add item to the cart so we can test the find best prices button  
  await page.getByRole('button', { name: 'Find Best Prices' }).click();
  await page.getByPlaceholder('Add item...').click();
  await page.getByPlaceholder('Add item...').fill('apples');
  await page.getByRole('button', { name: 'Add item' }).click();
  await page.getByRole('button', { name: '$10.93' }).click();
  await page.getByRole('button', { name: 'Add to List' }).click();
  await page.getByRole('button', { name: 'Find Best Prices' }).click();

  // Check that there are accurate Walmart results
  await expect(page.getByText('Walmart: Brea Store')).toBeVisible();
  await expect(page.getByText('2.2 miles • 2595 E Imperial')).toBeVisible();
  await expect(page.getByText('Walmart: Orange Store')).toBeVisible();
  await expect(page.getByText('3.9 miles • 2300 N Tustin St')).toBeVisible();
  await expect(page.getByText('Walmart: Anaheim Supercenter')).toBeVisible();
  await expect(page.getByText('4.0 miles • 88 E Orangethorpe')).toBeVisible();

  // Check that there are accurate Whole Foods results
  await expect(page.getByText('Whole Foods: Brea')).toBeVisible();
  await expect(page.getByText('1.9 miles • 3301 Imperial Hwy')).toBeVisible();
});


test("test location input with no results", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  await page.getByPlaceholder('Enter ZIP code...').click();
  await page.getByPlaceholder('Enter ZIP code...').fill('93240');
  await page.getByRole('button', { name: 'Submit' }).click();

  // Check that the location input has the correct location 
  await expect(page.getByText('Current Location:')).toBeVisible();
  await expect(page.getByText('Coordinates: 35.6462, -')).toBeVisible();
  await expect(page.getByText('Unknown City, California')).toBeVisible();

  // Add item to the cart so we can test the find best prices button  
  await page.getByRole('button', { name: 'Find Best Prices' }).click();
  await page.getByPlaceholder('Add item...').click();
  await page.getByPlaceholder('Add item...').fill('apples');
  await page.getByRole('button', { name: 'Add item' }).click();
  await page.getByRole('button', { name: '$10.93' }).click();
  await page.getByRole('button', { name: 'Add to List' }).click();
  await page.getByRole('button', { name: 'Find Best Prices' }).click();

  // Check that there are accurate Walmart results
  await expect(page.getByText('No stores found nearby')).toBeVisible();

});

test("test location input with only Walmart results", async ({ page }) => {
  await page.goto("http://localhost:5173/");
  await page.getByText('Enter a ZIP code manually or').click();
  await page.getByPlaceholder('Enter ZIP code...').fill('58501');
  await page.getByRole('button', { name: 'Submit' }).click();

  // Check that the location input has the correct location 
  await expect(page.getByText('Current Location:')).toBeVisible();
  await expect(page.getByText('Coordinates: 46.8185, -')).toBeVisible();
  await expect(page.getByText('Bismarck, North Dakota')).toBeVisible();

  // Add item to the cart so we can test the find best prices button  
  await page.getByRole('button', { name: 'Find Best Prices' }).click();
  await page.getByPlaceholder('Add item...').click();
  await page.getByPlaceholder('Add item...').fill('apples');
  await page.getByRole('button', { name: 'Add item' }).click();
  await page.getByRole('button', { name: '$10.93' }).click();
  await page.getByRole('button', { name: 'Add to List' }).click();
  await page.getByRole('button', { name: 'Find Best Prices' }).click();

  // Check that there are accurate Whole Foods results
  await expect(page.getByText('No Whole Foods Stores found')).toBeVisible();

  // Check that there are accurate Walmart results
  await expect(page.getByText('Walmart: Bismarck Supercenter').first()).toBeVisible();
  await expect(page.getByText('2.2 miles • 2717 Rock Island')).toBeVisible();
  await expect(page.getByText('Walmart: Bismarck Supercenter').nth(1)).toBeVisible();
  await expect(page.getByText('2.7 miles • 1400 Skyline Blvd')).toBeVisible();
  await expect(page.getByText('Walmart: Mandan Supercenter')).toBeVisible();
  await expect(page.getByText('6.4 miles • 1000 Old Red Trl')).toBeVisible();
});
