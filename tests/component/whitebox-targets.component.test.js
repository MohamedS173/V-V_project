const { computePerTicketPromoTotals } = require('../../backend/utils/promoPricing');

const mockConnection = {
  beginTransaction: jest.fn().mockResolvedValue(undefined),
  commit: jest.fn().mockResolvedValue(undefined),
  rollback: jest.fn().mockResolvedValue(undefined),
  release: jest.fn(),
  execute: jest.fn()
};
const mockPool = {
  execute: jest.fn(),
  query: jest.fn().mockResolvedValue([[], []]),
  getConnection: jest.fn().mockResolvedValue(mockConnection)
};
jest.mock('../../backend/config/database', () => mockPool);
jest.mock('../../backend/services/walletService', () => ({
  creditWallet: jest.fn().mockResolvedValue({ newBalance: 1500, transactionId: 'tx-payout-1' })
}));

const {
  getVaultOverviewForHost,
  withdrawEventVaultToHost
} = require('../../backend/services/eventVaultService');

describe('White-Box Tests: computePerTicketPromoTotals (promoPricing.js)', () => {
  test('WB-PROMO-01: fixed per-ticket discount across multiple seats', () => {
    const res = computePerTicketPromoTotals({
      amount: 200,
      discountType: 'fixed',
      discountValue: 20,
      seatCount: 2
    });
    expect(res).toEqual({
      discountAmount: 40,
      finalAmount: 160,
      discountPerTicket: 20,
      seatCount: 2,
      unitPrice: 100
    });
  });

  test('WB-PROMO-02: percentage discount with explicit unitPrice (covers lines 17 & 31)', () => {
    const res = computePerTicketPromoTotals({
      amount: 300,
      discountType: 'PERCENT',
      discountValue: 25,
      seatCount: 3,
      unitPrice: 100
    });
    expect(res).toEqual({
      discountAmount: 75,
      finalAmount: 225,
      discountPerTicket: 25,
      seatCount: 3,
      unitPrice: 100
    });
  });

  test('WB-PROMO-03: fixed discount capped at unitPrice and total amount', () => {
    const res = computePerTicketPromoTotals({
      amount: 100,
      discountType: 'fixed',
      discountValue: 250,
      seatCount: 1
    });
    expect(res.discountPerTicket).toBe(100);
    expect(res.discountAmount).toBe(100);
    expect(res.finalAmount).toBe(0);
  });

  test('WB-PROMO-04: handles invalid/null/negative inputs and seatCount < 1 safely', () => {
    const res = computePerTicketPromoTotals({
      amount: 'not-a-number',
      discountType: '',
      discountValue: null,
      seatCount: 0,
      unitPrice: -10
    });
    expect(res).toEqual({
      discountAmount: 0,
      finalAmount: 0,
      discountPerTicket: 0,
      seatCount: 1,
      unitPrice: 0
    });
  });
});

