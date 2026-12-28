# Drift Client

React 19 and TypeScript frontend for the Drift journal application.

## Tech

- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack React Query
- Axios
- React Leaflet / Leaflet / Leaflet Heat
- Recharts
- React Hot Toast
- Vitest / React Testing Library

## Routes with Source

Public:
- `/` — Login
- `/register` — Register

Protected:
- `/dashboard`
- `/entries`
- `/entries/new`
- `/entryDetail/:id`
- `/map`
- `/correlations`
- `/profile`
- `/insights`

## Current Source Areas

- Login, registration, logout navigation, and protected-route wrapper
- Axios access-token attachment and 401 refresh/retry flow
- Entry creation with GPS, mood, location type, and tags
- Entry detail update/edit and delete flows
- Entries list, tag chips, and tag filter
- Dashboard, streak query, On This Day cards, activity feed, recent entries, and map preview
- Map mood/date/tag filters, mood-colored pins, legend, heatmap, reset, and empty states
- Correlations/Recharts page
- Profile update form
- Insights page backed by existing insight API source
- Lazy loading for Map, Correlations, and Insights

These entries describe source that exists in the project. They are not a claim that every database/API/browser edge case has been runtime-tested.

## Structure

```text
src/
├── api/
├── assets/
├── components/
├── constants/
├── context/
├── layouts/
├── lib/
├── pages/
├── services/
├── test/
├── url/
└── utils/
```

## Local Development

Create `.env`:

```bash
VITE_BACKEND_URL=http://localhost:6969
```

Install and run:

```bash
npm install
npm run dev
```

## Build and Test

```bash
npm run build
npm run test
npm run lint
npm run preview
```

Current verification:
- `npm run build` passes.
- `npm run test` passes the focused smoke suite.
- The full frontend test matrix described by the project plan is not represented as complete here.

## API Client

The shared Axios instance:
- attaches the access token
- includes credentials
- contains 401 refresh/retry handling
- provides centralized timeout/network/HTTP toast handling
- emits an auth-failure event used by the Auth Context

Login/register/refresh requests are intended to bypass normal refresh-trigger behavior.

## Runtime Verification Still Required

The project does not claim completed browser/device, database-backed API, Lighthouse, or accessibility verification unless those checks are actually run.
