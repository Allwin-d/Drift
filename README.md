# Drift

Drift is a full-stack, location-aware personal journal. It connects journal text and mood scores (1-5) with GPS coordinates, reverse-geocoded place names, live weather, and the time of day.

The application currently includes account authentication, journal entry CRUD, a dashboard, a paginated/filterable entries API, a map with mood filtering and heatmap support, and automatic 401 access-token refresh.

## Project Structure

```bash
Drift/
├─ README.md
├─ DriftFullStack/
│  ├─ Client/
│  │  ├─ README.md
│  │  ├─ package.json
│  │  ├─ src/
│  │  ├─ public/
│  │  └─ ...
│  └─ Server/
│     ├─ README.md
│     ├─ package.json
│     ├─ src/
│     └─ ...
```

## Tech Stack

### Client
- React 19
- TypeScript
- Vite
- Tailwind CSS
- Axios
- TanStack React Query
- React Router 7
- React Leaflet + Leaflet
- Leaflet Heat
- React Hot Toast
- React Icons

### Server
- Node.js
- Express 5
- TypeScript
- MongoDB
- Mongoose
- JWT access tokens
- HTTP-only refresh-token cookies
- bcrypt password hashing
- Zod request validation
- Multer and Cloudinary dependencies
- OpenStreetMap / Nominatim
- OpenWeather API

## Features

### Frontend
- responsive login and registration screens
- 1-5 mood and journal text entry form
- browser geolocation capture
- entries timeline with loading, empty, retry, and error states
- entry detail view with confirmed deletion
- dashboard with recent entries and a map preview
- map page with mood filtering
- map pins and a mood-independent heatmap layer
- Axios access-token injection and automatic refresh/retry

### Backend
- registration and login
- hashed passwords
- 1-hour JWT access tokens
- 7-day refresh tokens stored as hashes in MongoDB
- HTTP-only `session_id` refresh cookie
- protected entry routes
- entry ownership checks
- reverse geocoding to derive place names
- OpenWeather temperature and condition enrichment
- time-of-day classification
- page, limit, and mood entry filters
- geospatial nearby-entry query
- MongoDB 2dsphere and user-createdAt indexes
- login rate limiting

## How Drift Works

1. A user registers or logs in.
2. Login stores the access token in browser `localStorage` and receives a 7-day HTTP-only refresh cookie.
3. The user opens the dashboard or entries page and writes a journal entry.
4. The browser captures longitude and latitude.
5. The server validates the entry and concurrently requests reverse-geocoding and weather data.
6. The server stores the entry with place, weather, mood, time of day, and GeoJSON coordinates.
7. The client lists entries, opens entry details, deletes owned entries, and visualizes entries on a map.

## Local Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd Drift
```

### 2. Start the backend

```bash
cd DriftFullStack/Server
npm install
npm run dev
```

### 3. Start the frontend

```bash
cd ../Client
npm install
npm run dev
```

The frontend should run on a local Vite port (usually `http://localhost:5173`), and the backend should run on `http://localhost:6969`.

## Environment Variables

The server requires:

```bash
PORT=6969
MONGO_DB_CREDENTIALS=mongodb_connection_string
ACCESS_TOKEN_SECRET=your_access_token_secret
JWT_SECRET_KEY=your_access_token_secret
OPEANWEATHER_API_KEY=your_openweather_api_key
```

Set `ACCESS_TOKEN_SECRET` and `JWT_SECRET_KEY` to the same value. The auth controller currently signs access tokens with `ACCESS_TOKEN_SECRET`, while the entry authorization middleware verifies them with `JWT_SECRET_KEY`.

The client requires:

```bash
VITE_BACKEND_URL=http://localhost:6969
```

## Current Scope

Implemented screens include Login, Register, Dashboard, Entries, New Entry, Entry Detail, and Map.

The Correlations and Insights navbar items and fixed streak display are not yet backed by live routes or analytics. Logout has not yet been implemented in the navbar.
