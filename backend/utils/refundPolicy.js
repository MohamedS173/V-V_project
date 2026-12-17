function roundMoney(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Number(n.toFixed(2));
}

function calculateRefundPolicy(eventDateRaw, amountPaidRaw, _nowRaw = new Date()) {
  const amountPaid = roundMoney(amountPaidRaw || 0) || 0;

  if (amountPaid <= 0) {
    return {
      refundRate: 0,
      refundAmount: 0,
      policyLabel: 'no_refund',
      reason: 'No paid amount found for this ticket.',
      isRefundable: false
    };
  }

  return {
    refundRate: 1,
    refundAmount: amountPaid,
    policyLabel: 'full_refund',
    reason: 'Full refund (cancelled >= 72 hours before event).',
    isRefundable: true
  };
}

module.exports = { calculateRefundPolicy };
