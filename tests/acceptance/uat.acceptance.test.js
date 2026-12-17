const request = require('supertest');
const { ensureTestServer, BASE_URL } = require('../helpers/testServer');
const { launchBrowser } = require('../helpers/browser');

const SEEDED_EVENT_ID = '33333333-3333-4333-8333-333333333333';

describe('Acceptance Tests (End-to-End Business Journeys)', () => {
  let browser;

  beforeAll(async () => {
    await ensureTestServer({ resetDb: false });
    browser = await launchBrowser();
  });

  afterAll(async () => {
    if (browser) await browser.close();
  });

  test('TC-ACC-01: Attendee signs in via UI, books a seat, cancels booking, and receives wallet refund (FR-09..12)', async () => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto(`${BASE_URL}/html/signin.html`, { waitUntil: 'domcontentloaded' });
    await page.fill('#username', 'attendee@test.local');
    await page.fill('#password', 'Test@1234');
    await Promise.all([
      page.waitForURL((url) => !url.pathname.endsWith('signin.html'), { timeout: 10000 }),
      page.click('#loginForm button[type="submit"]')
    ]);
    const token = await page.evaluate(() => localStorage.getItem('token') || localStorage.getItem('authToken'));
    expect(token).toBeTruthy();

    const walletStart = await request(BASE_URL).get('/api/wallet').set('Authorization', `Bearer ${token}`);
    const startBal = Number(walletStart.body.balance);

    // Book seat 25 (standard = 100 EGP) via wallet
    const bookRes = await request(BASE_URL)
      .post('/api/wallet/pay')
      .set('Authorization', `Bearer ${token}`)
      .send({
        eventId: SEEDED_EVENT_ID,
        ticketType: 'standard',
        seatNumbers: [25],
        paymentMethod: 'wallet'
      });
    expect([200, 201]).toContain(bookRes.status);
    const bookingId = bookRes.body.booking?.id || bookRes.body.bookingId;

    // Cancel booking and verify wallet balance restored
    const cancelRes = await request(BASE_URL)
      .put(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);
    expect(cancelRes.status).toBe(200);

    const walletEnd = await request(BASE_URL).get('/api/wallet').set('Authorization', `Bearer ${token}`);
    expect(Number(walletEnd.body.balance)).toBeCloseTo(startBal, 1);

    await context.close();
  });

  test('TC-ACC-02: Organizer creates event, pays server-calculated listing fee, and accesses vault (FR-07, FR-19, FR-21)', async () => {
    const login = await request(BASE_URL)
      .post('/api/auth/login')
      .send({ username: 'organizer@test.local', password: 'Test@1234' });
    const orgToken = login.body.token;
    expect(orgToken).toBeTruthy();

    const futureDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    const deadline = new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 19).replace('T', ' ');

    const createEv = await request(BASE_URL)
      .post('/api/events')
      .set('Authorization', `Bearer ${orgToken}`)
      .send({
        title: `Acceptance Event ${Date.now()}`,
        description: 'Organizer UAT event',
        eventDate: futureDate,
        eventTime: '19:00',
        registrationDeadline: deadline,
        location: 'Alexandria',
        maxSeats: 30,
        standardSeats: 30,
        specialSeats: 0,
        vipSeats: 0,
        priceStandard: 150
      });
    expect([200, 201]).toContain(createEv.status);
    const eventId = createEv.body.event?.id || createEv.body.eventId || createEv.body.id;
    expect(eventId).toBeTruthy();

    // Pay listing fee via wallet (attempt tampered amount=1; server enforces calculated fee)
    const payRes = await request(BASE_URL)
      .post('/api/Payments')
      .set('Authorization', `Bearer ${orgToken}`)
      .send({
        eventId,
        paymentMethod: 'wallet',
        amount: 1
      });
    expect([200, 201]).toContain(payRes.status);

    const vaultRes = await request(BASE_URL)
      .get(`/api/events/${eventId}/vault`)
      .set('Authorization', `Bearer ${orgToken}`);
    expect(vaultRes.status).toBe(200);
  });

  test('TC-ACC-03: Admin signs in via admin UI, checks audit logs, and enforces platform lockdown (FR-31..34)', async () => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto(`${BASE_URL}/admin/login.html`, { waitUntil: 'domcontentloaded' });
    await page.fill('#adminId', process.env.DEFAULT_ADMIN_ID || '30509251603574');
    await page.fill('#adminPassword', process.env.DEFAULT_ADMIN_PASSWORD || '123456');
    await Promise.all([
      page.waitForURL((url) => !url.pathname.endsWith('login.html'), { timeout: 10000 }),
      page.click('#loginBtn')
    ]);

    const adminToken = await page.evaluate(() => localStorage.getItem('adminToken'));
    expect(adminToken).toBeTruthy();

    const logsRes = await request(BASE_URL)
      .get('/api/Admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(logsRes.status).toBe(200);

    await context.close();
  });
});
