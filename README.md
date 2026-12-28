# Drift

Drift is a full-stack, location-aware personal journal built with React, TypeScript, Express, MongoDB, and Mongoose.

## Repository Layout

```text
Drift/
├── README.md
└── DriftFullStack/
    ├── Client/
    │   ├── README.md
    │   ├── package.json
    │   └── src/
    └── Server/
        ├── README.md
        ├── package.json
        └── src/
```

## Stack

### Client
- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router
- TanStack React Query
- Axios
- React Leaflet, Leaflet Heat
- Recharts
- React Hot Toast
- Vitest and React Testing Library

### Server
- Node.js
- Express 5
- TypeScript
- MongoDB/Mongoose
- JWT
- bcrypt
- Zod
- Jest/ts-jest
- OpenStreetMap/Nominatim
- OpenWeather

## Existing Project Areas

The following areas have corresponding source code in the current project:

- login and registration
- protected routes and Axios refresh handling
- journal entry create, list, detail, update, and delete routes
- GPS capture and entry mood/location/tag fields
- reverse geocoding and weather enrichment
- map pins, legend, heatmap mode, and map filters
- Dashboard map preview and recent entries
- streak endpoint and Dashboard/Navbar integration
- On This Day endpoint and Dashboard cards
- entry tag display/filtering and tag autocomplete
- activity feed and cursor-pagination code
- correlations page and backend summary routes
- profile update page/routes
- existing Anthropic/AI source modules (not covered by the current AI implementation scope)

## Local Commands

Server:

```bash
cd DriftFullStack/Server
npm install
npm run dev
npm run build
npm test
npm run seed:demo
```

Client:

```bash
cd DriftFullStack/Client
npm install
npm run dev
npm run build
npm run test
```

## Environment

The server's current environment validation requires MongoDB configuration, an access-JWT secret, `REFRESH_TOKEN_SECRET`, `OPENWEATHER_API_KEY`, and `CLIENT_URL`. See [Server README](DriftFullStack/Server/README.md) for variable names.

Client:

```bash
VITE_BACKEND_URL=http://localhost:6969
```

## Local Verification Status

- Backend TypeScript build: passing in the local project.
- Frontend TypeScript/Vite build: passing in the local project.
- Focused backend Jest unit suites: passing.
- Focused frontend Vitest smoke suite: passing.

Database-backed API flows, comprehensive integration suites, browser accessibility checks, Lighthouse, screenshots, and live deployment require runtime environments/accounts or a running database and are not claimed as completed above.

## Security

If real credentials were placed in `.env`, logs, screenshots, or chat, rotate them. Keep `.env` out of source control and use separate least-privilege production secrets.

See [Client README](DriftFullStack/Client/README.md) and [Server README](DriftFullStack/Server/README.md) for current project details.
