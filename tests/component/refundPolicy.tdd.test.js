const { calculateRefundPolicy } = require('../../backend/utils/refundPolicy');

describe('TDD: Tiered Cancellation Refund Policy', () => {
  const now = new Date('2026-12-20T12:00:00Z');

  test('Cycle 1a: returns 100% refund when cancelled >= 72 hours before event', () => {
    const eventDate = new Date(now.getTime() + 72 * 3600000);
    const res = calculateRefundPolicy(eventDate, 200, now);
    expect(res.refundRate).toBe(1);
    expect(res.refundAmount).toBe(200);
    expect(res.policyLabel).toBe('full_refund');
    expect(res.isRefundable).toBe(true);
  });

  test('Cycle 1b: returns 0% no_refund when amountPaid <= 0', () => {
    const eventDate = new Date(now.getTime() + 100 * 3600000);
    const res = calculateRefundPolicy(eventDate, 0, now);
    expect(res.refundRate).toBe(0);
    expect(res.refundAmount).toBe(0);
    expect(res.policyLabel).toBe('no_refund');
    expect(res.isRefundable).toBe(false);
  });

  test('Cycle 2: returns 50% partial refund when cancelled between 24 and 72 hours before event', () => {
    const eventDate = new Date(now.getTime() + 48 * 3600000);
    const res = calculateRefundPolicy(eventDate, 200, now);
    expect(res.refundRate).toBe(0.5);
    expect(res.refundAmount).toBe(100);
    expect(res.policyLabel).toBe('partial_refund_50');
    expect(res.isRefundable).toBe(true);
  });

  test('Cycle 3a: returns 0% no_refund when cancelled < 24 hours before event', () => {
    const eventDate = new Date(now.getTime() + 12 * 3600000);
    const res = calculateRefundPolicy(eventDate, 200, now);
    expect(res.refundRate).toBe(0);
    expect(res.refundAmount).toBe(0);
    expect(res.policyLabel).toBe('no_refund');
    expect(res.isRefundable).toBe(false);
  });

  test('Cycle 3b: enforces exact 24h and 72h boundaries', () => {
    const at24 = calculateRefundPolicy(new Date(now.getTime() + 24 * 3600000), 200, now);
    const under24 = calculateRefundPolicy(new Date(now.getTime() + 23.99 * 3600000), 200, now);
    const under72 = calculateRefundPolicy(new Date(now.getTime() + 71.99 * 3600000), 200, now);
    expect(at24.refundRate).toBe(0.5);
    expect(under24.refundRate).toBe(0);
    expect(under72.refundRate).toBe(0.5);
  });
});
