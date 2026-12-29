/**
 * Achievement & milestone detection engine.
 * Computes unlocked delivery milestones strictly from canonical order history
 * and incentive rules, deduplicating achievements so none fire repeatedly.
 */

import { DEMO_TODAY_KEY, ORDER_STATUS } from '../shared/constants.js';
import { evaluateOffer } from '../incentives/incentiveEngine.js';

export function detectDeliveryAchievements(state, completedOrderId) {
  if (!completedOrderId) return [];
  const shown = new Set(state.unlockedAchievementIds || []);
  const achievements = [];

  const todayDelivered = state.orders.filter(
    (o) => o.dateKey === DEMO_TODAY_KEY && o.status === ORDER_STATUS.DELIVERED
  );
  const todayCount = todayDelivered.length;
  const totalDelivered = state.orders.filter(
    (o) => o.status === ORDER_STATUS.DELIVERED
  ).length;

  // 1. First delivery of the day
  const firstId = `first_delivery_${DEMO_TODAY_KEY}`;
  if (todayCount === 1 && !shown.has(firstId)) {
    achievements.push({
      id: firstId,
      title: 'First Delivery of the Day',
      description: 'Great start to your shift!',
      badge: 'Milestone',
    });
  }

  // 2. Daily milestone multiples (5, 10, 15, 20, 25, 28)
  const dailyMilestones = [5, 10, 15, 20, 25, 28];
  if (dailyMilestones.includes(todayCount)) {
    const msId = `daily_${todayCount}_${DEMO_TODAY_KEY}`;
    if (!shown.has(msId)) {
      achievements.push({
        id: msId,
        title: `${todayCount} Deliveries Today`,
        description:
          todayCount === 20
            ? 'Daily GBO order target reached! Check Offers for remaining conditions.'
            : `You have completed ${todayCount} deliveries today.`,
        badge: todayCount === 20 ? 'Target Met' : 'Streak',
      });
    }
  }

  // 3. Weekly target achieved via Weekend Streak offer
  const weeklyDef = state.incentives.find((i) => i.id === 'offer_weekly_streak');
  if (weeklyDef) {
    const weeklyEval = evaluateOffer(weeklyDef, state);
    const weeklyId = `weekly_target_${weeklyDef.id}`;
    if (weeklyEval.remaining === 0 && weeklyEval.eligible && !shown.has(weeklyId)) {
      achievements.push({
        id: weeklyId,
        title: 'Weekly Target Achieved',
        description: `Completed ${weeklyEval.deliveryTarget} weekend deliveries!`,
        badge: 'Bonus',
      });
    }
  }

  // 4. Personal total milestone (e.g., 15+ tracked orders in demo)
  const personalId = `personal_15_demo`;
  if (totalDelivered >= 15 && !shown.has(personalId)) {
    achievements.push({
      id: personalId,
      title: 'Personal Milestone Reached',
      description: `${totalDelivered} completed deliveries logged in this demo session.`,
      badge: 'Gold Pace',
    });
  }

  return achievements;
}
