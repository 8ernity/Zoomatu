/**
 * Order lifecycle state machine & transition validator.
 * Single source of truth for all permitted transitions and atomic completion.
 */

import {
  ACTIVE_ORDER_STATUSES,
  LEDGER_STATUS,
  LEDGER_TYPE,
  OFFER_STATUS,
  ORDER_STATUS,
} from '../shared/constants.js';

export const ALLOWED_TRANSITIONS = Object.freeze({
  [ORDER_STATUS.HEADING_TO_PICKUP]: [ORDER_STATUS.ARRIVED_AT_PICKUP, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.ARRIVED_AT_PICKUP]: [ORDER_STATUS.HEADING_TO_DROPOFF, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PICKED_UP]: [ORDER_STATUS.HEADING_TO_DROPOFF],
  [ORDER_STATUS.HEADING_TO_DROPOFF]: [ORDER_STATUS.ARRIVED_AT_DROPOFF],
  [ORDER_STATUS.ARRIVED_AT_DROPOFF]: [ORDER_STATUS.DELIVERED],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
  [ORDER_STATUS.EXPIRED]: [],
});

export function canTransitionOrder(fromStatus, toStatus) {
  const allowed = ALLOWED_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

export function isActiveOrder(order) {
  return Boolean(order && ACTIVE_ORDER_STATUSES.has(order.status));
}

export function createServiceError(code, message, details = {}) {
  return { code, message, retryable: false, details };
}

export function getNextDeliveryRoute(order) {
  if (!order) return '/orders';
  switch (order.status) {
    case ORDER_STATUS.HEADING_TO_PICKUP:
      return `/delivery/${order.id}/pickup/navigation`;
    case ORDER_STATUS.ARRIVED_AT_PICKUP:
      return `/delivery/${order.id}/pickup`;
    case ORDER_STATUS.PICKED_UP:
    case ORDER_STATUS.HEADING_TO_DROPOFF:
      return `/delivery/${order.id}/dropoff/navigation`;
    case ORDER_STATUS.ARRIVED_AT_DROPOFF:
      return `/delivery/${order.id}/handover`;
    case ORDER_STATUS.DELIVERED:
      return `/delivery/${order.id}/success`;
    default:
      return '/orders';
  }
}

export function acceptOfferTransition(state, offerId, nowIso) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { error: createServiceError('OFFER_NOT_FOUND', 'Offer could not be found.', { offerId }) };
  }
  if (offer.status !== OFFER_STATUS.PENDING) {
    return { error: createServiceError('OFFER_NOT_PENDING', 'This offer has already been decided.', { offerId, status: offer.status }) };
  }
  if (state.activeOrderId) {
    const existing = state.orders.find((o) => o.id === state.activeOrderId);
    if (existing && isActiveOrder(existing)) {
      return {
        error: createServiceError(
          'ACTIVE_ORDER_EXISTS',
          'Complete your active delivery before accepting a new offer.',
          { activeOrderId: existing.id }
        ),
      };
    }
  }

  const newOrder = {
    id: offer.orderId,
    displayId: offer.displayId,
    offerId: offer.id,
    status: ORDER_STATUS.HEADING_TO_PICKUP,
    dateKey: '2026-12-28',
    zoneId: state.partner.zoneId,
    restaurant: offer.restaurant,
    customer: offer.customer,
    items: offer.items,
    distanceMeters: offer.distanceMeters,
    expectedMinutes: offer.expectedMinutes,
    pickupEtaMinutes: offer.pickupEtaMinutes,
    dropoffEtaMinutes: offer.dropoffEtaMinutes,
    earningEstimatePaise: offer.earningEstimatePaise,
    basePaise: offer.basePaise,
    surgePaise: offer.surgePaise,
    tipPaise: 0,
    onTime: true,
    payment: { ...offer.payment },
    pickupOtpDemo: offer.pickupOtpDemo,
    dropoffOtpDemo: offer.dropoffOtpDemo,
    dropoffOtpVerified: false,
    pickupChecklistVerified: false,
    handoverChecklistVerified: false,
    instructions: offer.instructions,
    riderStartLocation: offer.riderStartLocation,
    routeToPickup: offer.routeToPickup,
    routeToDropoff: offer.routeToDropoff,
    isSimulated: offer.isSimulated,
    acceptedAt: nowIso,
    arrivedAtPickupAt: null,
    pickedUpAt: null,
    arrivedAtDropoffAt: null,
    deliveredAt: null,
  };

  return {
    state: {
      ...state,
      offers: state.offers.map((o) =>
        o.id === offerId ? { ...o, status: OFFER_STATUS.ACCEPTED, decidedAt: nowIso } : o
      ),
      orders: [newOrder, ...state.orders.filter((o) => o.id !== newOrder.id)],
      activeOrderId: newOrder.id,
      acceptanceStats: {
        ...state.acceptanceStats,
        todayAccepted: state.acceptanceStats.todayAccepted + 1,
        weekAccepted: state.acceptanceStats.weekAccepted + 1,
      },
    },
    order: newOrder,
  };
}

