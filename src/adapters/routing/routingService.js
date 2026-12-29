/**
 * Routing adapter — calculates real road-network routes via OSRM public demo endpoint
 * with automatic fallback to deterministic seeded demo routes when offline or rate-limited.
 *
 * No API keys are stored in frontend source code.
 * Note: Public OSRM demo server is for development/demo use only and does NOT provide live traffic.
 */

const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';

function isValidLatLng(point) {
  return (
    Array.isArray(point) &&
    point.length >= 2 &&
    Number.isFinite(point[0]) &&
    Number.isFinite(point[1]) &&
    Math.abs(point[0]) <= 90 &&
    Math.abs(point[1]) <= 180
  );
}

function formatManeuverHint(step, destinationName) {
  if (!step || !step.maneuver) {
    return `Follow route to ${destinationName || 'destination'}`;
  }
  const modifier = step.maneuver.modifier ? ` ${step.maneuver.modifier}` : '';
  const name = step.name ? ` onto ${step.name}` : '';
  if (step.maneuver.type === 'turn') {
    return `Turn${modifier}${name}`;
  }
  if (step.maneuver.type === 'depart') {
    return step.name ? `Head along ${step.name}` : `Head toward ${destinationName || 'destination'}`;
  }
  return `Continue${name || ` to ${destinationName || 'destination'}`}`;
}

export function getDemoRoute({
  routePoints,
  distanceMeters = 0,
  etaMinutes = 0,
  stage = 'pickup',
  destinationName = 'destination',
}) {
  if (!Array.isArray(routePoints) || routePoints.length < 2) {
    return {
      ok: false,
      error: {
        code: 'ROUTE_UNAVAILABLE',
        message: 'Route preview unavailable. Use the destination address below to navigate.',
      },
    };
  }

  return {
    ok: true,
    route: {
      coordinates: routePoints,
      distanceMeters,
      durationSeconds: etaMinutes * 60,
      summaryHint:
        stage === 'pickup'
          ? `Follow demo route to ${destinationName}`
          : `Follow demo route to ${destinationName}`,
      provider: 'Zoomatu Demo Route (Kolkata)',
      fetchedAt: new Date().toISOString(),
      isSimulated: true,
      fallbackUsed: false,
    },
  };
}

/**
 * Fetches a real road-network route from OSRM. Falls back cleanly to seeded demo geometry
 * if coordinates are invalid, the browser is offline, or the routing service fails/times out.
 */
export async function calculateRoute({
  origin,
  destination,
  fallbackPoints = [],
  fallbackDistanceMeters = 0,
  fallbackEtaMinutes = 0,
  stage = 'pickup',
  destinationName = 'destination',
  fetchFn = typeof fetch === 'function' ? fetch : null,
  timeoutMs = 5000,
} = {}) {
  const buildFallback = (reasonCode, reasonMessage) => {
    const fb = getDemoRoute({
      routePoints: fallbackPoints,
      distanceMeters: fallbackDistanceMeters,
      etaMinutes: fallbackEtaMinutes,
      stage,
      destinationName,
    });
    if (!fb.ok) {
      return {
        ok: false,
        error: { code: reasonCode, message: reasonMessage },
      };
    }
    return {
      ok: true,
      route: {
        ...fb.route,
        fallbackUsed: true,
        fallbackReason: reasonMessage,
      },
    };
  };

  if (!isValidLatLng(origin) || !isValidLatLng(destination)) {
    return buildFallback('INVALID_COORDINATES', 'Invalid route coordinates. Showing demo route.');
  }

  if (!fetchFn) {
    return buildFallback('NETWORK_UNAVAILABLE', 'Routing service unavailable. Showing demo route.');
  }

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const url = `${OSRM_BASE_URL}/${origin[1]},${origin[0]};${destination[1]},${destination[0]}?overview=full&geometries=geojson&steps=true`;
    const response = await fetchFn(url, controller ? { signal: controller.signal } : undefined);

    if (!response || !response.ok) {
      return buildFallback('ROUTING_HTTP_ERROR', 'Road routing temporarily unavailable. Showing demo route.');
    }

    const data = await response.json();
    const firstRoute = data?.routes?.[0];
    const rawCoords = firstRoute?.geometry?.coordinates;

    if (!firstRoute || !Array.isArray(rawCoords) || rawCoords.length < 2) {
      return buildFallback('ROUTE_NOT_FOUND', 'Could not compute road route. Showing demo route.');
    }

    // GeoJSON returns [lng, lat]; Leaflet expects [lat, lng]
    const leafletCoords = rawCoords.map(([lng, lat]) => [lat, lng]);
    const steps = firstRoute?.legs?.[0]?.steps || [];
    const primaryStep = steps.length > 1 ? steps[1] : steps[0];

    return {
      ok: true,
      route: {
        coordinates: leafletCoords,
        distanceMeters: Math.round(firstRoute.distance || fallbackDistanceMeters),
        durationSeconds: Math.round(firstRoute.duration || fallbackEtaMinutes * 60),
        summaryHint: formatManeuverHint(primaryStep, destinationName),
        provider: 'OSRM Road Route (no live traffic)',
        fetchedAt: new Date().toISOString(),
        isSimulated: false,
        fallbackUsed: false,
      },
    };
  } catch (err) {
    const isAbort = err && err.name === 'AbortError';
    return buildFallback(
      isAbort ? 'ROUTING_TIMEOUT' : 'NETWORK_ERROR',
      isAbort
        ? 'Road routing timed out. Showing demo route.'
        : 'Offline or routing error. Showing demo route.'
    );
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}
