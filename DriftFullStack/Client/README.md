# Drift Client

The Drift client is a React 19 and TypeScript single-page application for writing location-aware journal entries and visualizing them on maps.

## Overview

Drift turns journaling into a spatial and emotional timeline. Every entry can be tied to a location, and the app is structured around the idea of turning personal reflections into something viewable, searchable, and analyzable over time.

Core capabilities:
- account registration and login
- JWT access-token storage and refresh
- geolocation-aware journal entry creation
- entry timeline, details, and deletion
- dashboard with recent entries and map preview
- mood-filtered maps with pin and heatmap modes

## Key Features Added

### 1. Authentication UI
- Login page with controlled form inputs
- Register page for creating a new user account
- Toast-based feedback for success and failure states
- JWT-aware API handling through a reusable Axios instance

### 2. Entry Creation and Geolocation
- New entry form for writing journal content
- Mood rating (1–5 scale)
- Browser geolocation capture via `navigator.geolocation`
- Automatic collection of latitude and longitude
- API submission through the `/entries` endpoint
- Redirect after successful entry save

### 3. Entry Listing and Detail Experience
- Entries page that fetches and displays saved journal records
- Loading, empty, and error states
- Structured card layout showing:
  - content
  - mood
  - weather
  - temperature
  - time of day
  - location context
- Route navigation to the full entry detail screen

### 4. Map Visualization
- Dedicated map page under `src/pages/Map/Map.tsx`
- Uses `react-leaflet` and Leaflet to render a map
- Displays a custom marker icon for the current location
- Provides a popup on marker click
- Uses OpenStreetMap tiles for map background data
- Designed to support visualization of journal entries across locations

### 5. Dashboard
- Greeting based on the current time of day
- Current date and weekday
- Recent five-entry list
- Map preview containing up to 100 entries
- New-entry shortcut
- Streak UI is currently display-only

### 6. Map Experience
- Mood filter buttons for moods 1-5 plus All
- React Leaflet OpenStreetMap tiles
- Automatic map bounds for matching entries
- Custom entry markers with detailed popups
- Pin and heatmap display modes
- Empty-filter state with reset action
- Entry links that open the detail route

### 7. Routing and Navigation
- `/` - Login
- `/register` - Register
- `/dashboard` - Dashboard
- `/entries` - Journal entries list
- `/entries/new` - Create an entry
- `/entryDetail/:id` - Entry detail and deletion
- `/map` - Mood-filtered map
- Dashboard, Entries, and Map are wrapped by the shared navbar layout

### 8. Shared Frontend Structure
- Reusable constants and labels are centralized in `src/constants/constantVariables.ts`
- Utility helpers are placed in `src/utils`
- API communication is managed in `src/api`
- UI components include `Navbar` and other reusable frontend blocks

## Tech Stack

- React 19
- TypeScript
- Vite 8
- Tailwind CSS
- React Router DOM 7
- Axios
- TanStack Query
- Leaflet + React Leaflet
- Leaflet Heat
- React Hot Toast
- React Icons

## Client Folder Structure

```bash
Client/
├─ README.md
├─ package.json
├─ vite.config.ts
├─ tailwind.config.js
├─ postcss.config.js
├─ index.html
├─ public/
├─ src/
│  ├─ api/
│  ├─ assets/
│  ├─ components/
│  ├─ constants/
│  ├─ pages/
│  │  ├─ Login/
│  │  ├─ Register/
│  │  ├─ Entries/
│  │  ├─ NewEntry/
│  │  ├─ EntryDetail/
│  │  ├─ Map/
│  │  └─ Dashboard/
│  ├─ url/
│  ├─ utils/
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ index.css
└─ node_modules/
```

## Main Frontend Flow

1. User signs in or registers.
2. User writes a journal entry and captures location + mood.
3. Entry is submitted to the backend via the API layer.
4. The entry appears in the entries list.
5. The entry appears in the dashboard and entries list and can be opened as a detail or shown on the map.

## Local Development

Create `.env` in the `Client` folder:

```bash
VITE_BACKEND_URL=http://localhost:6969
```

From the `Client` folder:

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal (usually `http://localhost:5173`).

## Production Build

```bash
npm run build
npm run preview
```

The build runs `tsc -b && vite build`.

## API Behavior

The shared Axios instance:
- uses `VITE_BACKEND_URL` as the API base
- sends the stored access token as `Authorization: Bearer <token>`
- includes credentials for the refresh-cookie flow
- retries a 401 request after refreshing `/api/auth/refresh`
- removes the local access token if refresh fails
- provides connection, timeout, 4xx, and 5xx toast feedback
