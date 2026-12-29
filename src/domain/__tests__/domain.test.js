import { describe, expect, it } from 'vitest';
import { createSeedState } from '../../data/seed/seedData.js';
import {
  acceptOfferTransition,
  canTransitionOrder,
  completeDeliveryTransition,
  declineOfferTransition,
} from '../orders/orderStateMachine.js';
import {
  calculateEarningsSummary,
  calculatePayoutBalances,
  calculateWeeklyTrend,
} from '../earnings/earningsEngine.js';
import { evaluateOffer } from '../incentives/incentiveEngine.js';
import { calculatePerformanceMetrics } from '../performance/performanceEngine.js';
import { ORDER_STATUS } from '../shared/constants.js';
import { interpolateAlongRoute } from '../../adapters/location/locationService.js';

describe('Zoomatu canonical seed reconciliation', () => {
  it('reconciles Today, Week, and Month totals accurately before active delivery', () => {
    const state = createSeedState();
    const today = calculateEarningsSummary(state.ledger, 'today');
    const week = calculateEarningsSummary(state.ledger, 'week');
    const month = calculateEarningsSummary(state.ledger, 'month');

    expect(today.totalPaise).toBe(124000); // ₹1,240
    expect(today.tipsAndSurgePaise).toBe(18000); // ₹180
    expect(today.incentivesPaise).toBe(27500); // ₹275 (EBO ₹150 + DI ₹125)
    expect(week.totalPaise).toBe(832500); // ₹8,325 before #ZMT-8492
    expect(month.totalPaise).toBe(3458500); // ₹34,585 before #ZMT-8492

    // Sum of breakdowns must equal total exactly
    expect(
      week.orderEarningsPaise + week.incentivesPaise + week.peakBonusPaise + week.tipsPaise
    ).toBe(week.totalPaise);

    const trend = calculateWeeklyTrend(state.ledger, state.weeklyHistoryMeta, state.orders);
    expect(trend.weekTotalPaise).toBe(week.totalPaise);
    expect(trend.weekDeliveries).toBe(91);

    const balances = calculatePayoutBalances(state);
    expect(balances.settledWeeklyPaise).toBe(594000);
    expect(balances.availableBalancePaise).toBe(238500);
  });
});

