# Employee Insights Dashboard

A 4-screen React + TypeScript dashboard with custom virtualization, camera capture with signature overlay, SVG data visualization, and geospatial mapping.

## Tech Stack

- **React 19** + **TypeScript** — strict type-checking, no `any`
- **Vite 8** — fast HMR and build
- **Tailwind CSS v4** — zero UI libraries (no MUI, Bootstrap, etc.)
- **Leaflet** — geospatial mapping (explained below)
- **Zero utility libraries** for virtualization — all scroll math is custom

## Getting Started

```bash
npm install
npm run dev
```

**Login credentials:** `testuser` / `Test123`

## Features

### A. Secure Authentication (Login)
- Context API-based AuthProvider with persistent session via `localStorage`
- Protected routes redirect unauthenticated users to `/login`
- Page refresh preserves login state

### B. High-Performance Grid (List Page)
- Fetches data via POST to the provided API endpoint
- **Custom virtualization** — only renders visible rows + overscan buffer
- Search/filter with memoized computation

### C. Identity Verification (Details Page)
- Dynamic routing via `/details/:id`
- Native Camera API (`getUserMedia`) for photo capture
- HTML5 Canvas signature overlay with mouse/touch support
- **Photo + Signature merge** into a single Base64 image via canvas compositing

### D. Data Visualization (Analytics Page)
- Displays the merged "Audit Image" (Photo + Signature)
- **Custom SVG bar chart** for salary distribution per city (no Chart.js/D3)
- **Leaflet map** with city markers sized by employee count

---

## Intentional Bug

**Type:** Memory Leak via Stale Closure

**Location:** `src/components/CameraCapture.tsx`, lines 39–50

**What it is:**
The `useEffect` cleanup function captures the `stream` variable in a closure, but the dependency array is empty (`[]`). This means the cleanup always sees the *initial* value of `stream` (which is `null`), never the actual active `MediaStream`.

**Consequence:**
If a user opens the camera on the Details page and then navigates away (e.g., clicks "Back" or goes to another route) *without* manually stopping the camera, the `MediaStream` is never cleaned up. This causes:
1. A **memory leak** — the stream object stays in memory
2. The **camera LED stays on** — browser keeps the hardware camera active
3. On repeated navigation, multiple orphaned streams accumulate

**Why I chose this bug:**
- It's a classic React pitfall that demonstrates understanding of closures, the React lifecycle, and the `useEffect` dependency model
- It's subtle — the app appears to work correctly in the happy path (capture → stop → navigate)
- It only manifests on an edge case (navigate away with camera still active)
- It has real-world security/privacy implications (camera staying on)

**Fix:**
Change the dependency array from `[]` to `[stream]`:
```tsx
useEffect(() => {
  return () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
    }
  }
}, [stream])  // ← add stream to dependencies
```

---

## Virtualization Math

**Location:** `src/hooks/useVirtualScroll.ts`

The custom virtualization renders only the rows visible in the viewport plus a configurable buffer (overscan), instead of rendering all rows in the DOM.

### Core Calculations

```
totalHeight = totalItems × itemHeight
```
This creates a tall scrollable container that maintains correct scrollbar size/position.

```
startIndex = max(0, floor(scrollTop / itemHeight) - overscan)
endIndex = min(totalItems - 1, ceil((scrollTop + containerHeight) / itemHeight) + overscan)
```

- `scrollTop / itemHeight` gives us the first row whose top edge is at or above the scroll position
- `(scrollTop + containerHeight) / itemHeight` gives us the last row visible in the viewport
- `overscan` (default: 5) adds extra rows above and below to prevent blank flashes during fast scrolling

Each visible item is absolutely positioned:
```
item.offsetTop = index × itemHeight
```

### Scroll Throttling

Scroll events are throttled via `requestAnimationFrame` to ensure at most one state update per frame (~16ms at 60fps), preventing layout thrashing during rapid scrolling.

---

## Geospatial Mapping Strategy

Since the API only returns city *names* (not coordinates), a static lookup table maps known cities to their `[lat, lng]` coordinates. This avoids external geocoding API calls and keeps the app self-contained. The lookup table in `src/components/CityMap.tsx` covers all cities present in the dataset.

Circle marker radius scales with employee count: `radius = max(8, min(25, count × 3))`.
