import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  LOCATION_MODE,
  haversineDistanceMeters,
  watchRiderLocation,
} from '../location/locationService.js';
import { calculateRoute } from '../routing/routingService.js';
import { getPayoutSchedulePreview, recordCodCollectionDemo } from '../payments/paymentAdapter.js';
import { detectDeliveryAchievements } from '../../domain/achievements/achievementEngine.js';
import { migrateDemoState } from '../../repositories/demoStorageRepository.js';
import { createSeedState } from '../../data/seed/seedData.js';
import { acceptOfferTransition, completeDeliveryTransition } from '../../domain/orders/orderStateMachine.js';
import { ORDER_STATUS } from '../../domain/shared/constants.js';
import AnimatedRupeeCounter from '../../components/common/AnimatedRupeeCounter.jsx';

describe('Continuous GPS tracking (watchRiderLocation)', () => {
  const originalGeo = globalThis.navigator?.geolocation;

  afterEach(() => {
    Object.defineProperty(globalThis.navigator, 'geolocation', {
      value: originalGeo,
      configurable: true,
    });
  });

  it('streams position updates when permission is granted and clears watcher on stop()', () => {
    const clearWatch = vi.fn();
    let capturedSuccess;
    const watchPosition = vi.fn((onSuccess) => {
      capturedSuccess = onSuccess;
      return 42;
    });

    Object.defineProperty(globalThis.navigator, 'geolocation', {
      value: { watchPosition, clearWatch },
      configurable: true,
    });

    const onUpdate = vi.fn();
    const watcher = watchRiderLocation({ onUpdate });
    expect(watcher.supported).toBe(true);
    expect(watchPosition).toHaveBeenCalledTimes(1);

    capturedSuccess({
      coords: { latitude: 22.551, longitude: 88.359, accuracy: 12, heading: 90, speed: 5 },
      timestamp: 1000,
    });

    expect(onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: LOCATION_MODE.LIVE,
        isSimulated: false,
        coords: expect.objectContaining({ lat: 22.551, lng: 88.359 }),
      })
    );

    watcher.stop();
    watcher.stop(); // idempotent cleanup
    expect(clearWatch).toHaveBeenCalledTimes(1);
    expect(clearWatch).toHaveBeenCalledWith(42);
  });

  it('handles denied permission and unavailable GPS cleanly', () => {
    let capturedError;
    Object.defineProperty(globalThis.navigator, 'geolocation', {
      value: {
        watchPosition: vi.fn((_ok, onErr) => {
          capturedError = onErr;
          return 7;
        }),
        clearWatch: vi.fn(),
      },
      configurable: true,
    });

    const onError = vi.fn();
    watchRiderLocation({ onError });
    capturedError({ code: 1 }); // PERMISSION_DENIED

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: LOCATION_MODE.UNAVAILABLE,
        status: 'denied',
      })
    );
  });

  it('reports unsupported when geolocation API is missing', () => {
    Object.defineProperty(globalThis.navigator, 'geolocation', {
      value: undefined,
      configurable: true,
    });
    const onError = vi.fn();
    const watcher = watchRiderLocation({ onError });
    expect(watcher.supported).toBe(false);
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ mode: LOCATION_MODE.UNAVAILABLE, status: 'unsupported' })
    );
  });

  it('computes accurate haversine distances in meters', () => {
    const dist = haversineDistanceMeters([22.5535, 88.3522], [22.5495, 88.3632]);
    expect(dist).toBeGreaterThan(1000);
    expect(dist).toBeLessThan(1500);
  });
});

