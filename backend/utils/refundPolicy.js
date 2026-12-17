function roundMoney(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Number(n.toFixed(2));
}

function calculateRefundPolicy(eventDateRaw, amountPaidRaw, nowRaw = new Date()) {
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

  const eventDate = eventDateRaw ? new Date(eventDateRaw) : null;
  const now = nowRaw ? new Date(nowRaw) : new Date();
  if (eventDate && !Number.isNaN(eventDate.getTime())) {
    const hoursUntil = (eventDate.getTime() - now.getTime()) / 3600000;
    if (hoursUntil >= 24 && hoursUntil < 72) {
      return {
        refundRate: 0.5,
        refundAmount: roundMoney(amountPaid * 0.5),
        policyLabel: 'partial_refund_50',
        reason: 'Partial 50% refund (cancelled 24-72 hours before event).',
        isRefundable: true
      };
    }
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
