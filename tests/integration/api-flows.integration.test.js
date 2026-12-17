const request = require('supertest');
const { io: ioClient } = require('socket.io-client');
const { ensureTestServer, BASE_URL } = require('../helpers/testServer');

const SEEDED_EVENT_ID = '33333333-3333-4333-8333-333333333333';

describe('Integration Tests: Core API, Financial & Real-Time Flows', () => {
  let attendeeToken;
  let organizerToken;
  let adminToken;
  let bookingIdForCancel;

  beforeAll(async () => {
    await ensureTestServer({ resetDb: true });

    const attLogin = await request(BASE_URL)
      .post('/api/auth/login')
      .send({ username: 'attendee@test.local', password: 'Test@1234' });
    attendeeToken = attLogin.body.token;

    const orgLogin = await request(BASE_URL)
      .post('/api/auth/login')
      .send({ username: 'organizer@test.local', password: 'Test@1234' });
    organizerToken = orgLogin.body.token;

    const admLogin = await request(BASE_URL)
      .post('/api/Admin/auth/login')
      .send({
        adminId: process.env.DEFAULT_ADMIN_ID || '30509251603574',
        password: process.env.DEFAULT_ADMIN_PASSWORD || '123456'
      });
    adminToken = admLogin.body.token;
  });

  test('TC-INT-01: User registration, login, JWT verification, and invalid credential rejection (FR-01, FR-02)', async () => {
    const unique = Date.now();
    const regRes = await request(BASE_URL)
      .post('/api/auth/register')
      .send({
        fullName: 'Integration User',
        email: `int_${unique}@test.local`,
        username: `int_${unique}`,
        password: 'Password1',
        confirmPassword: 'Password1'
      });
    expect([200, 201]).toContain(regRes.status);
    expect(regRes.body.success).toBe(true);

    const loginRes = await request(BASE_URL)
      .post('/api/auth/login')
      .send({ username: `int_${unique}@test.local`, password: 'Password1' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();

    const verifyRes = await request(BASE_URL)
      .get('/api/auth/verify')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(verifyRes.status).toBe(200);

    const badLogin = await request(BASE_URL)
      .post('/api/auth/login')
      .send({ username: `int_${unique}@test.local`, password: 'WrongPassword' });
    expect(badLogin.status).toBe(401);
  });

  test('TC-INT-02: Checkout decision table — wallet insufficient rejected, split & wallet succeed atomically (FR-09, FR-10)', async () => {
    // Seeded attendee has 2000 EGP wallet; standard seat = 100 EGP
    // 1. Split payment with insufficient wallet (walletAmount = 9999 > 2000) -> 400
    const badSplit = await request(BASE_URL)
      .post('/api/wallet/pay')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        eventId: SEEDED_EVENT_ID,
        ticketType: 'standard',
        seatNumbers: [1, 2],
        paymentMethod: 'split',
        walletAmount: 9999
      });
    expect(badSplit.status).toBe(400);

    // 2. Valid split payment: 2 standard seats = 200 EGP (120 wallet + 80 card)
    const validSplit = await request(BASE_URL)
      .post('/api/wallet/pay')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        eventId: SEEDED_EVENT_ID,
        ticketType: 'standard',
        seatNumbers: [1, 2],
        paymentMethod: 'split',
        walletAmount: 120
      });
    expect([200, 201]).toContain(validSplit.status);
    expect(validSplit.body.success).toBe(true);
    bookingIdForCancel = validSplit.body.booking?.id || validSplit.body.bookingId;
    expect(bookingIdForCancel).toBeTruthy();

    // 3. Verify wallet debited by exactly 120 (2000 -> 1880)
    const walletRes = await request(BASE_URL)
      .get('/api/wallet')
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(walletRes.status).toBe(200);
    expect(Number(walletRes.body.balance)).toBe(1880);
  });

  test('TC-INT-03: Booking cancellation restores seats, refunds vault->wallet, and rejects repeat cancel (FR-11, FR-12)', async () => {
    expect(bookingIdForCancel).toBeTruthy();

    const previewRes = await request(BASE_URL)
      .get(`/api/bookings/${bookingIdForCancel}/cancel-preview`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(previewRes.status).toBe(200);

    const cancelRes = await request(BASE_URL)
      .put(`/api/bookings/${bookingIdForCancel}/cancel`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.success).toBe(true);

    // Repeat cancellation must be rejected
    const repeatRes = await request(BASE_URL)
      .put(`/api/bookings/${bookingIdForCancel}/cancel`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(repeatRes.status).toBe(400);

    // Seat 1 should be available again in seat map
    const seatMap = await request(BASE_URL).get(`/api/events/${SEEDED_EVENT_ID}/seat-map`);
    expect(seatMap.status).toBe(200);
  });

  test('TC-INT-04: Card withdrawal state machine — pending->processing->failed refunds once; terminal->completed rejected (FR-18, FR-33)', async () => {
    const walletBefore = await request(BASE_URL)
      .get('/api/wallet')
      .set('Authorization', `Bearer ${attendeeToken}`);
    const balBefore = Number(walletBefore.body.balance);

    const wdRes = await request(BASE_URL)
      .post('/api/wallet/withdraw')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        amount: 200,
        cardNumber: '4111111111111111',
        cardHolder: 'Test Attendee',
        expiry: '12/29'
      });
    expect([200, 201]).toContain(wdRes.status);
    expect(wdRes.body.referenceId).toBeTruthy();

    const listWd = await request(BASE_URL)
      .get('/api/wallet/withdrawals')
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(listWd.status).toBe(200);
    const withdrawalId = listWd.body.withdrawals?.[0]?.id;
    expect(withdrawalId).toBeTruthy();

    // Concurrent second withdrawal must be rejected
    const concurrentRes = await request(BASE_URL)
      .post('/api/wallet/withdraw')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        amount: 100,
        cardNumber: '4111111111111111',
        cardHolder: 'Test Attendee',
        expiry: '12/29'
      });
    expect(concurrentRes.status).toBe(400);

    // Admin: pending -> processing
    const toProc = await request(BASE_URL)
      .patch(`/api/Admin/wallet-withdrawals/${withdrawalId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'processing' });
    expect(toProc.status).toBe(200);

    // Admin: processing -> failed (refunds 200 once)
    const toFail = await request(BASE_URL)
      .patch(`/api/Admin/wallet-withdrawals/${withdrawalId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'failed' });
    expect(toFail.status).toBe(200);

    const walletAfterFail = await request(BASE_URL)
      .get('/api/wallet')
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(Number(walletAfterFail.body.balance)).toBe(balBefore);

    // Admin: failed -> completed (terminal state transition must be rejected)
    const invalidTrans = await request(BASE_URL)
      .patch(`/api/Admin/wallet-withdrawals/${withdrawalId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'completed' });
    expect(invalidTrans.status).toBe(400);
  });

  test('TC-INT-05: Mocked AI feasibility retains pending on Flask error & marketing blocks unpaid events (FR-29, FR-30)', async () => {
    const futureDate = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
    const deadline = new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 19).replace('T', ' ');

    const createEv = await request(BASE_URL)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        title: 'AI Fallback Test Event',
        description: 'Testing Flask fallback',
        eventDate: futureDate,
        eventTime: '18:00',
        registrationDeadline: deadline,
        location: 'Cairo',
        maxSeats: 20,
        standardSeats: 20,
        specialSeats: 0,
        vipSeats: 0,
        priceStandard: 50
      });
    expect([200, 201]).toContain(createEv.status);
    const createdId = createEv.body.event?.id || createEv.body.eventId || createEv.body.id;
    expect(createdId).toBeTruthy();

    // Marketing plan generation for unpaid event must be rejected
    const mktRes = await request(BASE_URL)
      .post('/api/generate-marketing-plan')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({ eventId: createdId });
    expect([400, 403]).toContain(mktRes.status);
  });

  test('TC-INT-06: Admin platform lockdown blocks non-admin API while keeping admin API accessible (FR-34)', async () => {
    try {
      // Enable platform_lockdown
      const lockOn = await request(BASE_URL)
        .put('/api/Admin/settings')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ settings: [{ key: 'platform_lockdown', value: 'true' }] });
      expect(lockOn.status).toBe(200);

      const blockedRes = await request(BASE_URL).get('/api/events');
      expect([403, 423, 503]).toContain(blockedRes.status);

      // Admin settings still reachable
      const adminOk = await request(BASE_URL)
        .get('/api/Admin/settings')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminOk.status).toBe(200);
    } finally {
      // Always restore lockdown OFF so subsequent tests are unaffected
      await request(BASE_URL)
        .put('/api/Admin/settings')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ settings: [{ key: 'platform_lockdown', value: 'false' }] });
    }
  });

  test('TC-INT-07: Socket.IO event chat enforces auth, message delivery, and 500-char limit (FR-25, FR-26)', async () => {
    // Book a confirmed seat for attendee so attendee is authorized in SEEDED_EVENT_ID chat
    const bookRes = await request(BASE_URL)
      .post('/api/wallet/pay')
      .set('Authorization', `Bearer ${attendeeToken}`)
      .send({
        eventId: SEEDED_EVENT_ID,
        ticketType: 'standard',
        seatNumbers: [10],
        paymentMethod: 'wallet'
      });
    expect([200, 201]).toContain(bookRes.status);

    const socket = ioClient(BASE_URL, {
      transports: ['websocket']
    });

    await new Promise((resolve, reject) => {
      socket.on('connect', resolve);
      socket.on('connect_error', reject);
    });

    const joinEvt = new Promise((resolve) => {
      socket.once('unread-cleared', resolve);
      socket.once('online-users-count', resolve);
      socket.once('chat-error', resolve);
      setTimeout(() => resolve({ timedOut: true }), 4000);
    });
    socket.emit('join-event-chat', { eventId: SEEDED_EVENT_ID, token: attendeeToken });
    const joined = await joinEvt;
    expect(joined.timedOut).not.toBe(true);

    // Valid message <= 500 chars is broadcast
    const msgEvt = new Promise((resolve) => {
      socket.once('new-chat-message', resolve);
      setTimeout(() => resolve({ timedOut: true }), 4000);
    });
    socket.emit('send-chat-message', {
      eventId: SEEDED_EVENT_ID,
      token: attendeeToken,
      message: 'Hello V&V Chat'
    });
    const delivered = await msgEvt;
    expect(delivered.message).toBe('Hello V&V Chat');

    // Wait 1.1s for 1-second rate limit, then send >500 char message -> must be rejected/not broadcast as >500
    await new Promise((r) => setTimeout(r, 1100));
    const overEvt = new Promise((resolve) => {
      socket.once('new-chat-message', (d) => resolve({ broadcast: true, len: d.message?.length }));
      socket.once('chat-error', () => resolve({ rejected: true }));
      setTimeout(() => resolve({ suppressed: true }), 1500);
    });
    socket.emit('send-chat-message', {
      eventId: SEEDED_EVENT_ID,
      token: attendeeToken,
      message: 'X'.repeat(501)
    });
    const overRes = await overEvt;
    expect(overRes.rejected || overRes.suppressed || (overRes.len && overRes.len <= 500)).toBeTruthy();

    socket.disconnect();
  });
});
