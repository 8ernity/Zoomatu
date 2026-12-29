/**
 * Browser Geolocation adapter — opt-in, foreground only, zero persistence or logging.
 * Supports continuous watchPosition() tracking with proper cleanup and
 * three explicit location modes: LIVE, SIMULATED, UNAVAILABLE.
 */

export const LOCATION_MODE = Object.freeze({
  LIVE: 'live',
  SIMULATED: 'simulated',
  UNAVAILABLE: 'unavailable',
});

function mapGeoError(err) {
  let status = 'unavailable';
  let message = 'Location unavailable. Using clearly labelled Kolkata demo location.';
  if (err && err.code === 1) {
    status = 'denied';
    message = 'Location permission denied. Using clearly labelled Kolkata demo location.';
  } else if (err && err.code === 2) {
    status = 'unavailable';
    message = 'GPS signal unavailable. Using clearly labelled Kolkata demo location.';
  } else if (err && err.code === 3) {
    status = 'timeout';
    message = 'Location request timed out. Using Kolkata demo location.';
  }
  return { status, message };
}

export function requestCurrentLocation({ timeoutMs = 8000 } = {}) {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({
        ok: false,
        mode: LOCATION_MODE.UNAVAILABLE,
        status: 'unsupported',
        message: 'Location services are not supported in this browser. Using demo location.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          ok: true,
          mode: LOCATION_MODE.LIVE,
          status: 'granted',
          coords: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracyMeters: position.coords.accuracy ?? null,
            heading: position.coords.heading ?? null,
            speed: position.coords.speed ?? null,
          },
          isSimulated: false,
        });
      },
      (err) => {
        const mapped = mapGeoError(err);
        resolve({
          ok: false,
          mode: LOCATION_MODE.UNAVAILABLE,
          ...mapped,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: timeoutMs,
        maximumAge: 10000,
      }
    );
  });
}

/**
 * Continuous foreground GPS watcher using navigator.geolocation.watchPosition().
 * Automatically respects browser permissions and exposes a clean stop() disposer.
 */
export function watchRiderLocation({
  onUpdate,
  onError,
  enableHighAccuracy = true,
  timeoutMs = 12000,
  maximumAge = 5000,
} = {}) {
  if (typeof navigator === 'undefined' || !navigator.geolocation || typeof navigator.geolocation.watchPosition !== 'function') {
    onError?.({
      mode: LOCATION_MODE.UNAVAILABLE,
      status: 'unsupported',
      message: 'Continuous GPS tracking is not supported in this browser. Using demo location.',
    });
    return { supported: false, stop: () => {} };
  }

  let stopped = false;
  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      if (stopped) return;
      onUpdate?.({
        mode: LOCATION_MODE.LIVE,
        coords: {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracyMeters: position.coords.accuracy ?? null,
          heading: position.coords.heading ?? null,
          speed: position.coords.speed ?? null,
        },
        timestamp: position.timestamp || Date.now(),
        isSimulated: false,
      });
    },
    (err) => {
      if (stopped) return;
      const mapped = mapGeoError(err);
      onError?.({
        mode: LOCATION_MODE.UNAVAILABLE,
        ...mapped,
      });
    },
    {
      enableHighAccuracy,
      timeout: timeoutMs,
      maximumAge,
    }
  );

  const stop = () => {
    if (stopped) return;
    stopped = true;
    try {
      navigator.geolocation.clearWatch(watchId);
    } catch {
      // ignore cleanup failures in restricted contexts
    }
  };

  return { supported: true, watchId, stop };
}

/**
 * Haversine distance in meters between two [lat, lng] coordinates.
 */
export function haversineDistanceMeters(from, to) {
  if (!Array.isArray(from) || !Array.isArray(to) || from.length < 2 || to.length < 2) {
    return 0;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(to[0] - from[0]);
  const dLng = toRad(to[1] - from[1]);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from[0])) * Math.cos(toRad(to[0])) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Linear interpolation between two [lat, lng] points for smooth marker movement.
 */
export function lerpCoords(from, to, t) {
  const clamped = Math.max(0, Math.min(1, t));
  return [from[0] + (to[0] - from[0]) * clamped, from[1] + (to[1] - from[1]) * clamped];
}

/**
 * Deterministic route interpolation for simulated GPS movement along polyline points.
 */
export function interpolateAlongRoute(routePoints, progress) {
  if (!Array.isArray(routePoints) || routePoints.length === 0) {
    return [22.5535, 88.3522];
  }
  if (routePoints.length === 1 || progress <= 0) return routePoints[0];
  if (progress >= 1) return routePoints[routePoints.length - 1];

  const segmentLengths = [];
  let totalLength = 0;
  for (let i = 0; i < routePoints.length - 1; i++) {
    const [lat1, lng1] = routePoints[i];
    const [lat2, lng2] = routePoints[i + 1];
    const d = Math.hypot(lat2 - lat1, lng2 - lng1);
    segmentLengths.push(d);
    totalLength += d;
  }

  if (totalLength === 0) return routePoints[0];

  const targetDist = progress * totalLength;
  let acc = 0;
  for (let i = 0; i < segmentLengths.length; i++) {
    const segLen = segmentLengths[i];
    if (acc + segLen >= targetDist || i === segmentLengths.length - 1) {
      const localT = segLen > 0 ? (targetDist - acc) / segLen : 0;
      return lerpCoords(routePoints[i], routePoints[i + 1], localT);
    }
    acc += segLen;
  }

  return routePoints[routePoints.length - 1];
}
