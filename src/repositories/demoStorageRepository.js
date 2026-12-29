/**
 * Demo storage repository — abstracts persistence so a future HTTP API can replace it.
 * Supports schema validation, safe migrations, ledger ID deduplication,
 * and automatic recovery to seed defaults on corruption.
 */

import { DEMO_SCHEMA_VERSION, DEMO_STORAGE_KEY } from '../domain/shared/constants.js';
import { createSeedState } from '../data/seed/seedData.js';

export function isValidDemoState(parsed) {
  return Boolean(
    parsed &&
      typeof parsed === 'object' &&
      parsed.partner &&
      Array.isArray(parsed.offers) &&
      Array.isArray(parsed.orders) &&
      Array.isArray(parsed.ledger) &&
      Array.isArray(parsed.incentives) &&
      Array.isArray(parsed.notifications)
  );
}

/**
 * Safely migrates persisted state from earlier versions to current schema,
 * deduplicating ledger transaction IDs and adding missing optional arrays.
 */
export function migrateDemoState(parsed) {
  const seed = createSeedState();
  if (!isValidDemoState(parsed)) return seed;

  // Deduplicate ledger entries by stable id to prevent duplicate credits
  const seenLedgerIds = new Set();
  const dedupedLedger = [];
  for (const entry of parsed.ledger) {
    if (!entry || !entry.id || seenLedgerIds.has(entry.id)) continue;
    seenLedgerIds.add(entry.id);
    dedupedLedger.push(entry);
  }

  return {
    ...seed,
    ...parsed,
    schemaVersion: DEMO_SCHEMA_VERSION,
    ledger: dedupedLedger,
    completedOfferOrderIds: Array.isArray(parsed.completedOfferOrderIds)
      ? [...new Set(parsed.completedOfferOrderIds)]
      : [],
    unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
      ? [...new Set(parsed.unlockedAchievementIds)]
      : [],
    codCollections: Array.isArray(parsed.codCollections) ? parsed.codCollections : [],
    supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : seed.supportTickets,
    supportMessages: Array.isArray(parsed.supportMessages) ? parsed.supportMessages : seed.supportMessages,
  };
}

export function loadDemoState() {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    if (!isValidDemoState(parsed)) {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
      return createSeedState();
    }
    return migrateDemoState(parsed);
  } catch {
    return createSeedState();
  }
}

export function saveDemoState(state) {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetDemoState() {
  try {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    // ignore storage errors in restricted contexts
  }
  return createSeedState();
}
