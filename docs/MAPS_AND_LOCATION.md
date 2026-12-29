# Maps, GPS and Routing

## 1. Purpose

Maps are a core feature of the active delivery workflow. They are not decorative dashboard artwork. The app has two distinct navigation stages:
1. Rider → restaurant pickup.
2. Restaurant → customer drop-off.

The destination, address, route, remaining distance and ETA must change when pickup is confirmed.

## 2. Initial implementation

Recommended frontend stack:
- Leaflet for map rendering.
- React Leaflet if using React components.
- OpenStreetMap-compatible tile provider, with visible attribution.
- Browser Geolocation API for opt-in location.
- A routing adapter for route geometry, distance and estimated duration.

The selected tile and routing providers must be checked for terms, attribution, rate limits and production suitability before deployment. Public OSM tile infrastructure is not a free unlimited production map API. Public OSRM/demo routing endpoints are not a production SLA.

## 3. Location permission UX

- Do not prompt on initial page load.
- Explain the reason when the user opens navigation or taps “Use my location”.
- Request location only in foreground and only for the relevant feature.
- Handle `granted`, `denied`, `prompt`, unsupported and unavailable cases.
- If denied, show the seeded demo location and label it “Demo location”; do not pretend it is the rider's actual position.
- If location is approximate, avoid false precision.
- Stop watchPosition/listeners when navigation screen unmounts or the user leaves active navigation.
- Do not store location history by default.

## 4. Demo location simulation

A deterministic simulator may move a marker along a preloaded route for demonstration. It must:
- Be explicitly labelled “Simulated route/location”.
- Run only while the active map screen is visible and simulation is enabled.
- Stop on unmount, route completion, pause or tab hidden.
- Use a bounded interval and clean up timers.
- Never be confused with actual GPS or live dispatch.
- Support pause/reset for repeatable demos.

## 5. Map UI requirements

- Rider marker distinct from destination marker.
- Restaurant marker in pickup stage; customer marker in drop-off stage.
- Route polyline with adequate contrast.
- Current maneuver hint only if route provider supplies it; otherwise use a generic route summary, not fabricated turn instructions.
- Distance and ETA clearly labelled as estimates.
- Recenter button works.
- Map zoom/pan works.
- Bottom sheet displays full destination address and landmark.
- Map attribution remains visible and not covered by sheet/controls.
- Provide textual address fallback when tiles fail.

## 6. Routing adapter contract

Input: origin coordinate, destination coordinate, travel mode (initially driving/two-wheeler approximation only if provider supports it), locale.  
Output: geometry/polyline, distance in meters, duration in seconds, optional steps/instructions, provider metadata, fetchedAt, isDemo.  
Failure: typed error with reason; UI falls back to address and straight-line/demo route only when explicitly labelled.

Do not label a generic car route as motorcycle-specific unless the provider supports that mode. Avoid claiming live traffic if it is not supplied.

## 7. Coordinate and address quality

The demo dataset must use coordinates that correspond to the displayed demo addresses and route sequence. Verify them against a map before finalizing. Do not use invented coordinate pairs or a straight line while presenting it as a navigable road route.

## 8. Safety and privacy

- Do not track in background.
- Do not upload precise coordinates to analytics.
- Do not expose customer coordinates after order completion.
- Do not log raw geolocation.
- Do not claim emergency dispatch or rider safety monitoring exists.
- Explain browser permission and provide a manual/demo fallback.
