import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const PAGES = [
  '/', '/startup-solutions', '/services', '/services/devops', '/industries', '/industries/education', '/work',
  '/engagement-models', '/about', '/blog', '/blog/how-to-scope-an-mvp', '/careers', '/contact', '/privacy', '/terms',
];
const unique = () => `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

async function signIn(page: Page, role: 'admin' | 'editor' = 'admin') {
  await page.goto('/admin/login');
  await page.getByLabel('Email').fill(`${role}@krtech.demo`);
  await page.getByLabel('Password').fill('e2e-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}

for (const path of PAGES) {
  test(`page ${path}: rendered on the server, accessible, no overflow or errors`, async ({ page, request }) => {
    const html = await (await request.get(path)).text();
    expect(html).toMatch(/<h1[^>]*>\s*\S/);
    expect(html).toContain('application/ld+json');
    expect(html).toContain(`rel="canonical" href="http://localhost:4100${path}"`);

    const problems: string[] = [];
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    page.on('pageerror', (e) => problems.push(e.message));
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toHaveCount(1);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, `overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
    expect(problems).toEqual([]);
  });
}

test('every internal link works', async ({ request }) => {
  const seen = new Set<string>(['/']);
  const queue = ['/'];
  const broken: string[] = [];
  while (queue.length) {
    const batch = queue.splice(0, 6);
    await Promise.all(
      batch.map(async (path) => {
        const res = await request.get(path);
        if (!res.ok()) return void broken.push(`${path} ${res.status()}`);
        for (const [, href] of (await res.text()).matchAll(/<a[^>]+href="(\/[^"#]*)/g)) {
          if (!seen.has(href)) {
            seen.add(href);
            queue.push(href);
          }
        }
      }),
    );
  }
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(35);
});

test('unknown addresses and drafts return 404', async ({ request }) => {
  for (const path of ['/nope', '/services/nope', '/blog/nope', '/work/placeholder-case-study', '/careers/placeholder-role']) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(404);
    expect(await res.text()).toContain('We cannot find that page');
  }
});

test('robots, sitemap and security headers', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /admin');
  expect(await (await request.get('/sitemap.xml')).text()).toContain('http://localhost:4100/services/devops');
  const headers = (await request.get('/admin/leads')).headers();
  expect(headers['x-robots-tag']).toContain('noindex');
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
});

test('a visitor sends a lead, and an admin follows it up', async ({ page }) => {
  const name = `Lead ${unique()}`;
  await page.goto('/startup-solutions?utm_source=test');
  await page.getByRole('main').getByRole('link', { name: 'Free Consultation' }).first().click();
  await expect(page).toHaveURL('/contact');
  await page.getByRole('button', { name: 'Request a consultation' }).click();
  await expect(page.getByText('Full name is required')).toBeVisible();
  await expect(page.getByLabel('Full name')).toBeFocused();
  await page.getByLabel('Full name').fill(name);
  await page.getByLabel('Work email').fill('visitor@example.com');
  await page.getByLabel('What would you like').fill('We need help with a booking app.');
  await page.getByLabel(/I agree/).check();
  await page.getByRole('button', { name: 'Request a consultation' }).click();
  await expect(page.getByText('Your message is with us')).toBeVisible();

  await signIn(page);
  await page.getByLabel('Search').fill(name);
  await page.getByRole('link', { name }).click();
  await expect(page.getByText('utm_source: test')).toBeVisible();
  await page.getByLabel('Status').selectOption('contacted');
  await expect(page.getByText('Status saved')).toBeVisible();
  await page.getByLabel('New note').fill('Called back');
  await page.getByRole('button', { name: 'Add note' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Called back' })).toBeVisible();
  await page.getByRole('link', { name: '← Leads' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  expect((await download).suggestedFilename()).toBe('leads.csv');
});

test('the form on the landing page works after scrolling to it', async ({ page }) => {
  await page.goto('/startup-solutions');
  await page.getByLabel('Full name').fill('Scroll Tester');
  await page.getByLabel('Work email').fill('scroll@example.com');
  await page.getByLabel('What would you like').fill('Testing the landing page form.');
  await page.getByLabel(/I agree/).check();
  await page.getByRole('button', { name: 'Request a consultation' }).click();
  await expect(page.getByText('Your message is with us')).toBeVisible();
});

test('an editor publishes a post, and visitors see it', async ({ page, request }) => {
  const title = `Post ${unique()}`;
  await signIn(page, 'editor');
  await expect(page.getByRole('link', { name: 'Leads' })).toHaveCount(0);
  await page.goto('/admin/content/posts');
  await page.getByRole('link', { name: 'New post' }).click();
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Category').selectOption({ label: 'Engineering' });
  await page.getByLabel('Excerpt').fill('A short excerpt.');
  await page.getByLabel('Body').fill('## A heading\n\nSome text.');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: 'Edit post' })).toBeVisible();
  const slug = await page.getByLabel('Web address name').inputValue();
  expect((await request.get(`/blog/${slug}`)).status()).toBe(404);
  await page.getByLabel('Status').selectOption('published');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('link', { name: /View on the site/ })).toBeVisible();
  await page.goto('/blog');
  await page.getByRole('link', { name: title }).click();
  await expect(page.getByRole('heading', { name: 'A heading' })).toBeVisible();
});

test('a candidate applies, and an admin downloads the resume', async ({ page }) => {
  const id = unique();
  const title = `Role ${id}`;
  await signIn(page);
  await page.goto('/admin/content/jobs/new');
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Location').fill('Remote');
  await page.getByLabel('Employment type').selectOption('Full-time');
  await page.getByLabel('Summary').fill('Build things.');
  await page.getByLabel('Status').selectOption('published');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: 'Edit job' })).toBeVisible();

  await page.goto('/careers');
  await page.getByRole('link', { name: title }).click();
  await page.getByLabel('Full name').fill(`Candidate ${id}`);
  await page.getByLabel('Email').fill('candidate@example.com');
  await page.getByLabel('Resume').setInputFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7 test') });
  await page.getByLabel(/I agree/).check();
  await page.getByRole('button', { name: 'Send application' }).click();
  await expect(page.getByText('Your application is in')).toBeVisible();

  await page.goto('/admin/applications');
  await page.getByRole('link', { name: `Candidate ${id}` }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download resume' }).click();
  expect((await download).suggestedFilename()).toBe('cv.pdf');
});

test('desktop menus work with the keyboard', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const services = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Services' });
  await services.focus();
  await page.keyboard.press('Enter');
  await expect(services).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#menu-services').getByRole('link', { name: 'DevOps' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(services).toHaveAttribute('aria-expanded', 'false');
  await expect(services).toBeFocused();
});

test('the mobile menu opens, navigates and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Menu' }).click();
  const drawer = page.getByRole('dialog');
  await drawer.getByText('Services', { exact: true }).click();
  await drawer.getByRole('link', { name: 'DevOps' }).click();
  await expect(page).toHaveURL('/services/devops');
  await expect(drawer).toBeHidden();
});

test('admin pages ask visitors to sign in, and reject bad passwords', async ({ page }) => {
  await page.goto('/admin/leads');
  await expect(page).toHaveURL('/admin/login');
  await page.getByLabel('Email').fill('admin@krtech.demo');
  await page.getByLabel('Password').fill('wrong');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toContainText('incorrect');
});
