import React, { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Plus,
  Minus,
  Crosshair,
  Play,
  Pause,
  RotateCcw,
  CornerUpRight,
  CornerUpLeft,
  AlertTriangle,
  Loader2,
  Navigation2,
} from 'lucide-react';
import {
  LOCATION_MODE,
  haversineDistanceMeters,
  interpolateAlongRoute,
  lerpCoords,
  watchRiderLocation,
} from '../../adapters/location/locationService.js';
import { calculateRoute } from '../../adapters/routing/routingService.js';
import { formatDistanceKm } from '../../utils/formatters.js';
import './MapView.css';

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function makeRiderIcon(isDropoff) {
  return L.divIcon({
    className: '',
    html: `<div class="zp-marker-rider${isDropoff ? ' zp-marker-rider--dropoff' : ''}" aria-label="Rider location"><div class="zp-marker-rider-dot"></div></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function makeDestinationIcon(label, isDropoff) {
  const safeLabel = escapeHtml(label);
  const labelHtml = safeLabel
    ? `<div class="zp-marker-dest-label">${safeLabel}</div>`
    : '';
  return L.divIcon({
    className: '',
    html: `<div class="zp-marker-dest">${labelHtml}<div class="zp-marker-dest-pin${isDropoff ? ' zp-marker-dest-pin--dropoff' : ''}"></div></div>`,
    iconSize: [140, 56],
    iconAnchor: [70, 46],
  });
}

export default function MapView({
  stage = 'pickup', // 'pickup' | 'dropoff' | 'preview'
  routePoints = [],
  secondaryRoutePoints = [],
  destinationLabel = '',
  distanceMeters = 0,
  etaMinutes = 0,
  bannerTitle,
  preview = false,
  onProgressChange,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const polylineRef = useRef(null);
  const riderMarkerRef = useRef(null);
  const watcherRef = useRef(null);
  const animFrameRef = useRef(null);
  const currentPosRef = useRef(routePoints[0] || [22.5535, 88.3522]);
  const tileErrorCountRef = useRef(0);

  const [activeRoute, setActiveRoute] = useState(routePoints);
  const [routeDistanceMeters, setRouteDistanceMeters] = useState(distanceMeters);
  const [routeEtaMinutes, setRouteEtaMinutes] = useState(etaMinutes);
  const [routeHint, setRouteHint] = useState(bannerTitle || '');
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeFallbackNotice, setRouteFallbackNotice] = useState('');
  const [routeProvider, setRouteProvider] = useState('demo'); // 'osrm' | 'demo'

  const [simProgress, setSimProgress] = useState(0);
  const [simRunning, setSimRunning] = useState(false);
  const [locationMode, setLocationMode] = useState(LOCATION_MODE.SIMULATED);
  const [gpsRequesting, setGpsRequesting] = useState(false);
  const [gpsNotice, setGpsNotice] = useState('');
  const [liveRemainingMeters, setLiveRemainingMeters] = useState(null);
  const [tileWarning, setTileWarning] = useState(false);

  const isDropoff = stage === 'dropoff';
  const strokeColor = isDropoff ? '#168B52' : '#E23744';

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const animateMarkerTo = useCallback(
    (targetLatLng) => {
      if (!riderMarkerRef.current) return;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

      const start = currentPosRef.current || targetLatLng;
      if (prefersReducedMotion) {
        currentPosRef.current = targetLatLng;
        riderMarkerRef.current.setLatLng(targetLatLng);
        return;
      }

      const durationMs = 450;
      const startTime = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const next = lerpCoords(start, targetLatLng, eased);
        currentPosRef.current = next;
        riderMarkerRef.current?.setLatLng(next);
        if (t < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
        }
      };
      animFrameRef.current = requestAnimationFrame(step);
    },
    [prefersReducedMotion]
  );

  // Clean up any active watchPosition and RAF animations
  const stopLiveGps = useCallback(() => {
    if (watcherRef.current) {
      watcherRef.current.stop();
      watcherRef.current = null;
    }
  }, []);

  // Fetch road route via OSRM adapter with automatic demo fallback
  useEffect(() => {
    if (preview || routePoints.length < 2) {
      setActiveRoute(routePoints);
      return undefined;
    }

    let cancelled = false;
    const origin = routePoints[0];
    const destination = routePoints[routePoints.length - 1];

    setRouteLoading(true);
    setRouteFallbackNotice('');

    calculateRoute({
      origin,
      destination,
      fallbackPoints: routePoints,
      fallbackDistanceMeters: distanceMeters,
      fallbackEtaMinutes: etaMinutes,
      stage,
      destinationName: destinationLabel,
    }).then((res) => {
      if (cancelled) return;
      setRouteLoading(false);
      if (res.ok && res.route) {
        setActiveRoute(res.route.coordinates);
        setRouteDistanceMeters(res.route.distanceMeters);
        setRouteEtaMinutes(Math.max(1, Math.round(res.route.durationSeconds / 60)));
        if (!res.route.isSimulated) {
          setRouteProvider('osrm');
          setRouteHint(res.route.summaryHint || bannerTitle || '');
        } else {
          setRouteProvider('demo');
          setRouteHint(bannerTitle || res.route.summaryHint || '');
          if (res.route.fallbackUsed) {
            setRouteFallbackNotice(res.route.fallbackReason || 'Using demo route fallback.');
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [stage, preview, routePoints, distanceMeters, etaMinutes, destinationLabel, bannerTitle]);

  // Initialize Leaflet map once per stage/preview
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const initialPoints = routePoints.length ? routePoints : [[22.5535, 88.3522]];
    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: !preview,
      dragging: true,
    });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
    });

    tileLayer.on('tileerror', () => {
      tileErrorCountRef.current += 1;
      if (tileErrorCountRef.current >= 2) {
        setTileWarning(true);
      }
    });
    tileLayer.addTo(map);

    if (routePoints.length >= 2) {
      polylineRef.current = L.polyline(routePoints, {
        color: strokeColor,
        weight: preview ? 4 : 5,
        opacity: 0.92,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
    }

    if (secondaryRoutePoints.length >= 2) {
      L.polyline(secondaryRoutePoints, {
        color: '#168B52',
        weight: 4,
        opacity: 0.85,
        dashArray: preview ? '6, 6' : undefined,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
    }

    const startPoint = initialPoints[0];
    currentPosRef.current = startPoint;
    const riderMarker = L.marker(startPoint, {
      icon: makeRiderIcon(isDropoff),
      zIndexOffset: 200,
    }).addTo(map);
    riderMarkerRef.current = riderMarker;

    if (preview && secondaryRoutePoints.length >= 2) {
      const restaurantPt = initialPoints[initialPoints.length - 1];
      const customerPt = secondaryRoutePoints[secondaryRoutePoints.length - 1];
      L.circleMarker(restaurantPt, {
        radius: 6,
        fillColor: '#E23744',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 1,
      }).addTo(map);
      L.circleMarker(customerPt, {
        radius: 6,
        fillColor: '#168B52',
        color: '#FFFFFF',
        weight: 2,
        fillOpacity: 1,
      }).addTo(map);
    } else if (initialPoints.length >= 2) {
      const destPoint = initialPoints[initialPoints.length - 1];
      L.marker(destPoint, {
        icon: makeDestinationIcon(destinationLabel, isDropoff),
      }).addTo(map);
    }

    const allCoords = [...initialPoints, ...secondaryRoutePoints];
    if (allCoords.length >= 2) {
      const bounds = L.latLngBounds(allCoords);
      map.fitBounds(bounds, {
        paddingTopLeft: preview ? [24, 24] : [36, 94],
        paddingBottomRight: preview ? [24, 28] : [56, 52],
      });
    } else {
      map.setView(startPoint, 15);
    }

    mapRef.current = map;

    return () => {
      stopLiveGps();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      map.remove();
      mapRef.current = null;
      polylineRef.current = null;
      riderMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, preview]);

  // Update polyline when OSRM returns real road geometry
  useEffect(() => {
    if (!mapRef.current || !polylineRef.current || activeRoute.length < 2) return;
    polylineRef.current.setLatLngs(activeRoute);
    if (!preview) {
      const allCoords = [...activeRoute, ...secondaryRoutePoints];
      mapRef.current.fitBounds(L.latLngBounds(allCoords), {
        paddingTopLeft: [36, 94],
        paddingBottomRight: [56, 52],
      });
    }
  }, [activeRoute, preview, secondaryRoutePoints]);

  // Stop simulation and foreground GPS watch when tab goes to background
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        setSimRunning(false);
        stopLiveGps();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [stopLiveGps]);

  // Deterministic simulated movement along the active route polyline
  useEffect(() => {
    if (!simRunning || preview || activeRoute.length < 2) return undefined;

    const timer = window.setInterval(() => {
      setSimProgress((prev) => {
        const next = Math.min(1, prev + 0.04);
        if (next >= 1) {
          setSimRunning(false);
        }
        return next;
      });
    }, 350);

    return () => window.clearInterval(timer);
  }, [simRunning, preview, activeRoute.length]);

  // Sync rider marker smoothly with simulated progress
  useEffect(() => {
    if (!riderMarkerRef.current || locationMode === LOCATION_MODE.LIVE || activeRoute.length < 2) {
      return;
    }
    const pos = interpolateAlongRoute(activeRoute, simProgress);
    animateMarkerTo(pos);
    onProgressChange?.(simProgress);
  }, [simProgress, activeRoute, locationMode, animateMarkerTo, onProgressChange]);

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    const coords =
      locationMode === LOCATION_MODE.LIVE && currentPosRef.current
        ? [currentPosRef.current, activeRoute[activeRoute.length - 1]].filter(Boolean)
        : [...activeRoute, ...secondaryRoutePoints];
    if (coords.length >= 2) {
      map.fitBounds(L.latLngBounds(coords), {
        paddingTopLeft: [36, 94],
        paddingBottomRight: [56, 52],
      });
    }
  };

  const handleToggleLiveGps = () => {
    if (locationMode === LOCATION_MODE.LIVE) {
      stopLiveGps();
      setLocationMode(LOCATION_MODE.SIMULATED);
      setLiveRemainingMeters(null);
      setGpsNotice('Live GPS paused. Showing simulated Kolkata route.');
      return;
    }

    stopLiveGps();
    setSimRunning(false);
    setGpsRequesting(true);
    setGpsNotice('');

    const destCoord = activeRoute[activeRoute.length - 1];
    watcherRef.current = watchRiderLocation({
      onUpdate: (update) => {
        setGpsRequesting(false);
        setLocationMode(LOCATION_MODE.LIVE);
        const liveCoords = [update.coords.lat, update.coords.lng];
        animateMarkerTo(liveCoords);
        mapRef.current?.panTo(liveCoords, { animate: !prefersReducedMotion });
        if (destCoord) {
          setLiveRemainingMeters(haversineDistanceMeters(liveCoords, destCoord));
        }
        setGpsNotice('Foreground live GPS tracking active.');
      },
      onError: (err) => {
        stopLiveGps();
        setGpsRequesting(false);
        setLocationMode(LOCATION_MODE.UNAVAILABLE);
        setLiveRemainingMeters(null);
        setGpsNotice(err.message);
      },
    });
  };

  const remainingDistance =
    locationMode === LOCATION_MODE.LIVE && liveRemainingMeters !== null
      ? liveRemainingMeters
      : Math.max(0, Math.round(routeDistanceMeters * (1 - simProgress)));

  const remainingEta =
    locationMode === LOCATION_MODE.LIVE && liveRemainingMeters !== null
      ? Math.max(1, Math.round(liveRemainingMeters / 333)) // ~20 km/h urban avg est.
      : Math.max(0, Math.round(routeEtaMinutes * (1 - simProgress)));

  const statusDotColor =
    locationMode === LOCATION_MODE.LIVE
      ? 'var(--color-success)'
      : locationMode === LOCATION_MODE.UNAVAILABLE
        ? 'var(--color-error)'
        : 'var(--color-warning)';

  const statusLabel = gpsRequesting
    ? 'Starting GPS…'
    : locationMode === LOCATION_MODE.LIVE
      ? 'Live GPS'
      : locationMode === LOCATION_MODE.UNAVAILABLE
        ? 'Location unavailable'
        : 'Simulated GPS';

  return (
    <div className={`map-stage${preview ? ' map-stage--preview' : ''}`}>
      <div
        ref={containerRef}
        className="map-stage__canvas"
        aria-label={preview ? 'Interactive route preview map' : 'Interactive delivery navigation map'}
      />

      {preview && (
        <div className="map-preview-total">Total: {formatDistanceKm(distanceMeters)}</div>
      )}

      {!preview && (bannerTitle || routeHint) && (
        <div className="map-banner" role="status">
          <div
            className={`map-banner__icon${isDropoff ? ' map-banner__icon--dropoff' : ' map-banner__icon--pickup'}`}
          >
            {routeLoading ? (
              <Loader2 size={20} className="zp-spin" aria-hidden="true" />
            ) : isDropoff ? (
              <CornerUpLeft size={22} aria-hidden="true" />
            ) : (
              <CornerUpRight size={22} aria-hidden="true" />
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="map-banner__title">{routeHint || bannerTitle}</div>
            <div className="map-banner__sub">
              {routeLoading
                ? 'Calculating road route…'
                : simProgress >= 1 && locationMode !== LOCATION_MODE.LIVE
                  ? 'Arrived at demo destination'
                  : `${formatDistanceKm(remainingDistance)} remaining · ~${remainingEta} min${routeProvider === 'osrm' ? ' (Road)' : ' (Demo)'}`}
            </div>
          </div>
        </div>
      )}

      {tileWarning && !preview && (
        <div className="map-tile-fallback" role="alert">
          <AlertTriangle size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>Map tiles unavailable. Follow the destination address below.</span>
        </div>
      )}

      {!preview && (gpsNotice || routeFallbackNotice) && (
        <div
          className="map-tile-fallback"
          style={{
            top: tileWarning ? 132 : 84,
            background:
              locationMode === LOCATION_MODE.LIVE
                ? 'var(--color-success-soft)'
                : locationMode === LOCATION_MODE.UNAVAILABLE
                  ? 'var(--color-error-soft)'
                  : 'var(--color-warning-soft)',
            color:
              locationMode === LOCATION_MODE.LIVE
                ? 'var(--color-on-success-soft)'
                : locationMode === LOCATION_MODE.UNAVAILABLE
                  ? 'var(--color-on-error-soft)'
                  : 'var(--color-on-warning-soft)',
            borderColor:
              locationMode === LOCATION_MODE.LIVE
                ? '#BDE7CE'
                : locationMode === LOCATION_MODE.UNAVAILABLE
                  ? '#F5C2BE'
                  : '#F3D58D',
          }}
          role="status"
        >
          <span>{gpsNotice || routeFallbackNotice}</span>
        </div>
      )}

      {!preview && (
        <>
          <div className="map-sim-bar" role="group" aria-label="Demo route simulation controls">
            <button
              type="button"
              className="map-sim-btn"
              onClick={() => {
                if (locationMode === LOCATION_MODE.LIVE) {
                  stopLiveGps();
                  setLocationMode(LOCATION_MODE.SIMULATED);
                  setLiveRemainingMeters(null);
                  setGpsNotice('');
                } else if (locationMode === LOCATION_MODE.UNAVAILABLE) {
                  setLocationMode(LOCATION_MODE.SIMULATED);
                }
                if (simProgress >= 1) setSimProgress(0);
                setSimRunning((r) => !r);
              }}
              aria-label={simRunning ? 'Pause route simulation' : 'Start route simulation'}
            >
              {simRunning ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{simRunning ? 'Pause' : simProgress >= 1 ? 'Replay' : 'Simulate'}</span>
            </button>
            {simProgress > 0 && (
              <button
                type="button"
                className="map-sim-btn"
                onClick={() => {
                  setSimRunning(false);
                  setSimProgress(0);
                }}
                aria-label="Reset route simulation"
              >
                <RotateCcw size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            className="map-demo-pill"
            onClick={handleToggleLiveGps}
            aria-label={locationMode === LOCATION_MODE.LIVE ? 'Stop live GPS tracking' : 'Start live foreground GPS tracking'}
            title="Tap to toggle continuous foreground GPS"
          >
            <span
              className="badge__dot"
              style={{ background: statusDotColor }}
              aria-hidden="true"
            />
            <Navigation2 size={11} aria-hidden="true" />
            <span>{statusLabel}</span>
          </button>

          <div className="map-controls">
            <button
              type="button"
              className="map-ctrl-btn"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in map"
            >
              <Plus size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="map-ctrl-btn"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out map"
            >
              <Minus size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="map-ctrl-btn map-ctrl-btn--primary"
              onClick={handleRecenter}
              aria-label="Recenter map on route"
            >
              <Crosshair size={19} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
