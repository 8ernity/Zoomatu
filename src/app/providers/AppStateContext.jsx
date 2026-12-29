import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AVAILABILITY, OFFER_STATUS, ORDER_STATUS } from '../../domain/shared/constants.js';
import {
  acceptOfferTransition,
  canTransitionOrder,
  completeDeliveryTransition,
  declineOfferTransition,
  isActiveOrder,
} from '../../domain/orders/orderStateMachine.js';
import { loadDemoState, resetDemoState, saveDemoState } from '../../repositories/demoStorageRepository.js';

const AppStateContext = createContext(null);

function nowIso() {
  return new Date().toISOString();
}

function appReducer(state, action) {
  switch (action.type) {
    case 'PARTNER_WENT_ONLINE': {
      return {
        ...state,
        partner: { ...state.partner, availability: AVAILABILITY.ONLINE },
      };
    }

    case 'PARTNER_WENT_OFFLINE': {
      const active = state.orders.find((o) => o.id === state.activeOrderId);
      if (active && isActiveOrder(active)) {
        return state; // Guarded in provider action with friendly feedback
      }
      return {
        ...state,
        partner: { ...state.partner, availability: AVAILABILITY.OFFLINE },
      };
    }

    case 'OFFER_ACCEPTED': {
      const res = acceptOfferTransition(state, action.offerId, action.nowIso);
      if (res.error) return state;
      return {
        ...res.state,
        notifications: [
          {
            id: `notif_accepted_${res.order.id}`,
            group: 'Today',
            category: 'ORDER',
            title: `Order #${res.order.displayId} Accepted`,
            body: `Head to ${res.order.restaurant.name} for pickup.`,
            timeLabel: 'Just now',
            createdAt: action.nowIso,
            read: false,
            link: `/delivery/${res.order.id}/pickup/navigation`,
          },
          ...res.state.notifications,
        ],
      };
    }

    case 'OFFER_DECLINED': {
      const res = declineOfferTransition(state, action.offerId, action.nowIso, 'DECLINED');
      return res.error ? state : res.state;
    }

    case 'OFFER_EXPIRED': {
      const res = declineOfferTransition(state, action.offerId, action.nowIso, 'EXPIRED');
      return res.error ? state : res.state;
    }

    case 'OFFER_RESTORED_FOR_DEMO': {
      return {
        ...state,
        offers: state.offers.map((o) =>
          o.id === action.offerId ? { ...o, status: OFFER_STATUS.PENDING, decidedAt: null } : o
        ),
      };
    }

    case 'ARRIVED_AT_PICKUP': {
      return {
        ...state,
        orders: state.orders.map((o) => {
          if (o.id !== action.orderId) return o;
          if (!canTransitionOrder(o.status, ORDER_STATUS.ARRIVED_AT_PICKUP)) return o;
          return {
            ...o,
            status: ORDER_STATUS.ARRIVED_AT_PICKUP,
            arrivedAtPickupAt: action.nowIso,
          };
        }),
      };
    }

    case 'TOGGLE_PICKUP_CHECKLIST': {
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.orderId
            ? { ...o, pickupChecklistVerified: action.checked }
            : o
        ),
      };
    }

    case 'PICKUP_CONFIRMED': {
      const picked = state.orders.find((o) => o.id === action.orderId);
      return {
        ...state,
        orders: state.orders.map((o) => {
          if (o.id !== action.orderId) return o;
          if (!canTransitionOrder(o.status, ORDER_STATUS.HEADING_TO_DROPOFF)) return o;
          return {
            ...o,
            status: ORDER_STATUS.HEADING_TO_DROPOFF,
            pickupChecklistVerified: true,
            pickedUpAt: action.nowIso,
          };
        }),
        notifications: picked
          ? [
              {
                id: `notif_pickup_${picked.id}`,
                group: 'Today',
                category: 'ORDER',
                title: `Picked up #${picked.displayId}`,
                body: `Navigate to ${picked.customer.shortAddress} to complete drop-off.`,
                timeLabel: 'Just now',
                createdAt: action.nowIso,
                read: false,
                link: `/delivery/${picked.id}/dropoff/navigation`,
              },
              ...state.notifications,
            ]
          : state.notifications,
      };
    }

    case 'ARRIVED_AT_DROPOFF': {
      return {
        ...state,
        orders: state.orders.map((o) => {
          if (o.id !== action.orderId) return o;
          if (!canTransitionOrder(o.status, ORDER_STATUS.ARRIVED_AT_DROPOFF)) return o;
          return {
            ...o,
            status: ORDER_STATUS.ARRIVED_AT_DROPOFF,
            arrivedAtDropoffAt: action.nowIso,
          };
        }),
      };
    }

    case 'SET_COD_CONFIRMED': {
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.orderId
            ? { ...o, payment: { ...o.payment, collectionConfirmed: action.confirmed } }
            : o
        ),
      };
    }

    case 'SET_HANDOVER_CONFIRMED': {
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.orderId ? { ...o, handoverChecklistVerified: action.confirmed } : o
        ),
      };
    }

    case 'DELIVERY_OTP_VERIFIED': {
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.orderId ? { ...o, dropoffOtpVerified: true } : o
        ),
      };
    }

    case 'DELIVERY_COMPLETED': {
      const res = completeDeliveryTransition(state, action.orderId, action.nowIso);
      if (res.error) return state;
      const ord = res.order;
      const codEntries = Array.isArray(state.codCollections) ? state.codCollections : [];
      const nextCod =
        ord?.payment?.method === 'COD' && ord?.payment?.codAmountPaise > 0
          ? [
              {
                id: `cod_demo_${ord.id}`,
                orderId: ord.id,
                displayId: ord.displayId,
                amountPaise: ord.payment.codAmountPaise,
                recordedAt: action.nowIso,
                type: 'COD_COLLECTION_DEMO',
              },
              ...codEntries.filter((c) => c.orderId !== ord.id),
            ]
          : codEntries;
      return {
        ...res.state,
        codCollections: nextCod,
      };
    }

    case 'MARK_ACHIEVEMENTS_SHOWN': {
      const existing = Array.isArray(state.unlockedAchievementIds)
        ? state.unlockedAchievementIds
        : [];
      const merged = [...new Set([...existing, ...(action.ids || [])])];
      return {
        ...state,
        unlockedAchievementIds: merged,
      };
    }

    case 'NOTIFICATION_MARKED_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.notificationId ? { ...n, read: true } : n
        ),
      };
    }

    case 'NOTIFICATIONS_MARK_ALL_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    }

    case 'TOGGLE_NOTIFICATION_PREF': {
      return {
        ...state,
        partner: { ...state.partner, notificationsEnabled: action.enabled },
      };
    }

    case 'SET_LANGUAGE': {
      return {
        ...state,
        partner: { ...state.partner, language: action.language },
      };
    }

    case 'CREATE_SUPPORT_TICKET': {
      return {
        ...state,
        supportTickets: [action.ticket, ...state.supportTickets],
        notifications: [
          {
            id: `notif_ticket_${action.ticket.id}`,
            group: 'Today',
            category: 'SUPPORT',
            title: `Support Ticket #${action.ticket.id} Created`,
            body: `${action.ticket.category} — demo ticket logged for review.`,
            timeLabel: 'Just now',
            createdAt: action.ticket.createdAt,
            read: false,
            link: '/help',
          },
          ...state.notifications,
        ],
      };
    }

    case 'ADD_SUPPORT_MESSAGE': {
      return {
        ...state,
        supportMessages: [...state.supportMessages, action.message],
      };
    }

    case 'SET_DEMO_AUTH': {
      return {
        ...state,
        isAuthenticatedDemo: action.value,
      };
    }

    case 'UPDATE_PARTNER_PROFILE': {
      return {
        ...state,
        isAuthenticatedDemo: true,
        partner: {
          ...state.partner,
          ...action.profile,
          vehicle: action.profile.vehicle
            ? { ...state.partner.vehicle, ...action.profile.vehicle }
            : state.partner.vehicle,
          onboardingCompleted: true,
        },
      };
    }

    case 'RESET_DEMO': {
      return action.seedState;
    }

    default:
      return state;
  }
}

