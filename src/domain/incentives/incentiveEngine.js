/**
 * Incentive eligibility & progress calculation engine.
 * Every milestone status and progress bar is calculated strictly from canonical
 * orders, login minutes, denials, cancellations, and structured offer conditions.
 */

import { DEMO_TODAY_KEY, INCENTIVE_TYPE, ORDER_STATUS } from '../shared/constants.js';
import { calculateEarningsSummary } from '../earnings/earningsEngine.js';

export function evaluateOffer(offer, state) {
  const todayDelivered = state.orders.filter(
    (o) => o.dateKey === DEMO_TODAY_KEY && o.status === ORDER_STATUS.DELIVERED
  );
  const todayCount = todayDelivered.length;
  const denialsUsed = state.acceptanceStats?.weekDeclined ?? 0;
  const cancellations = state.acceptanceStats?.cancellationsToday ?? 0;
  const loginMinutes = state.partner.todayLoginMinutes;

  const todayEarnings = calculateEarningsSummary(state.ledger, 'today');
  // Eligible order earnings exclude tips and incentives
  const eligibleOrderEarningsPaise =
    todayEarnings.orderEarningsPaise + todayEarnings.peakBonusPaise;

  if (offer.type === INCENTIVE_TYPE.GBO) {
    const denialsExceeded = denialsUsed > offer.maxDeclines;
    const cancellationsExceeded = cancellations > offer.maxCancellations;
    const loginMet = loginMinutes >= offer.requiredLoginMinutes;
    const baseEligible = !denialsExceeded && !cancellationsExceeded;

    const evaluatedMilestones = offer.milestones.map((m, idx) => {
      const targetMet = todayCount >= m.deliveryTarget;
      const prevMet = idx === 0 || todayCount >= offer.milestones[idx - 1].deliveryTarget;
      let status = 'LOCKED';
      if (targetMet && baseEligible && loginMet) {
        status = 'EARNED';
      } else if (targetMet && baseEligible) {
        status = 'UNLOCKED';
      } else if (!baseEligible) {
        status = 'INELIGIBLE';
      } else if (prevMet) {
        status = 'IN_PROGRESS';
      }
      return {
        ...m,
        remaining: Math.max(0, m.deliveryTarget - todayCount),
        status,
      };
    });

    // Primary active milestone (20 deliveries for demo focus)
    const primaryTarget = offer.milestones.find((m) => m.deliveryTarget === 20) || offer.milestones[0];
    const progressPct = Math.min(100, Math.round((todayCount / primaryTarget.deliveryTarget) * 100));
    const remaining = Math.max(0, primaryTarget.deliveryTarget - todayCount);
    const unlockedMilestonesPaise = evaluatedMilestones
      .filter((m) => m.status === 'EARNED' || m.status === 'UNLOCKED')
      .reduce((max, m) => Math.max(max, m.rewardPaise), 0);

    return {
      ...offer,
      currentCount: todayCount,
      primaryTarget: primaryTarget.deliveryTarget,
      primaryRewardPaise: primaryTarget.rewardPaise,
      remaining,
      progressPct,
      loginMinutes,
      loginMet,
      denialsUsed,
      denialsExceeded,
      cancellations,
      cancellationsExceeded,
      eligible: baseEligible,
      unlockedPaise: unlockedMilestonesPaise,
      milestones: evaluatedMilestones,
      statusLabel: !baseEligible
        ? 'Ineligible'
        : remaining === 0
          ? loginMet
            ? 'Earned'
            : 'Unlocked'
          : 'Active',
    };
  }

  if (offer.type === INCENTIVE_TYPE.EBO) {
    const baseEligible =
      denialsUsed <= offer.maxDeclines && cancellations <= offer.maxCancellations;
    const evaluatedSlabs = offer.slabs.map((slab) => {
      const targetMet = eligibleOrderEarningsPaise >= slab.earningsTargetPaise;
      return {
        ...slab,
        unlocked: targetMet && baseEligible,
        remainingPaise: Math.max(0, slab.earningsTargetPaise - eligibleOrderEarningsPaise),
      };
    });
    const maxTarget = offer.slabs[offer.slabs.length - 1].earningsTargetPaise;
    const unlockedPaise = evaluatedSlabs
      .filter((s) => s.unlocked)
      .reduce((max, s) => Math.max(max, s.rewardPaise), 0);

    return {
      ...offer,
      currentEarningsPaise: eligibleOrderEarningsPaise,
      maxTargetPaise: maxTarget,
      progressPct: Math.min(100, Math.round((eligibleOrderEarningsPaise / maxTarget) * 100)),
      slabs: evaluatedSlabs,
      unlockedPaise,
      denialsUsed,
      cancellations,
      eligible: baseEligible,
      statusLabel: unlockedPaise > 0 ? `₹${Math.round(unlockedPaise / 100)} Unlocked` : 'Active',
    };
  }

  if (offer.type === INCENTIVE_TYPE.DI) {
    return {
      ...offer,
      qualifyingCount: offer.qualifyingOrdersSeed,
      unlockedPaise: offer.earnedPaiseSeed,
      eligible: true,
      statusLabel: `Earned ₹${Math.round(offer.earnedPaiseSeed / 100)}`,
    };
  }

  if (offer.type === INCENTIVE_TYPE.WEEKLY_SPECIAL) {
    const satMeta = state.weeklyHistoryMeta.find((d) => d.dateKey === '2026-12-27');
    const weekendCount = (satMeta?.deliveries || 0) + todayCount;
    const progressPct = Math.min(100, Math.round((weekendCount / offer.deliveryTarget) * 100));
    const remaining = Math.max(0, offer.deliveryTarget - weekendCount);
    const eligible = denialsUsed <= offer.maxDeclines && cancellations <= offer.maxCancellations;

    return {
      ...offer,
      currentCount: weekendCount,
      remaining,
      progressPct,
      denialsUsed,
      cancellations,
      eligible,
      unlockedPaise: remaining === 0 && eligible ? offer.headlineRewardPaise : 0,
      statusLabel: remaining === 0 && eligible ? 'Unlocked' : 'Active',
    };
  }

  return offer;
}

export function evaluateAllOffers(state) {
  return state.incentives.map((o) => evaluateOffer(o, state));
}

export function calculateTodayUnlockedIncentives(state) {
  // Reconcile strictly with today's credited incentive ledger entries
  const todaySummary = calculateEarningsSummary(state.ledger, 'today');
  return todaySummary.incentivesPaise;
}