describe('Order lifecycle state machine & atomic completion', () => {
  it('blocks invalid order transitions', () => {
    expect(canTransitionOrder(ORDER_STATUS.HEADING_TO_PICKUP, ORDER_STATUS.DELIVERED)).toBe(false);
    expect(canTransitionOrder(ORDER_STATUS.HEADING_TO_PICKUP, ORDER_STATUS.HEADING_TO_DROPOFF)).toBe(false);
    expect(canTransitionOrder(ORDER_STATUS.DELIVERED, ORDER_STATUS.ARRIVED_AT_PICKUP)).toBe(false);
    expect(canTransitionOrder(ORDER_STATUS.ARRIVED_AT_PICKUP, ORDER_STATUS.HEADING_TO_DROPOFF)).toBe(true);
    expect(canTransitionOrder(ORDER_STATUS.ARRIVED_AT_DROPOFF, ORDER_STATUS.DELIVERED)).toBe(true);
  });

  it('prevents completing COD order before COD confirmation, OTP, and handover checklist', () => {
    const seed = createSeedState();
    const accepted = acceptOfferTransition(seed, 'offer_demo_8492', '2026-12-28T11:40:00+05:30');
    expect(accepted.error).toBeUndefined();

    // Try completing from HEADING_TO_PICKUP
    const earlyAttempt = completeDeliveryTransition(accepted.state, 'order_demo_8492', '2026-12-28T12:04:00+05:30');
    expect(earlyAttempt.error?.code).toBe('INVALID_ORDER_TRANSITION');

    // Move to ARRIVED_AT_DROPOFF without COD confirmation
    const atDropoff = {
      ...accepted.state,
      orders: accepted.state.orders.map((o) =>
        o.id === 'order_demo_8492' ? { ...o, status: ORDER_STATUS.ARRIVED_AT_DROPOFF } : o
      ),
    };
    const noCod = completeDeliveryTransition(atDropoff, 'order_demo_8492', '2026-12-28T12:04:00+05:30');
    expect(noCod.error?.code).toBe('COD_CONFIRMATION_REQUIRED');

    // Confirm COD only -> handover required
    const codDone = {
      ...atDropoff,
      orders: atDropoff.orders.map((o) =>
        o.id === 'order_demo_8492'
          ? { ...o, payment: { ...o.payment, collectionConfirmed: true } }
          : o
      ),
    };
    const noHandover = completeDeliveryTransition(codDone, 'order_demo_8492', '2026-12-28T12:04:00+05:30');
    expect(noHandover.error?.code).toBe('HANDOVER_CONFIRMATION_REQUIRED');

    // Confirm handover without OTP -> OTP required
    const handoverDone = {
      ...codDone,
      orders: codDone.orders.map((o) =>
        o.id === 'order_demo_8492' ? { ...o, handoverChecklistVerified: true } : o
      ),
    };
    const noOtp = completeDeliveryTransition(handoverDone, 'order_demo_8492', '2026-12-28T12:04:00+05:30');
    expect(noOtp.error?.code).toBe('OTP_REQUIRED');
  });

  it('completes #ZMT-8492 atomically once, excludes COD from earnings, and updates all summaries', () => {
    const seed = createSeedState();
    const accepted = acceptOfferTransition(seed, 'offer_demo_8492', '2026-12-28T11:40:00+05:30');
    const ready = {
      ...accepted.state,
      orders: accepted.state.orders.map((o) =>
        o.id === 'order_demo_8492'
          ? {
              ...o,
              status: ORDER_STATUS.ARRIVED_AT_DROPOFF,
              payment: { ...o.payment, collectionConfirmed: true },
              handoverChecklistVerified: true,
              dropoffOtpVerified: true,
            }
          : o
      ),
    };

    const completed = completeDeliveryTransition(ready, 'order_demo_8492', '2026-12-28T12:04:00+05:30');
    expect(completed.error).toBeUndefined();
    expect(completed.alreadyCompleted).toBe(false);

    // Calling complete again MUST be idempotent (no duplicate ledger entries!)
    const duplicate = completeDeliveryTransition(completed.state, 'order_demo_8492', '2026-12-28T12:05:00+05:30');
    expect(duplicate.alreadyCompleted).toBe(true);
    expect(duplicate.state.ledger.length).toBe(completed.state.ledger.length);

    // Verify reconciled post-completion totals
    const today = calculateEarningsSummary(completed.state.ledger, 'today');
    const week = calculateEarningsSummary(completed.state.ledger, 'week');
    const month = calculateEarningsSummary(completed.state.ledger, 'month');
    const balances = calculatePayoutBalances(completed.state);
    const trend = calculateWeeklyTrend(completed.state.ledger, completed.state.weeklyHistoryMeta, completed.state.orders);

    expect(today.totalPaise).toBe(133500); // ₹1,335 (NOT ₹1,335 + ₹485 COD!)
    expect(week.totalPaise).toBe(842000); // ₹8,420
    expect(week.orderEarningsPaise).toBe(614000); // ₹6,140
    expect(week.incentivesPaise).toBe(125000); // ₹1,250
    expect(week.peakBonusPaise).toBe(68000); // ₹680
    expect(week.tipsPaise).toBe(35000); // ₹350
    expect(month.totalPaise).toBe(3468000); // ₹34,680
    expect(balances.availableBalancePaise).toBe(248000); // ₹2,480
    expect(trend.weekDeliveries).toBe(92);

    // Verify GBO incentive progress moves from 14/20 -> 15/20
    const gboDef = completed.state.incentives.find((i) => i.id === 'offer_gbo_daily');
    const gboAfter = evaluateOffer(gboDef, completed.state);
    expect(gboAfter.currentCount).toBe(15);
    expect(gboAfter.remaining).toBe(5);
    expect(gboAfter.progressPct).toBe(75);
  });

  it('tracks offer decline/expiry without creating an active order and updates incentive denial eligibility', () => {
    const seed = createSeedState();
    const declined = declineOfferTransition(seed, 'offer_demo_8492', '2026-12-28T11:41:00+05:30', 'DECLINED');
    expect(declined.state.activeOrderId).toBeNull();
    expect(declined.state.acceptanceStats.weekDeclined).toBe(2);

    // Second decline exceeds GBO maxDeclines (2)
    const declined2 = declineOfferTransition(declined.state, 'offer_demo_8501', '2026-12-28T11:42:00+05:30', 'DECLINED');
    const gboDef = declined2.state.incentives.find((i) => i.id === 'offer_gbo_daily');
    const gboEval = evaluateOffer(gboDef, declined2.state);
    expect(gboEval.denialsExceeded).toBe(true);
    expect(gboEval.eligible).toBe(false);
    expect(gboEval.statusLabel).toBe('Ineligible');
  });
});

describe('Performance & location interpolation', () => {
  it('derives performance percentages honestly from numerator and denominator', () => {
    const seed = createSeedState();
    const weekPerf = calculatePerformanceMetrics(seed, 'week');
    expect(weekPerf.completedDeliveries).toBe(91);
    expect(weekPerf.onTimePct).toBeGreaterThanOrEqual(90);
    expect(weekPerf.acceptancePct).toBe(Math.round((91 / 92) * 100));
  });

  it('interpolates deterministically along route coordinates', () => {
    const pts = [
      [22.55, 88.35],
      [22.56, 88.37],
    ];
    expect(interpolateAlongRoute(pts, 0)).toEqual([22.55, 88.35]);
    expect(interpolateAlongRoute(pts, 1)).toEqual([22.56, 88.37]);
    expect(interpolateAlongRoute(pts, 0.5)).toEqual([22.555, 88.36]);
  });
});
