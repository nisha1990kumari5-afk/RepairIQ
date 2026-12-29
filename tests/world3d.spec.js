/**
 * Playwright — lazy 3D world gating across mobile and desktop.
 *
 * Desktop (fine pointer, wide viewport, no reduced motion): the home world
 * gate is disabled since 2026-12-29 (see motion.js), so #world-canvas must
 * stay absent, no world chunks requested, and the CSS-3D hero device visible.
 *
 * Mobile (narrow viewport, coarse pointer) and reduced-motion contexts must
 * never request three-*.js or world3d-*.js, must leave #world-canvas absent,
 * and must keep the CSS-3D hero in the DOM as the fallback.
 */
import { test, expect } from '@playwright/test';

const isDesktop = (projectName) => projectName === 'Desktop Chrome';

test.describe('Lazy 3D world — gate behaviour', () => {
  // 2026-12-29: home world gate deliberately disabled (motion.js eligible()
  // returns false) — canvas compositions washed out / misaligned vs the CSS
  // plate in screenshot evidence. Desktop must now behave like mobile: CSS
  // hero visible, no world chunks requested. Exploded-view 3D (device
  // pages) is covered by the exploded-view tests, not this spec.
  test('wide fine-pointer viewport keeps CSS hero and never loads the world', async ({ page }, testInfo) => {
    test.skip(!isDesktop(testInfo.project.name), 'desktop-class gates only');
    const requested = [];
    page.on('request', (r) => requested.push(r.url()));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await page.mouse.move(700, 300);
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(2500);
    await expect(page.locator('#world-canvas')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-world', 'ready');
    await expect(page.locator('.hero-stage .device')).toHaveCount(1);
    await expect(page.locator('.hero-stage .device')).toBeVisible();
    expect(requested.some((u) => /three-[^/]*\.js|world3d-[^/]*\.js/.test(u))).toBe(false);
  });

  test('narrow viewports never request the world chunks', async ({ page }) => {
    // The §5.3 gate is width-driven: below 768 px the world must not load,
    // whatever the pointer type. iPad emulation is 810 px wide and a fine
    // pointer, so it legitimately qualifies and is covered by the desktop test.
    await page.setViewportSize({ width: 390, height: 844 });
    const requested = [];
    page.on('request', (r) => requested.push(r.url()));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(2500);
    expect(requested.some((u) => /three-[^/]*\.js|world3d-[^/]*\.js/.test(u))).toBe(false);
    await expect(page.locator('#world-canvas')).toHaveCount(0);
    await expect(page.locator('.hero-stage .device')).toHaveCount(1);
    await expect(page.locator('#hero-title')).toBeVisible();
  });

  test('reduced motion never loads the world and runs no animation', async ({ page }) => {
    const requested = [];
    page.on('request', (r) => requested.push(r.url()));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(2000);
    expect(requested.some((u) => /three-[^/]*\.js|world3d-[^/]*\.js/.test(u))).toBe(false);
    await expect(page.locator('#world-canvas')).toHaveCount(0);
    await expect(page.locator('.hero-stage')).toBeVisible();
    const running = await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === 'running').length);
    expect(running).toBe(0);
  });

  test('non-home routes carry no world canvas', async ({ page }, testInfo) => {
    test.skip(!isDesktop(testInfo.project.name), 'desktop route check');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/#/devices/phones/apple-iphone-13');
    await expect(page.locator('#device-heading')).toBeVisible();
    await expect(page.locator('#world-canvas')).toHaveCount(0);
  });

  test('hero orbit clamps and resets on desktop', async ({ page }, testInfo) => {
    test.skip(!isDesktop(testInfo.project.name), 'orbit is fine-pointer only');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const stage = page.locator('.hero-stage');
    await stage.hover({ position: { x: 5, y: 5 } });
    const far = await stage.evaluate((n) => parseFloat(n.style.getPropertyValue('--orbit-x') || '0'));
    expect(Math.abs(far)).toBeLessThanOrEqual(12.01);
    await page.mouse.move(10, 10);
    await page.waitForTimeout(300);
    const eased = await stage.evaluate((n) => parseFloat(n.style.getPropertyValue('--orbit-x') || '0'));
    expect(Math.abs(eased)).toBeLessThanOrEqual(12.01);
  });
});