export function declineOfferTransition(state, offerId, nowIso, reason = 'DECLINED') {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { error: createServiceError('OFFER_NOT_FOUND', 'Offer could not be found.', { offerId }) };
  }
  if (offer.status !== OFFER_STATUS.PENDING) {
    return { error: createServiceError('OFFER_NOT_PENDING', 'This offer is no longer active.', { offerId }) };
  }

  const nextStatus = reason === 'EXPIRED' ? OFFER_STATUS.EXPIRED : OFFER_STATUS.DECLINED;
  const isExpired = nextStatus === OFFER_STATUS.EXPIRED;

  const cancelledOrderRecord = {
    id: `${offer.orderId}_${nextStatus.toLowerCase()}`,
    displayId: offer.displayId,
    status: isExpired ? ORDER_STATUS.EXPIRED : ORDER_STATUS.CANCELLED,
    dateKey: '2026-12-28',
    zoneId: state.partner.zoneId,
    restaurant: offer.restaurant,
    customer: offer.customer,
    items: offer.items,
    distanceMeters: offer.distanceMeters,
    expectedMinutes: offer.expectedMinutes,
    earningEstimatePaise: offer.earningEstimatePaise,
    basePaise: offer.basePaise,
    surgePaise: offer.surgePaise,
    tipPaise: 0,
    deliveredAt: nowIso,
  };

  return {
    state: {
      ...state,
      offers: state.offers.map((o) =>
        o.id === offerId ? { ...o, status: nextStatus, decidedAt: nowIso } : o
      ),
      orders: [cancelledOrderRecord, ...state.orders.filter((o) => o.id !== cancelledOrderRecord.id)],
      acceptanceStats: {
        ...state.acceptanceStats,
        todayDeclined: state.acceptanceStats.todayDeclined + (isExpired ? 0 : 1),
        todayExpired: state.acceptanceStats.todayExpired + (isExpired ? 1 : 0),
        weekDeclined: state.acceptanceStats.weekDeclined + (isExpired ? 0 : 1),
        weekExpired: state.acceptanceStats.weekExpired + (isExpired ? 1 : 0),
      },
      notifications: [
        {
          id: `notif_${offerId}_${Date.now()}`,
          group: 'Today',
          category: 'ORDER',
          title: isExpired ? `Offer #${offer.displayId} Expired` : `Offer #${offer.displayId} Declined`,
          body: isExpired
            ? 'The demo countdown ended. No active delivery was created.'
            : 'You declined this delivery offer. Your incentive denial count has been updated.',
          timeLabel: 'Just now',
          createdAt: nowIso,
          read: false,
          link: '/orders',
        },
        ...state.notifications,
      ],
    },
  };
}

