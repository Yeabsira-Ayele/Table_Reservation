# The Olive Branch — 3D Reservations

Next.js (App Router) + React + TypeScript + Tailwind CSS + Three.js.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Structure

```
app/                     Next.js shell (layout, page, globals.css)
components/
  ReservationApp.tsx     state: date / time / guests / selection / reservations
  Header.tsx             logo + 3D View / Floor Plan toggle
  FilterPanel.tsx        date, time, guests, availability legend
  Viewport.tsx           canvas, compass, zoom/reset/fullscreen (owns the engine)
  TablePanel.tsx         selected-table card + Reserve button
  TablePreview.tsx       2D top-down sketch of the table
lib/
  types.ts, tables.ts    typed table data, colors, time slots
  availability.ts        demo availability (replace with your API)
  seats.ts               chair positions (shared by 3D + preview)
three/
  RestaurantEngine.ts    renderer, camera, controls, picking, render loop
  environment.ts         floor, glass walls, entrance, restroom, bar, lights
  furniture.ts           tables, chairs, place settings, number markers
  materials.ts, builders.ts, canvas.ts
```

React owns the UI state; the `RestaurantEngine` class owns everything in Three.js and
exposes a small API (`setMarkers`, `setView`, `zoom`, `reset`, `dispose`).

## Connecting a real backend

Replace `tableStatus()` in `lib/availability.ts` with data from your API and replace the
`reserve` handler in `components/ReservationApp.tsx` with a POST request.