describe('OSRM routing adapter with fallback', () => {
  const fallbackPoints = [
    [22.5535, 88.3522],
    [22.5495, 88.3632],
  ];

  it('parses OSRM GeoJSON route geometry into Leaflet [lat, lng] coordinates', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        routes: [
          {
            distance: 1320.4,
            duration: 310,
            geometry: {
              coordinates: [
                [88.3522, 22.5535],
                [88.358, 22.551],
                [88.3632, 22.5495],
              ],
            },
            legs: [
              {
                steps: [
                  { name: 'Park St', maneuver: { type: 'depart' } },
                  { name: 'AJC Bose Rd', maneuver: { type: 'turn', modifier: 'right' } },
                ],
              },
            ],
          },
        ],
      }),
    });

    const res = await calculateRoute({
      origin: fallbackPoints[0],
      destination: fallbackPoints[1],
      fallbackPoints,
      fallbackDistanceMeters: 1200,
      fallbackEtaMinutes: 5,
      destinationName: 'Arsalan Restaurant',
      fetchFn: mockFetch,
    });

    expect(res.ok).toBe(true);
    expect(res.route.isSimulated).toBe(false);
    expect(res.route.fallbackUsed).toBe(false);
    expect(res.route.distanceMeters).toBe(1320);
    expect(res.route.coordinates[0]).toEqual([22.5535, 88.3522]);
    expect(res.route.summaryHint).toBe('Turn right onto AJC Bose Rd');
  });

  it('falls back to demo route on invalid destinations or network failure', async () => {
    const badCoords = await calculateRoute({
      origin: [999, 999],
      destination: fallbackPoints[1],
      fallbackPoints,
      fallbackDistanceMeters: 1200,
      fallbackEtaMinutes: 5,
      fetchFn: vi.fn(),
    });
    expect(badCoords.ok).toBe(true);
    expect(badCoords.route.fallbackUsed).toBe(true);
    expect(badCoords.route.isSimulated).toBe(true);

    const netFail = await calculateRoute({
      origin: fallbackPoints[0],
      destination: fallbackPoints[1],
      fallbackPoints,
      fallbackDistanceMeters: 1200,
      fallbackEtaMinutes: 5,
      fetchFn: vi.fn().mockRejectedValue(new Error('offline')),
    });
    expect(netFail.ok).toBe(true);
    expect(netFail.route.fallbackUsed).toBe(true);
  });
});

describe('Achievements, money counter, payments & persistence migration', () => {
  it('detects daily milestone achievements once and deduplicates repeats', () => {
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

    const firstPass = detectDeliveryAchievements(completed.state, 'order_demo_8492');
    expect(firstPass.some((a) => a.title === '15 Deliveries Today')).toBe(true);

    const afterShown = {
      ...completed.state,
      unlockedAchievementIds: firstPass.map((a) => a.id),
    };
    const secondPass = detectDeliveryAchievements(afterShown, 'order_demo_8492');
    expect(secondPass.length).toBe(0);
  });

  it('renders AnimatedRupeeCounter immediately at final amount when reduced motion is preferred', () => {
    const origMatch = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    render(<AnimatedRupeeCounter targetPaise={9500} prefix="+" />);
    expect(screen.getByText('+₹95')).toBeInTheDocument();
    window.matchMedia = origMatch;
  });

  it('deduplicates ledger entries safely during persistence migration', () => {
    const seed = createSeedState();
    const dupLedger = [seed.ledger[0], seed.ledger[0], ...seed.ledger.slice(1)];
    const migrated = migrateDemoState({ ...seed, schemaVersion: 0, ledger: dupLedger });
    expect(migrated.schemaVersion).toBe(1);
    expect(migrated.ledger.length).toBe(seed.ledger.length);
  });

  it('validates COD demo collection via payment adapter without treating it as income', async () => {
    const bad = await recordCodCollectionDemo({ orderId: 'o1', displayId: 'ZMT-1', amountPaise: 0 });
    expect(bad.ok).toBe(false);

    const ok = await recordCodCollectionDemo({ orderId: 'o1', displayId: 'ZMT-1', amountPaise: 48500 });
    expect(ok.ok).toBe(true);
    expect(ok.collection.type).toBe('COD_COLLECTION_DEMO');
    expect(ok.collection.isSimulated).toBe(true);

    const preview = getPayoutSchedulePreview(248000);
    expect(preview.realTransferEnabled).toBe(false);
    expect(preview.availableBalancePaise).toBe(248000);
  });
});