export function AppStateProvider({ children, initialState = null }) {
  const [state, dispatch] = useReducer(appReducer, null, () => initialState || loadDemoState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [toasts, setToasts] = useState([]);

  // Persist synthetic demo state cleanly
  useEffect(() => {
    if (!initialState) {
      saveDemoState(state);
    }
  }, [state, initialState]);

  const showToast = useCallback((message, variant = 'default') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleAvailability = useCallback(() => {
    const current = stateRef.current;
    if (current.partner.availability === AVAILABILITY.OFFLINE) {
      dispatch({ type: 'PARTNER_WENT_ONLINE' });
      showToast('You are now Online (Demo Mode)', 'success');
      return { ok: true };
    }
    const active = current.orders.find((o) => o.id === current.activeOrderId);
    if (active && isActiveOrder(active)) {
      showToast('Finish your active delivery before going offline.', 'error');
      return { ok: false, reason: 'ACTIVE_ORDER_EXISTS' };
    }
    dispatch({ type: 'PARTNER_WENT_OFFLINE' });
    showToast('You are now Offline');
    return { ok: true };
  }, [showToast]);

  const acceptOffer = useCallback(
    (offerId) => {
      const res = acceptOfferTransition(stateRef.current, offerId, nowIso());
      if (res.error) {
        showToast(res.error.message, 'error');
        return { ok: false, error: res.error };
      }
      dispatch({ type: 'OFFER_ACCEPTED', offerId, nowIso: res.order.acceptedAt });
      showToast(`Order #${res.order.displayId} accepted!`, 'success');
      return { ok: true, order: res.order };
    },
    [showToast]
  );

  const declineOffer = useCallback(
    (offerId, reason = 'DECLINED') => {
      const res = declineOfferTransition(stateRef.current, offerId, nowIso(), reason);
      if (res.error) {
        return { ok: false, error: res.error };
      }
      dispatch({
        type: reason === 'EXPIRED' ? 'OFFER_EXPIRED' : 'OFFER_DECLINED',
        offerId,
        nowIso: nowIso(),
      });
      showToast(reason === 'EXPIRED' ? 'Offer expired.' : 'Offer declined.');
      return { ok: true };
    },
    [showToast]
  );

  const restoreOfferForDemo = useCallback(
    (offerId) => {
      dispatch({ type: 'OFFER_RESTORED_FOR_DEMO', offerId });
      showToast('New demo offer ready to review!', 'success');
    },
    [showToast]
  );

  const markArrivedAtPickup = useCallback(
    (orderId) => {
      dispatch({ type: 'ARRIVED_AT_PICKUP', orderId, nowIso: nowIso() });
      showToast('Marked arrived at restaurant', 'success');
      return { ok: true };
    },
    [showToast]
  );

  const togglePickupChecklist = useCallback((orderId, checked) => {
    dispatch({ type: 'TOGGLE_PICKUP_CHECKLIST', orderId, checked });
  }, []);

  const confirmPickup = useCallback(
    (orderId) => {
      const order = stateRef.current.orders.find((o) => o.id === orderId);
      if (!order) {
        showToast('Order not found.', 'error');
        return { ok: false };
      }
      // If user navigated back after already picking up, advance smoothly instead of showing an error
      if (
        order.status === ORDER_STATUS.PICKED_UP ||
        order.status === ORDER_STATUS.HEADING_TO_DROPOFF ||
        order.status === ORDER_STATUS.ARRIVED_AT_DROPOFF
      ) {
        return { ok: true, alreadyPickedUp: true, order };
      }
      if (order.status === ORDER_STATUS.DELIVERED) {
        showToast('This order has already been delivered.');
        return { ok: false, reason: 'ALREADY_DELIVERED' };
      }
      if (!canTransitionOrder(order.status, ORDER_STATUS.HEADING_TO_DROPOFF)) {
        showToast('Mark arrived at the restaurant first.', 'error');
        return { ok: false };
      }
      dispatch({ type: 'PICKUP_CONFIRMED', orderId, nowIso: nowIso() });
      showToast('Parcel collected! Heading to customer.', 'success');
      return { ok: true, order };
    },
    [showToast]
  );

  const markArrivedAtDropoff = useCallback(
    (orderId) => {
      dispatch({ type: 'ARRIVED_AT_DROPOFF', orderId, nowIso: nowIso() });
      showToast('Arrived at customer location', 'success');
      return { ok: true };
    },
    [showToast]
  );

  const setCodConfirmed = useCallback((orderId, confirmed) => {
    dispatch({ type: 'SET_COD_CONFIRMED', orderId, confirmed });
  }, []);

  const setHandoverConfirmed = useCallback((orderId, confirmed) => {
    dispatch({ type: 'SET_HANDOVER_CONFIRMED', orderId, confirmed });
  }, []);

  const verifyDeliveryOtp = useCallback(
    (orderId, otpInput) => {
      const order = stateRef.current.orders.find((o) => o.id === orderId);
      if (!order) return { ok: false, message: 'Order not found.' };
      if (String(otpInput).trim() === String(order.dropoffOtpDemo)) {
        dispatch({ type: 'DELIVERY_OTP_VERIFIED', orderId });
        showToast('Demo OTP verified!', 'success');
        return { ok: true };
      }
      return { ok: false, message: `Incorrect demo OTP. Use ${order.dropoffOtpDemo} for this demo order.` };
    },
    [showToast]
  );

  const completeDelivery = useCallback(
    (orderId) => {
      const res = completeDeliveryTransition(stateRef.current, orderId, nowIso());
      if (res.error) {
        showToast(res.error.message, 'error');
        return { ok: false, error: res.error };
      }
      if (!res.alreadyCompleted) {
        dispatch({ type: 'DELIVERY_COMPLETED', orderId, nowIso: res.order.deliveredAt });
      }
      return { ok: true, order: res.order, alreadyCompleted: res.alreadyCompleted };
    },
    [showToast]
  );

  const markNotificationRead = useCallback((notificationId) => {
    dispatch({ type: 'NOTIFICATION_MARKED_READ', notificationId });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    dispatch({ type: 'NOTIFICATIONS_MARK_ALL_READ' });
    showToast('All notifications marked read');
  }, [showToast]);

  const toggleNotificationPref = useCallback(
    (enabled) => {
      dispatch({ type: 'TOGGLE_NOTIFICATION_PREF', enabled });
      showToast(enabled ? 'Demo notifications enabled' : 'Demo notifications muted');
    },
    [showToast]
  );

  const setLanguage = useCallback(
    (language) => {
      dispatch({ type: 'SET_LANGUAGE', language });
      showToast(`App language set to ${language}`);
    },
    [showToast]
  );

  const createSupportTicket = useCallback(
    ({ category, orderDisplayId, summary }) => {
      const ticket = {
        id: `SUP-${Math.floor(2100 + Math.random() * 800)}`,
        category,
        orderDisplayId: orderDisplayId || null,
        summary,
        status: 'Open (Demo)',
        createdAt: nowIso(),
      };
      dispatch({ type: 'CREATE_SUPPORT_TICKET', ticket });
      showToast(`Ticket #${ticket.id} submitted (Demo)`, 'success');
      return ticket;
    },
    [showToast]
  );

  const sendSupportMessage = useCallback((text) => {
    const clean = text.trim();
    if (!clean) return;
    const timeStr = new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());

    dispatch({
      type: 'ADD_SUPPORT_MESSAGE',
      message: {
        id: `msg_u_${Date.now()}`,
        sender: 'rider',
        text: clean,
        time: timeStr,
      },
    });

    // Deterministic demo reply
    window.setTimeout(() => {
      const lower = clean.toLowerCase();
      let reply = 'Thanks for reaching out! A demo support ticket reference has been noted. For real assistance in production, live agents would join here.';
      if (lower.includes('payout') || lower.includes('payment') || lower.includes('earning')) {
        reply = 'Demo payouts settle every Wednesday (sample schedule). Check Earnings → Payouts & Ledger to inspect your fictional balance.';
      } else if (lower.includes('map') || lower.includes('gps') || lower.includes('location')) {
        reply = 'If GPS permission is denied, Zoomatu automatically falls back to the clearly labelled Kolkata demo location so you can complete every step.';
      } else if (lower.includes('cod') || lower.includes('cash')) {
        reply = 'COD collection amounts are collected separately from the customer and are never added to your rider earnings.';
      } else if (lower.includes('wait') || lower.includes('delay') || lower.includes('restaurant')) {
        reply = 'We noted the restaurant wait status in this demo chat. You can mark parcel collected once the sealed bag is handed over.';
      }
      dispatch({
        type: 'ADD_SUPPORT_MESSAGE',
        message: {
          id: `msg_a_${Date.now()}`,
          sender: 'agent',
          text: reply,
          time: timeStr,
        },
      });
    }, 350);
  }, []);

  const resetDemo = useCallback(
    ({ enterDemoGate = false } = {}) => {
      const fresh = resetDemoState();
      if (enterDemoGate) {
        fresh.isAuthenticatedDemo = false;
      }
      dispatch({ type: 'RESET_DEMO', seedState: fresh });
      showToast('Demo session reset to initial state');
    },
    [showToast]
  );

  const enterDemoSession = useCallback(() => {
    dispatch({ type: 'SET_DEMO_AUTH', value: true });
    showToast('Welcome back, Sourav (Demo Mode)', 'success');
  }, [showToast]);

  const updatePartnerProfile = useCallback(
    (profile) => {
      dispatch({ type: 'UPDATE_PARTNER_PROFILE', profile });
      showToast(`Profile saved for ${profile.firstName || profile.displayName}!`, 'success');
    },
    [showToast]
  );

  const markAchievementsShown = useCallback((ids) => {
    if (!Array.isArray(ids) || !ids.length) return;
    dispatch({ type: 'MARK_ACHIEVEMENTS_SHOWN', ids });
  }, []);

  const activeOrder = useMemo(() => {
    if (!state.activeOrderId) return null;
    const found = state.orders.find((o) => o.id === state.activeOrderId);
    return found && isActiveOrder(found) ? found : null;
  }, [state.activeOrderId, state.orders]);

  const pendingOffer = useMemo(
    () => state.offers.find((o) => o.status === OFFER_STATUS.PENDING) || null,
    [state.offers]
  );

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const value = useMemo(
    () => ({
      state,
      activeOrder,
      pendingOffer,
      unreadCount,
      toasts,
      showToast,
      dismissToast,
      toggleAvailability,
      acceptOffer,
      declineOffer,
      restoreOfferForDemo,
      markArrivedAtPickup,
      togglePickupChecklist,
      confirmPickup,
      markArrivedAtDropoff,
      setCodConfirmed,
      setHandoverConfirmed,
      verifyDeliveryOtp,
      completeDelivery,
      markNotificationRead,
      markAllNotificationsRead,
      toggleNotificationPref,
      setLanguage,
      createSupportTicket,
      sendSupportMessage,
      resetDemo,
      enterDemoSession,
      updatePartnerProfile,
      markAchievementsShown,
    }),
    [
      state,
      activeOrder,
      pendingOffer,
      unreadCount,
      toasts,
      showToast,
      dismissToast,
      toggleAvailability,
      acceptOffer,
      declineOffer,
      restoreOfferForDemo,
      markArrivedAtPickup,
      togglePickupChecklist,
      confirmPickup,
      markArrivedAtDropoff,
      setCodConfirmed,
      setHandoverConfirmed,
      verifyDeliveryOtp,
      completeDelivery,
      markNotificationRead,
      markAllNotificationsRead,
      toggleNotificationPref,
      setLanguage,
      createSupportTicket,
      sendSupportMessage,
      resetDemo,
      enterDemoSession,
      updatePartnerProfile,
      markAchievementsShown,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
