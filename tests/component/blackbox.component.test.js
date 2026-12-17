/**
 * Black-box Component Tests derived from Revised FRs & EP/BVA Designs
 * Covers: eventSeating, refundWalletUtils, supportController, walletController
 */
const { toSafeInteger, resolveSeatConfig, getTicketCapacity } = require('../../backend/utils/eventSeating');
const { roundMoney } = require('../../backend/utils/refundWalletUtils');

// Mock database & models for isolated component testing of controllers
jest.mock('../../backend/config/database', () => {
  const conn = {
    beginTransaction: jest.fn().mockResolvedValue(undefined),
    commit: jest.fn().mockResolvedValue(undefined),
    rollback: jest.fn().mockResolvedValue(undefined),
    release: jest.fn(),
    execute: jest.fn().mockResolvedValue([[], []])
  };
  return {
    execute: jest.fn().mockResolvedValue([[], []]),
    query: jest.fn().mockResolvedValue([[], []]),
    getConnection: jest.fn().mockResolvedValue(conn)
  };
});
jest.mock('../../backend/models/SupportTicket', () => ({
  create: jest.fn().mockResolvedValue(undefined),
  findByUserId: jest.fn().mockResolvedValue([])
}));
jest.mock('../../backend/models/User', () => ({
  findById: jest.fn().mockResolvedValue({
    id: 'user-1',
    full_name: 'Test User',
    email: 'user@test.local'
  })
}));
jest.mock('../../backend/services/walletService', () => ({
  roundMoney: (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
  },
  lockUserWallet: jest.fn().mockResolvedValue({ wallet_balance: 500 }),
  creditWallet: jest.fn().mockResolvedValue({ newBalance: 550, transactionId: 'tx-1' }),
  debitWallet: jest.fn().mockResolvedValue({ newBalance: 400, transactionId: 'tx-2' }),
  getWalletOverview: jest.fn().mockResolvedValue({ balance: 500, transactions: [] })
}));

const supportController = require('../../backend/controllers/supportController');
const walletController = require('../../backend/controllers/walletController');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('Component Tests: eventSeating & refundWalletUtils (Black-Box)', () => {
  test('TC-CMP-SEAT-01: resolveSeatConfig computes exact total from explicit tiers (FR-07)', () => {
    const cfg = resolveSeatConfig({ standard_seats: 50, special_seats: 20, vip_seats: 10 });
    expect(cfg).toEqual({ total: 80, standard: 50, special: 20, vip: 10 });
  });

  test('TC-CMP-SEAT-02: getTicketCapacity returns correct capacity per tier (FR-06, FR-09)', () => {
    const src = { standard_seats: 60, special_seats: 25, vip_seats: 15 };
    expect(getTicketCapacity(src, 'standard')).toBe(60);
    expect(getTicketCapacity(src, 'special')).toBe(25);
    expect(getTicketCapacity(src, 'VIP')).toBe(15);
  });

  test('TC-CMP-SEAT-03: toSafeInteger clamps negatives and handles non-finite inputs', () => {
    expect(toSafeInteger(-5, 0)).toBe(0);
    expect(toSafeInteger(12.9, 0)).toBe(12);
    expect(toSafeInteger('bad', 7)).toBe(7);
  });

  test('TC-CMP-MONEY-01: roundMoney rounds to 2 decimals and rejects non-finite values', () => {
    expect(roundMoney(99.995)).toBe(100);
    expect(roundMoney('49.99')).toBe(49.99);
    expect(roundMoney('abc')).toBeNull();
  });
});

describe('Component Tests: Wallet Top-Up BVA (FR-17: 50..10000 EGP)', () => {
  beforeEach(() => jest.clearAllMocks());

  test.each([
    ['TC-CMP-01', 49.99, [400]],
    ['TC-CMP-02', 50, [200, 201]],
    ['TC-CMP-03', 10000, [200, 201]],
    ['TC-CMP-04', 10000.01, [400]],
    ['TC-CMP-TOP-NEG', -10, [400]],
    ['TC-CMP-TOP-STR', 'abc', [400]]
  ])('%s: topUpWallet(%p) returns expected HTTP status', async (_id, amount, expectedStatuses) => {
    const req = { user: { userId: 'user-1', id: 'user-1' }, body: { amount } };
    const res = mockRes();
    await walletController.topUpWallet(req, res);
    expect(expectedStatuses).toContain(res.status.mock.calls[0][0]);
  });
});

describe('Component Tests: Card Withdrawal BVA (FR-18: 12..19 digits)', () => {
  beforeEach(() => jest.clearAllMocks());

  test.each([
    ['TC-CMP-05a', '41111111111', [400]],
    ['TC-CMP-05b', '411111111111', [200, 201]],
    ['TC-CMP-06a', '4111111111111111111', [200, 201]],
    ['TC-CMP-06b', '41111111111111111111', [400]]
  ])('%s: withdrawToCard card length %s returns expected HTTP status', async (_id, cardNumber, expectedStatuses) => {
    const req = {
      user: { userId: 'user-1', id: 'user-1' },
      body: {
        amount: 100,
        cardNumber,
        cardHolder: 'Test User',
        expiry: '12/29'
      }
    };
    const res = mockRes();
    await walletController.withdrawToCard(req, res);
    expect(expectedStatuses).toContain(res.status.mock.calls[0][0]);
  });
});

describe('Component Tests: Support Ticket BVA (FR-27: subject 1..255, message 1..500)', () => {
  beforeEach(() => jest.clearAllMocks());

  test.each([
    ['TC-CMP-08a', '', 'Valid message', 400],
    ['TC-CMP-08b', 'A', 'Valid message', 201],
    ['TC-CMP-08c', 'S'.repeat(255), 'Valid message', 201],
    ['TC-CMP-08d', 'S'.repeat(256), 'Valid message', 400],
    ['TC-CMP-09a', 'Valid subject', '', 400],
    ['TC-CMP-09b', 'Valid subject', 'M', 201],
    ['TC-CMP-09c', 'Valid subject', 'M'.repeat(500), 201],
    ['TC-CMP-09d', 'Valid subject', 'M'.repeat(501), 400]
  ])('%s: createSupportTicket returns HTTP %i', async (_id, subject, message, expectedStatus) => {
    const req = {
      user: { userId: 'user-1', id: 'user-1' },
      body: { category: 'general', subject, message }
    };
    const res = mockRes();
    await supportController.createSupportTicket(req, res);
    expect(res.status).toHaveBeenCalledWith(expectedStatus);
  });
});
