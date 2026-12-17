const { computePerTicketPromoTotals } = require('../../backend/utils/promoPricing');

const mockPool = {
  execute: jest.fn(),
  query: jest.fn().mockResolvedValue([[], []]),
  getConnection: jest.fn()
};
jest.mock('../../backend/config/database', () => mockPool);

const { getVaultOverviewForHost } = require('../../backend/services/eventVaultService');

describe('White-Box Baseline Tests (Initial Coverage)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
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
  });

  test('WB-PROMO-01: basic fixed promo discount calculation', () => {
    const res = computePerTicketPromoTotals({
      amount: 200,
      discountType: 'fixed',
      discountValue: 20,
      seatCount: 2
    });
    expect(res.discountAmount).toBe(40);
    expect(res.finalAmount).toBe(160);
  });

  test('WB-VAULT-01: eligible host can withdraw released positive vault balance after event ends', async () => {
    const res = await getVaultOverviewForHost({
      eventId: 'ev-1',
      hostId: 'host-1',
      includeTransactions: false
    });
    expect(res.canWithdraw).toBe(true);
    expect(res.withdrawAmount).toBe(500);
  });
});
