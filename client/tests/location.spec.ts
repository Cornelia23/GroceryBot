import { test, expect } from '@playwright/test';

test.describe('Location Input Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
  });

  test('should handle valid ZIP code input', async ({ page }) => {
    await page.fill('[data-testid="zip-input"]', '02912');
    await page.click('[data-testid="zip-submit"]');
    
    // Wait for location details to appear
    await expect(page.locator('[data-testid="location-details"]')).toBeVisible();
    await expect(page.locator('[data-testid="location-details"]')).toContainText('Providence');
    await expect(page.locator('[data-testid="location-details"]')).toContainText('RI');
  });

  test('should handle invalid ZIP code', async ({ page }) => {
    await page.fill('[data-testid="zip-input"]', '00000');
    await page.click('[data-testid="zip-submit"]');
    
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Failed to convert ZIP code');
  });

  test('should handle ZIP code with leading zeros', async ({ page }) => {
    await page.fill('[data-testid="zip-input"]', '02906');
    await page.click('[data-testid="zip-submit"]');
    
    await expect(page.locator('[data-testid="location-details"]')).toBeVisible();
    await expect(page.locator('[data-testid="location-details"]')).toContainText('Providence');
  });

  test('should validate ZIP code format', async ({ page }) => {
    await page.fill('[data-testid="zip-input"]', '123');
    await page.click('[data-testid="zip-submit"]');
    
    await expect(page.locator('[data-testid="error-message"]')).toBeVisible();
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Please enter a valid 5-digit ZIP code');
  });

  test('should show nearby stores after valid ZIP input', async ({ page }) => {
    await page.fill('[data-testid="zip-input"]', '02912');
    await page.click('[data-testid="zip-submit"]');
    
    // Wait for stores list to appear
    await expect(page.locator('[data-testid="stores-list"]')).toBeVisible();
    
    // Check if both store types are present
    await expect(page.locator('text=Walmart')).toBeVisible();
    await expect(page.locator('text=Whole Foods')).toBeVisible();
  });
}); 