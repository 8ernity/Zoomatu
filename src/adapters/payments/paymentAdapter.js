/**
 * Payment & payout adapter boundary.
 * Demo implementation ONLY — never performs real bank transfers, UPI charges,
 * or stores payment credentials. Structured so a verified backend payment
 * gateway can replace this adapter later without changing earnings/UI logic.
 */

export async function recordCodCollectionDemo({ orderId, displayId, amountPaise }) {
  if (!orderId || !Number.isFinite(amountPaise) || amountPaise <= 0) {
    return {
      ok: false,
      error: { code: 'INVALID_COD_AMOUNT', message: 'Invalid COD collection amount.' },
    };
  }

  return {
    ok: true,
    collection: {
      id: `cod_demo_${orderId}`,
      orderId,
      displayId,
      amountPaise: Math.round(amountPaise),
      type: 'COD_COLLECTION_DEMO', // Explicitly NOT rider income
      status: 'CONFIRMED_DEMO',
      recordedAt: new Date().toISOString(),
      isSimulated: true,
    },
  };
}

export function getPayoutSchedulePreview(availableBalancePaise = 0) {
  return {
    availableBalancePaise: Math.max(0, Math.round(availableBalancePaise)),
    scheduledDateLabel: 'Wed, 30 Dec',
    settlementMode: 'NEFT/IMPS (Demo Preview)',
    realTransferEnabled: false,
  };
}
