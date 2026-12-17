const REFUND_TIERS = [
  { minHours: 72, rate: 1, label: 'full_refund', reason: 'Full refund (cancelled >= 72 hours before event).' },
  { minHours: 24, rate: 0.5, label: 'partial_refund_50', reason: 'Partial 50% refund (cancelled 24-72 hours before event).' },
  { minHours: -Infinity, rate: 0, label: 'no_refund', reason: 'No refund available within 24 hours of event start.' }
];

function roundMoney(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Number(n.toFixed(2));
}

/** Compute whole/fractional hours remaining until event start, or null if date is invalid. */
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

/** Calculate tiered cancellation refund policy based on hours remaining until event start. */
function calculateRefundPolicy(eventDateRaw, amountPaidRaw, nowRaw = new Date()) {
  const amountPaid = roundMoney(amountPaidRaw || 0) || 0;
  if (amountPaid <= 0) {
    return buildPolicyResult(0, 0, 'no_refund', 'No paid amount found for this ticket.');
  }

  const hoursUntil = getHoursUntilEvent(eventDateRaw, nowRaw);
  if (hoursUntil === null) {
    return buildPolicyResult(1, amountPaid, 'full_refund', 'Full refund.');
  }

  const tier = REFUND_TIERS.find((t) => hoursUntil >= t.minHours) || REFUND_TIERS[REFUND_TIERS.length - 1];
  return buildPolicyResult(tier.rate, amountPaid, tier.label, tier.reason);
}

module.exports = { calculateRefundPolicy, getHoursUntilEvent, REFUND_TIERS };