describe('White-Box Tests: withdrawalEligibility & Vault Payout (eventVaultService.js)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('WB-VAULT-01: eligible host can withdraw released positive vault balance after event ends', async () => {
    mockPool.execute.mockImplementation(async (sql) => {
      if (sql.includes('INFORMATION_SCHEMA')) return [[{ count: 1 }]];
      if (sql.includes('FROM events')) {
        return [[{
          id: 'ev-1',
          title: 'Ended Event',
          organizer_id: 'host-1',
          lifecycle_status: 'expired',
          event_date: '2020-01-01 00:00:00'
        }]];
      }
      if (sql.includes('FROM event_vaults')) {
        return [[{
          id: 'v-1',
          event_id: 'ev-1',
          status: 'released',
          balance: 500,
          total_collected: 500,
          total_refunded: 0,
          total_withdrawn: 0
        }]];
      }
      return [[]];
    });

    const res = await getVaultOverviewForHost({
      eventId: 'ev-1',
      hostId: 'host-1',
      includeTransactions: false
    });
    expect(res.canWithdraw).toBe(true);
    expect(res.withdrawAmount).toBe(500);
  });

  test('WB-VAULT-02: rejects withdrawal when event not found (line 458)', async () => {
    mockPool.execute.mockImplementation(async (sql) => {
      if (sql.includes('INFORMATION_SCHEMA')) return [[{ count: 1 }]];
      return [[]];
    });
    mockConnection.execute.mockResolvedValue([[]]);

    const res = await withdrawEventVaultToHost({ eventId: 'missing', hostId: 'host-1' });
    expect(res.success).toBe(false);
    expect(res.status).toBe(404);
  });

  test('WB-VAULT-03: rejects withdrawal for non-owner host (line 461)', async () => {
    mockPool.execute.mockImplementation(async (sql) => {
      if (sql.includes('INFORMATION_SCHEMA')) return [[{ count: 1 }]];
      return [[]];
    });
    mockConnection.execute.mockResolvedValueOnce([[{
      id: 'ev-1',
      organizer_id: 'host-1',
      lifecycle_status: 'expired',
      event_date: '2020-01-01 00:00:00'
    }]]);

    const res = await withdrawEventVaultToHost({ eventId: 'ev-1', hostId: 'other-user' });
    expect(res.success).toBe(false);
    expect(res.status).toBe(403);
  });

  test('WB-VAULT-04: rejects withdrawal when event has not ended yet (line 464)', async () => {
    const futureDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 19).replace('T', ' ');
    mockPool.execute.mockImplementation(async (sql) => {
      if (sql.includes('INFORMATION_SCHEMA')) return [[{ count: 1 }]];
      return [[]];
    });
    mockConnection.execute
      .mockResolvedValueOnce([[{
        id: 'ev-1',
        organizer_id: 'host-1',
        lifecycle_status: 'active',
        event_date: futureDate
      }]])
      .mockResolvedValueOnce([[{
        id: 'v-1',
        event_id: 'ev-1',
        status: 'active',
        balance: 500
      }]]);

    const res = await withdrawEventVaultToHost({ eventId: 'ev-1', hostId: 'host-1' });
    expect(res.success).toBe(false);
    expect(res.message).toMatch(/not ended/i);
  });

  test('WB-VAULT-05: rejects withdrawal when vault is already withdrawn (line 472)', async () => {
    mockPool.execute.mockImplementation(async (sql) => {
      if (sql.includes('INFORMATION_SCHEMA')) return [[{ count: 1 }]];
      return [[]];
    });
    mockConnection.execute
      .mockResolvedValueOnce([[{
        id: 'ev-1',
        organizer_id: 'host-1',
        lifecycle_status: 'expired',
        event_date: '2020-01-01 00:00:00'
      }]])
      .mockResolvedValueOnce([[{
        id: 'v-1',
        event_id: 'ev-1',
        status: 'withdrawn',
        balance: 0
      }]]);

    const res = await withdrawEventVaultToHost({ eventId: 'ev-1', hostId: 'host-1' });
    expect(res.success).toBe(false);
    expect(res.message).toMatch(/already withdrawn/i);
  });

  test('WB-VAULT-06: rejects withdrawal when released balance is zero (line 477)', async () => {
    mockPool.execute.mockImplementation(async (sql) => {
      if (sql.includes('INFORMATION_SCHEMA')) return [[{ count: 1 }]];
      return [[]];
    });
    mockConnection.execute
      .mockResolvedValueOnce([[{
        id: 'ev-1',
        organizer_id: 'host-1',
        lifecycle_status: 'expired',
        event_date: '2020-01-01 00:00:00'
      }]])
      .mockResolvedValueOnce([[{
        id: 'v-1',
        event_id: 'ev-1',
        status: 'released',
        balance: 0
      }]]);

    const res = await withdrawEventVaultToHost({ eventId: 'ev-1', hostId: 'host-1' });
    expect(res.success).toBe(false);
    expect(res.message).toMatch(/no balance/i);
  });
});
