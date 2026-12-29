import { test, expect } from '@playwright/test';

test('quick search preserves guide position when dismissed, then opens a device', async ({ page }) => {
  const url = '/#/devices/phones/apple-iphone-13/problems/p-iphone13-port/guide/steps/4';
  await page.goto(url);
  await expect(page.locator('#guide-heading')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 155));
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press('Control+k');
  await expect(page.locator('#lookup')).toBeFocused();
  await page.fill('#lookup', 'missingmodel123');
  await expect(page.locator('#found-count')).toContainText('No matches');
  await page.keyboard.press('Escape');
  await expect(page.locator('#finder')).toBeHidden();
  expect(page.url().endsWith(url)).toBe(true);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await page.locator('#quick-open').click();
  await page.fill('#lookup', 'pixel');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('#device-heading')).toContainText('Pixel 7');
});

test('sample query and category shortcuts use the live catalogue', async ({ page }) => {
  await page.goto('/');
  await page.locator('.examples button').first().click();
  await expect(page.locator('#search-suggestions')).toBeVisible();
  for (const id of ['laptops', 'headphones', 'phones']) {
    await page.locator('[data-browse="' + id + '"]').click();
    await expect(page.locator('#tab-' + id)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#search-input')).toHaveValue('');
    await expect(page.locator('#device-grid .card-photo')).toHaveCount(3);
  }
});

test('hotspots jump to the matching chapters with keyboard focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [index, text] of ['display', 'Logic board', 'Battery', 'charging port'].entries()) {
    await page.locator('.pins button').nth(index).click();
    await expect(page.locator('.chapters button').nth(index)).toBeFocused();
    await expect(page.locator('#part')).toContainText(text);
    await expect(page.locator('#part')).toBeInViewport();
  }
  await expect(page.locator('#scene canvas')).toHaveCount(0);
});

test('blocked Three.js leaves the chapter controls usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/three-*.js', route => route.abort());
  await page.goto('/');
  await page.locator('.pins button').nth(2).click();
  await expect(page.locator('#hint')).toContainText('3D unavailable');
  await expect(page.locator('#desc')).toContainText('swollen battery');
  await page.locator('.chapters button').last().click();
  await expect(page.locator('#part')).toContainText('charging port');
});

test('scrolling moves between phone chapters in both directions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.locator('.tour').click();
  await expect(page.locator('#exploded')).toBeInViewport();
  await expect(page.locator('#part')).toContainText('display');
  const scroll = progress => page.evaluate(p => {
    const section = document.getElementById('exploded');
    const distance = section.offsetHeight - section.querySelector('.stage').offsetHeight;
    scrollTo(0, scrollY + section.getBoundingClientRect().top - document.querySelector('header').offsetHeight + distance * p);
  }, progress);
  await scroll(2 / 3);
  await expect(page.locator('#part')).toHaveText('Battery');
  await scroll(0);
  await expect(page.locator('#part')).toContainText('display');
});

test('repair topics open the original issue pages', async ({ page }) => {
  await page.goto('/');
  const topics = page.locator('#issue-links a');
  await expect(topics).toHaveCount(4);
  for (const topic of await topics.all()) {
    const target = await topic.getAttribute('href');
    await topic.click();
    await expect(page.locator('#problem-heading')).toBeVisible();
    expect(page.url().endsWith(target)).toBe(true);
    await page.goBack();
  }
});

test('theme shows one icon and desktop navigation has a keyboard underline', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('#theme-toggle');
  for (const theme of ['light', 'dark']) {
    if (await page.locator('html').getAttribute('data-theme') !== theme) await toggle.click();
    await expect(toggle.locator('svg:visible')).toHaveCount(1);
    await expect(toggle.locator(theme === 'dark' ? '.icon-moon' : '.icon-sun')).toBeVisible();
  }
  if (page.viewportSize().width >= 768) {
    await page.keyboard.press('Tab');
    const link = page.locator('#site-nav a').first();
    await link.focus();
    await expect(link).toHaveCSS('text-decoration-line', 'underline');
  }
});

test('reduced motion keeps all five phone parts interactive', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/exploded');
  const layers = page.locator('#diagram [data-layer]');
  const spread = page.locator('#spread');
  await expect(page.locator('#diagram')).toBeVisible();
  await expect(layers).toHaveCount(5);
  const positions = () => layers.evaluateAll(nodes => nodes.map(n => n.getAttribute('transform')));
  const open = await positions();
  await page.locator('#assemble').click();
  await expect(spread).toHaveValue('0');
  const shut = await positions();
  shut.forEach((position, i) => expect(position).not.toEqual(open[i]));
  await page.locator('.chapters button').nth(2).click();
  await expect(spread).toHaveValue('100');
  await spread.press('Home');
  await expect(page.locator('#assemble')).toHaveText('Explode');
  await page.locator('#assemble').click();
  await expect(spread).toHaveValue('100');
});

test('each scroll interval opens a new gap and reverses exactly', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/three-*.js', route => route.abort());
  await page.goto('/#/exploded');
  await expect(page.locator('#hint')).toContainText('3D unavailable');
  const pose = async percent => {
    await page.evaluate(p => {
      const section = document.querySelector('#exploded');
      const start = scrollY + section.getBoundingClientRect().top - document.querySelector('header').offsetHeight;
      const length = section.offsetHeight - document.querySelector('.stage').offsetHeight;
      scrollTo({top: p === 0 ? start - 2 : start + p * length / 100, behavior: 'instant'});
    }, percent);
    if (percent === 0) await expect(page.locator('#spread')).toHaveValue('0');
    else await expect.poll(async () => Math.abs(Number(await page.inputValue('#spread')) - percent)).toBeLessThan(.2);
    return page.locator('#diagram [data-layer]').evaluateAll(nodes => {
      const y = nodes.map(node => node.transform.baseVal.getItem(0).matrix.f);
      return [y[3]-y[4], y[2]-y[3], y[1]-y[2], y[0]-y[1]];
    });
  };
  const stops = [0,26,45,68,100];
  const poses = [];
  for (const stop of stops) poses.push(await pose(stop));
  for (let i = 0; i < 4; i++) {
    expect(poses[i+1][i] - poses[i][i]).toBeGreaterThan(40);
  }
  for (let i = 3; i >= 0; i--) expect(await pose(stops[i])).toEqual(poses[i]);
});
