function roundMoney(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Number(n.toFixed(2));
}

function getHoursUntilEvent(eventDateRaw, nowRaw = new Date()) {
  if (!eventDateRaw) return null;
  const eventDate = new Date(eventDateRaw);
  const now = nowRaw ? new Date(nowRaw) : new Date();
  if (Number.isNaN(eventDate.getTime()) || Number.isNaN(now.getTime())) {
    return null;
  }
  return (eventDate.getTime() - now.getTime()) / 3600000;
}

function buildPolicyResult(refundRate, amountPaid, policyLabel, reason) {
  const refundAmount = refundRate <= 0 ? 0 : roundMoney(amountPaid * refundRate) || 0;
  return {
    refundRate,
    refundAmount,
    policyLabel,
    reason,
    isRefundable: refundRate > 0 && refundAmount > 0
  };
}

function calculateRefundPolicy(eventDateRaw, amountPaidRaw, nowRaw = new Date()) {
  const amountPaid = roundMoney(amountPaidRaw || 0) || 0;
  if (amountPaid <= 0) {
    return buildPolicyResult(0, 0, 'no_refund', 'No paid amount found for this ticket.');
  }

  const hoursUntil = getHoursUntilEvent(eventDateRaw, nowRaw);
  if (hoursUntil !== null && hoursUntil < 24) {
    return buildPolicyResult(0, amountPaid, 'no_refund', 'No refund available within 24 hours of event start.');
  }
  if (hoursUntil !== null && hoursUntil < 72) {
    return buildPolicyResult(0.5, amountPaid, 'partial_refund_50', 'Partial 50% refund (cancelled 24-72 hours before event).');
  }

  return buildPolicyResult(1, amountPaid, 'full_refund', 'Full refund (cancelled >= 72 hours before event).');
}

module.exports = { calculateRefundPolicy, getHoursUntilEvent };
