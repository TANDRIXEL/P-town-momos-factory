const { test, expect } = require('@playwright/test');

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const STUB_URL = 'https://stub.supabase.co';
const MENU = [
  { id: 1, name: 'Paneer Momos', description: 'Soft paneer with herbs.', price: 110, category: 'Steamed', sort: 1, vegetarian: true },
  { id: 2, name: 'Chicken Fried Momos', description: 'Crisp outside, juicy inside.', price: 120, category: 'Fried', sort: 2, vegetarian: false },
];

function withStubConfig(page, whatsappNumber = '') {
  return Promise.all([
    page.addInitScript((config) => { window.PTOWN_CONFIG = config; }, {
      supabaseUrl: STUB_URL,
      supabaseAnonKey: 'public-test-key',
      whatsappNumber,
    }),
    page.route('**/config.local.js', (route) => route.abort()),
  ]);
}

async function stubMenu(page) {
  await page.route('**/rest/v1/menu_items*', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(MENU),
  }));
}

async function openMenu(page) {
  await withStubConfig(page);
  await stubMenu(page);
  await page.goto('/menu.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#result-count')).toHaveText('2 dishes');
  await expect(page.locator('.menu-dish .dish-photo')).toHaveCount(2);
}

test('menu loads from Supabase and category filters work', async ({ page }) => {
  await openMenu(page);
  await expect(page.getByRole('heading', { name: 'Paneer Momos' })).toBeVisible();
  await page.getByRole('button', { name: 'Fried', exact: true }).click();
  await expect(page.locator('#result-count')).toHaveText('1 dish');
  await expect(page.getByRole('heading', { name: 'Chicken Fried Momos' })).toBeVisible();
});

test('basket quantity and total update', async ({ page }) => {
  await openMenu(page);
  await page.locator('[data-add="1"]').click();
  await expect(page.locator('#header-count')).toHaveText('1');
  await expect(page.locator('#basket-total')).toHaveText('₹110');
  await page.locator('#menu-grid [data-change="1"][data-id="1"]').click();
  await expect(page.locator('#header-count')).toHaveText('2');
  await expect(page.locator('#basket-total')).toHaveText('₹220');
});

test('checkout prepares a WhatsApp request with the canonical number', async ({ page }) => {
  await openMenu(page);
  await page.locator('[data-add="1"]').click();
  await page.goto('/checkout.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#cart-status')).toHaveText('1 item in your basket.');

  await page.locator('#customer-name').fill('Test Customer');
  await page.locator('#customer-phone').fill('9876543210');
  await page.locator('#prepare-order').click();

  const href = await page.locator('#open-whatsapp').getAttribute('href');
  expect(href).toMatch(/^https:\/\/wa\.me\/918857029826\?text=/);
  const message = new URL(href).searchParams.get('text');
  expect(message).toContain('Paneer Momos x 1');
  expect(message).toContain('Name: Test Customer');
  expect(message).toContain('Phone: +919876543210');
  expect(message).toContain('This is a request, not a confirmed order');

  await expect(page.locator('#copy-message')).toBeVisible();
  await page.locator('#copy-message').click();
  await expect(page.locator('#handoff-status')).toHaveText(/message copied/i);
});

test('configured number is shown in checkout reassurance', async ({ page }) => {
  await withStubConfig(page, '9998877766');
  await page.goto('/checkout.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.checkout-assurance')).toContainText('+91 99988 77766');
});

test('configured WhatsApp number rewrites every static CTA', async ({ page }) => {
  await withStubConfig(page, '9998877766');
  for (const path of ['/index.html', '/menu.html', '/visit.html', '/privacy.html']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const hrefs = await page.locator('[data-whatsapp-link]').evaluateAll((elements) => elements.map((element) => element.getAttribute('href')));
    expect(hrefs.length, path).toBeGreaterThan(0);
    for (const href of hrefs) expect(href, path).toMatch(/^https:\/\/wa\.me\/919998877766/);
  }
});

test('missing config shows the menu retry state', async ({ page }) => {
  await page.route('**/config.local.js', (route) => route.abort());
  await page.goto('/menu.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#menu-error')).toBeVisible();
  await expect(page.locator('#retry-menu')).toBeVisible();
});
