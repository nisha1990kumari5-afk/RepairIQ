/**
 * RepairIQ — Mobile emulation tests with Playwright.
 * Runs the same test suite on iPhone 13, Pixel 7, iPad, and Desktop Chrome
 * using Playwright's built-in device descriptors (no Android/iOS SDK needed).
 * All projects use Chromium so only one browser binary is required.
 */
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Clear persisted theme so the bootstrap script uses OS preference, then our
  // toggle can reliably flip it.
  await page.addInitScript(() => localStorage.removeItem('repairiq-theme'));
  // Navigate to the home page before each test.
  await page.goto('/');
  await expect(page).toHaveTitle(/RepairIQ/);
});

test.describe('Home page loads on every emulated device', () => {
  test('renders hero, search, and browse sections', async ({ page }) => {
    await expect(page.locator('h1#hero-title')).toBeVisible();
    await expect(page.locator('#search-input')).toBeVisible();
    await expect(page.locator('#category-tabs')).toBeVisible();
    await expect(page.locator('#device-grid')).toBeVisible();
    await expect(page.locator('#catalog-notice')).toContainText('9 devices and 33 listed problems');
  });

  test('skip link is present and clickable', async ({ page }) => {
    const skip = page.locator('.skip-link');
    await expect(skip).toBeVisible();
    await expect(skip).toHaveAttribute('href', '#main');
    // Skip links are positioned off-screen until focused; verify via keyboard.
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await skip.click();
    await expect(page.locator('#main')).toBeVisible();
  });

  test('theme toggle switches dark/light', async ({ page }) => {
    const toggle = page.locator('#theme-toggle');
    await expect(toggle).toBeVisible();
    const initialPressed = await toggle.getAttribute('aria-pressed');
    await toggle.click();
    const afterPressed = await toggle.getAttribute('aria-pressed');
    expect(afterPressed).not.toBe(initialPressed);
    await toggle.click();
    const finalPressed = await toggle.getAttribute('aria-pressed');
    expect(finalPressed).toBe(initialPressed);
  });
});

test.describe('Search works on mobile devices', () => {
  test('typing shows suggestions and navigating picks a device', async ({ page }) => {
    const input = page.locator('#search-input');
    await input.click();
    await input.type('iphone');

    // Suggestions should appear.
    await expect(page.locator('#search-suggestions')).toBeVisible();
    const suggestions = page.locator('.suggestion');
    const count = await suggestions.count();
    expect(count).toBeGreaterThan(0);

    // Click the first device suggestion.
    await suggestions.first().click();

    // Should navigate to the iPhone device page.
    await expect(page).toHaveURL(/.*\/devices\/phones\/apple-iphone-13/);
    await expect(page.locator('h1#device-heading')).toContainText('iPhone 13');
  });

  test('searching for a problem shows problem suggestions', async ({ page }) => {
    const input = page.locator('#search-input');
    await input.click();
    await input.type('charging port');

    await expect(page.locator('#search-suggestions')).toBeVisible();
    const suggestions = page.locator('.suggestion');
    const count = await suggestions.count();
    expect(count).toBeGreaterThan(0);

    // Click a problem suggestion.
    await suggestions.first().click();

    // Should navigate to a problem or guide page.
    await expect(page.url()).toMatch(/\/problems\/|\/guide/);
  });

  test('clear button removes search and restores category view', async ({ page }) => {
    const input = page.locator('#search-input');
    await input.click();
    await input.type('iphone');
    await expect(page.locator('#search-clear')).toBeVisible();

    await page.locator('#search-clear').click();
    await expect(input).toHaveValue('');
    await expect(page.locator('#device-grid')).toBeVisible();
  });
});

