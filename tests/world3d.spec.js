// The hero shares the anatomy renderer. The legacy full-page world stays disabled.
import { test, expect } from '@playwright/test';

const isDesktop = (projectName) => projectName === 'Desktop Chrome';

test.describe('Lazy 3D world — gate behaviour', () => {
  test('one phone travels from the hero to the sticky scene and back', async ({ page }) => {
    const requested = [];
    page.on('request', (r) => requested.push(r.url()));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const canvas = page.locator('#model canvas');
    await expect(canvas).toBeVisible();
    const first = await canvas.elementHandle();
    const centerOffset = (selector) =>
      canvas.evaluate((node, target) => {
        const a = node.getBoundingClientRect();
        const b = document.querySelector(target).getBoundingClientRect();
        return Math.hypot(
          a.left + a.width / 2 - b.left - b.width / 2,
          a.top + a.height / 2 - b.top - b.height / 2,
        );
      }, selector);
    await expect.poll(() => centerOffset('.hero-stage .device')).toBeLessThan(2);
    await page.getByRole('button', { name: 'Pause phone animation' }).click();
    await expect(page.getByRole('button', { name: 'Play phone animation' })).toBeVisible();
    const scroll = (fraction) =>
      page.evaluate((t) => {
        const z = document.querySelector('#exploded');
        const start = scrollY + z.getBoundingClientRect().top - document.querySelector('header').offsetHeight;
        scrollTo({ top: t * start, behavior: 'instant' });
      }, fraction);
    await scroll(0.65);
    await expect(canvas).toBeInViewport();
    await scroll(1);
    await expect.poll(() => centerOffset('#scene')).toBeLessThan(2);
    await scroll(0);
    await expect.poll(() => centerOffset('.hero-stage .device')).toBeLessThan(2);
    expect(await canvas.evaluate((node, original) => node === original, first)).toBe(true);
    await expect(page.locator('#world-canvas')).toHaveCount(0);
    expect(requested.some((u) => /world3d-[^/]*\.js/.test(u))).toBe(false);
    await page.locator('#demo-play').click();
    await expect(page.getByRole('button', { name: 'Pause phone animation' })).toBeVisible();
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
      () => document.getAnimations().filter((a) => a.playState === 'running').length,
    );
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