export function completeDeliveryTransition(state, orderId, nowIso) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) {
    return { error: createServiceError('ORDER_NOT_FOUND', 'Order not found.', { orderId }) };
  }

  // Idempotency guard: if already delivered and ledger entry exists, return unchanged safely
  if (order.status === ORDER_STATUS.DELIVERED || state.completedOfferOrderIds.includes(orderId)) {
    return { state, order, alreadyCompleted: true };
  }

  if (!canTransitionOrder(order.status, ORDER_STATUS.DELIVERED)) {
    return {
      error: createServiceError(
        'INVALID_ORDER_TRANSITION',
        'Complete pickup and reach the customer before completing delivery.',
        { orderId, status: order.status }
      ),
    };
  }

  if (order.payment?.method === 'COD' && !order.payment.collectionConfirmed) {
    return {
      error: createServiceError(
        'COD_CONFIRMATION_REQUIRED',
        'Confirm cash or UPI collection before completing this COD delivery.'
      ),
    };
  }

  if (!order.handoverChecklistVerified) {
    return {
      error: createServiceError(
        'HANDOVER_CONFIRMATION_REQUIRED',
        'Confirm the sealed parcel was handed over to the customer.'
      ),
    };
  }

  if (order.dropoffOtpDemo && !order.dropoffOtpVerified) {
    return {
      error: createServiceError(
        'OTP_REQUIRED',
        'Verify the 4-digit demo delivery OTP before completing this delivery.'
      ),
    };
  }

  const deliveredOrder = {
    ...order,
    status: ORDER_STATUS.DELIVERED,
    deliveredAt: nowIso,
  };

  const newLedgerEntries = [
    {
      id: `ledger_${order.id}`,
      orderId: order.id,
      displayId: order.displayId,
      title: order.restaurant.name,
      subtitle: `#${order.displayId}`,
      type: LEDGER_TYPE.ORDER_EARNING,
      status: LEDGER_STATUS.EARNED,
      amountPaise: order.basePaise,
      surgePaise: order.surgePaise,
      tipPaise: order.tipPaise || 0,
      occurredAt: nowIso,
      dateKey: order.dateKey || '2026-12-28',
      settled: false,
    },
  ];

  if (order.surgePaise > 0) {
    newLedgerEntries.push({
      id: `ledger_surge_${order.id}`,
      orderId: order.id,
      displayId: order.displayId,
      title: `Peak Surge · ${order.displayId}`,
      subtitle: 'Peak-hour bonus',
      type: LEDGER_TYPE.PEAK_BONUS,
      status: LEDGER_STATUS.EARNED,
      amountPaise: order.surgePaise,
      occurredAt: nowIso,
      dateKey: order.dateKey || '2026-12-28',
      settled: false,
    });
  }

  // Note: COD collection amount is NEVER added to earnings ledger!
  const updatedOrders = state.orders.map((o) => (o.id === orderId ? deliveredOrder : o));
  const todayCompletedCount = updatedOrders.filter(
    (o) => o.dateKey === '2026-12-28' && o.status === ORDER_STATUS.DELIVERED
  ).length;
  const gboRemaining = Math.max(0, 20 - todayCompletedCount);
  const earnedRupees = Math.round((order.basePaise + order.surgePaise) / 100);

  return {
    state: {
      ...state,
      orders: updatedOrders,
      activeOrderId: state.activeOrderId === orderId ? null : state.activeOrderId,
      ledger: [...newLedgerEntries, ...state.ledger],
      completedOfferOrderIds: [...state.completedOfferOrderIds, orderId],
      notifications: [
        {
          id: `notif_delivered_${orderId}`,
          group: 'Today',
          category: 'ORDER',
          title: `Order #${order.displayId} Delivered`,
          body: `You earned +₹${earnedRupees} from ${order.restaurant.name}. ${gboRemaining > 0 ? `${gboRemaining} more orders to unlock ₹300.` : 'Daily target milestone reached!'}`,
          timeLabel: 'Just now',
          createdAt: nowIso,
          read: false,
          link: `/delivery/${order.id}/success`,
        },
        ...state.notifications,
      ],
    },
    order: deliveredOrder,
    alreadyCompleted: false,
  };
}