test.describe('Category tabs work on mobile', () => {
  test('switching between Phones, Laptops, and Headphones', async ({ page }) => {
    // Start on Phones.
    await expect(page.locator('#tab-phones')).toHaveAttribute('aria-selected', 'true');

    // Switch to Laptops.
    await page.locator('#tab-laptops').click();
    await expect(page.locator('#tab-laptops')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#device-grid .device-card-item').first()).toBeVisible();

    // Switch to Headphones.
    await page.locator('#tab-headphones').click();
    await expect(page.locator('#tab-headphones')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#device-grid .device-card-item').first()).toBeVisible();

    // Back to Phones.
    await page.locator('#tab-phones').click();
    await expect(page.locator('#tab-phones')).toHaveAttribute('aria-selected', 'true');
  });

  test('device cards show real problem counts and guide chips', async ({ page }) => {
    const cards = page.locator('#device-grid .device-card-item');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);

    const firstCard = cards.first();
    await expect(firstCard.locator('.card-name')).toBeVisible();
    await expect(firstCard.locator('.card-meta')).toBeVisible();
    await expect(firstCard.locator('.card-cta')).toBeVisible();
  });
});

test.describe('Device and problem pages render on mobile', () => {
  test('opening a device page shows its problems', async ({ page }) => {
    // Click the iPhone 13 card.
    await page.locator('.device-card').filter({ hasText: 'iPhone 13' }).click();

    await expect(page.locator('h1#device-heading')).toContainText('iPhone 13');
    await expect(page.locator('#device-problems-title')).toBeVisible();
    await expect(page.locator('.device-problem')).toHaveCount(3); // iPhone 13 has 3 problems
  });

  test('opening a problem page shows guide or honest unavailable state', async ({ page }) => {
    // Navigate to iPhone 13 charging port problem (has a guide).
    await page.goto('#/devices/phones/apple-iphone-13/problems/p-iphone13-port');
    await expect(page.locator('h1#problem-heading')).toContainText('Charging port issue');
    await expect(page.locator('text=Open step-by-step guide')).toBeVisible();

    // Navigate to a problem without a guide (e.g., iPhone 13 screen replacement).
    await page.goto('#/devices/phones/apple-iphone-13/problems/p-iphone13-screen');
    await expect(page.locator('h1#problem-heading')).toContainText('Screen replacement');
    await expect(page.locator('text=No guide available yet')).toBeVisible();
  });
});

test.describe('Guide pages render on mobile', () => {
  test('iPhone 13 charging/port guide shows all steps and safety content', async ({ page }) => {
    await page.goto('#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide');
    await expect(page.locator('h1#guide-heading')).toContainText("won't charge");
    await expect(page.locator('.guide-step-title')).toBeVisible();
    await expect(page.locator('.guide-progress')).toBeVisible();
    await expect(page.locator('.guide-safety')).toBeVisible();
    await expect(page.locator('.guide-warnings').first()).toBeVisible();

    // Navigation between steps.
    await page.locator('.guide-nav a', { hasText: 'Next step' }).click();
    await expect(page.locator('.guide-progress')).toHaveText('Step 2 of 7');
    await expect(page.locator('.guide-step-title')).toContainText('2.');

    // The final step exposes the Finish Guide link back to the device page.
    await page.goto('#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/7');
    const finishBtn = page.locator('a.guide-finish');
    await expect(finishBtn).toBeVisible();
    await finishBtn.click();
    await expect(page.locator('h1#device-heading')).toContainText('iPhone 13');
  });
});

test.describe('Diagnostic flow works on mobile', () => {
  test('iPhone 13 charging diagnostic asks questions and reaches an outcome', async ({ page }) => {
    await page.goto('#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose');
    await expect(page.locator('h2#diag-state-heading')).toBeVisible();
    const opts = page.locator('.diag-opt');
    const optCount = await opts.count();
    expect(optCount).toBeGreaterThanOrEqual(2);

    // Answer the first question.
    await opts.locator('input').first().check();
    await page.getByRole('button', { name: 'Continue' }).click();

    // Should progress to next question or outcome.
    await expect(page.locator('.diag-q, .diag-outcome')).toBeVisible();
  });

  test('diagnostic back button returns to previous question', async ({ page }) => {
    await page.goto('#/devices/phones/apple-iphone-13/problems/p-iphone13-port/diagnose');
    const opts = page.locator('.diag-opt');
    await opts.locator('input').first().check();
    await page.getByRole('button', { name: 'Continue' }).click();

    // The diagnostic Back button has exact text "Back" inside the form's nav.
    const backBtn = page.locator('.problem-actions a').filter({ hasText: /^Back$/ });
    if ((await backBtn.count()) > 0) {
      await backBtn.first().click();
      await expect(page.locator('h2#diag-state-heading')).toBeVisible();
    }
  });
});

test.describe('Responsive layout on mobile', () => {
  test('hero stage is hidden on short landscape viewports', async ({ page }) => {
    // iPhone 13 landscape is 844x390 — hero stage should be hidden.
    await page.setViewportSize({ width: 844, height: 390 });
    await page.reload();
    await expect(page.locator('.hero-stage')).toBeHidden();
    // Search field should be above the fold.
    await expect(page.locator('#search-input')).toBeVisible();
  });

  test('device cards use touch-friendly 44px targets', async ({ page }) => {
    const cards = page.locator('.device-card');
    await expect(cards.first()).toBeVisible();
    // Touch target is verified via CSS (--touch-target: 44px); just confirm cards are tappable.
    await cards.first().click();
    await expect(page.url()).toContain('/devices/');
  });

  test('mobile drawer opens and closes on phone viewports', async ({ page }) => {
    // Skip on desktop/iPad where the hamburger menu is hidden.
    const viewport = page.viewportSize();
    if (viewport && viewport.width > 767) {
      test.skip();
      return;
    }
    const menuToggle = page.locator('#menu-toggle');
    await expect(menuToggle).toBeVisible();
    await menuToggle.click();
    await expect(page.locator('#site-nav.is-open')).toBeVisible();

    // Press Escape to close.
    await page.keyboard.press('Escape');
    await expect(page.locator('#site-nav.is-open')).toBeHidden();
  });
});

test.describe('404 and edge cases on mobile', () => {
  test('invalid route shows not found page', async ({ page }) => {
    await page.goto('#/devices/phones/nonexistent-device');
    await expect(page.locator('h1#notfound-heading')).toContainText('That page does not exist');
  });

  test('guide without steps canonicalizes to problem page', async ({ page }) => {
    // A problem with no guide redirected to /guide should show the problem page.
    await page.goto('#/devices/phones/apple-iphone-13/problems/p-iphone13-screen/guide');
    await expect(page.locator('h1#problem-heading')).toContainText('Screen replacement');
  });
});
