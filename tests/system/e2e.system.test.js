const { ensureTestServer, BASE_URL } = require('../helpers/testServer');
const { launchBrowser } = require('../helpers/browser');

const SEEDED_EVENT_ID = '33333333-3333-4333-8333-333333333333';

describe('System Tests (Playwright E2E UI)', () => {
  let browser;
  let context;
  let page;

  beforeAll(async () => {
    await ensureTestServer({ resetDb: false });
    browser = await launchBrowser();
    context = await browser.newContext();
    page = await context.newPage();
  });

  afterAll(async () => {
    if (browser) await browser.close();
  });

  test('TC-SYS-01: User signs in via signin.html and receives JWT session (FR-02)', async () => {
    await page.goto(`${BASE_URL}/html/signin.html`, { waitUntil: 'domcontentloaded' });
    await page.fill('#username', 'attendee@test.local');
    await page.fill('#password', 'Test@1234');
    await Promise.all([
      page.waitForURL((url) => !url.pathname.endsWith('signin.html'), { timeout: 10000 }),
      page.click('#loginForm button[type="submit"]')
    ]);

    const token = await page.evaluate(() => localStorage.getItem('token') || localStorage.getItem('authToken'));
    expect(token).toBeTruthy();
  });

  test('TC-SYS-02: Public event discovery & event details load seeded event (FR-05, FR-06)', async () => {
    await page.goto(`${BASE_URL}/html/index.html`, { waitUntil: 'networkidle' });
    const bodyText = await page.textContent('body');
    expect(bodyText).toContain('V&V Seeded Tech Conference');

    await page.goto(`${BASE_URL}/html/event-details.html?id=${SEEDED_EVENT_ID}`, { waitUntil: 'networkidle' });
    const detailsText = await page.textContent('body');
    expect(detailsText).toContain('V&V Seeded Tech Conference');
  });

  test('TC-SYS-03: Wallet page displays balance and initiates top-up flow to payment page (FR-17)', async () => {
    await page.goto(`${BASE_URL}/html/wallet.html`, { waitUntil: 'domcontentloaded', timeout: 10000 });
    await page.waitForFunction(() => {
      const el = document.getElementById('walletBalanceValue');
      return el && !el.textContent.trim().startsWith('0.00');
    }, null, { timeout: 10000 });

    const displayedText = await page.textContent('#walletBalanceValue');
    const displayedBalance = parseFloat(displayedText.replace(/[^0-9.]/g, ''));
    expect(displayedBalance).toBeGreaterThan(0);

    await page.fill('#topupAmount', '100', { timeout: 5000 });
    await Promise.all([
      page.waitForURL((url) => url.pathname.includes('wallet-topup-payment.html'), { timeout: 10000 }),
      page.click('#topupForm button[type="submit"]', { timeout: 5000 })
    ]);
    expect(page.url()).toContain('amount=100');
  });

  test('TC-SYS-04: Reserve seat page renders seat map for seeded event (FR-06, FR-09)', async () => {
    await page.goto(`${BASE_URL}/html/reserve-seat.html?eventId=${SEEDED_EVENT_ID}`, { waitUntil: 'networkidle' });
    const content = await page.textContent('body');
    expect(content).toContain('V&V Seeded Tech Conference');
    const seatButtons = await page.locator('button[data-seat], .seat-btn, .seat').count();
    expect(seatButtons).toBeGreaterThan(0);
  });

  test('TC-SYS-05: Support page submits ticket and renders it in tickets list (FR-27)', async () => {
    await page.goto(`${BASE_URL}/html/support.html`, { waitUntil: 'networkidle' });
    const subject = `Playwright Ticket ${Date.now()}`;
    await page.selectOption('#category', 'Technical Problem');
    await page.fill('#subject', subject);
    await page.fill('#message', 'Automated Playwright system test support message.');
    await page.click('#submitSupportBtn');

    await page.waitForFunction(
      (subj) => document.getElementById('ticketsList')?.textContent?.includes(subj),
      subject,
      { timeout: 10000 }
    );
    const listText = await page.textContent('#ticketsList');
    expect(listText).toContain(subject);
  });
});
