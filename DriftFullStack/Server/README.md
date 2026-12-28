# Drift Server

Express 5 + TypeScript REST API for Drift, backed by MongoDB/Mongoose.

## Tech

- Node.js
- Express 5
- TypeScript
- MongoDB/Mongoose
- JWT
- bcrypt
- Zod
- cookie-parser/CORS
- express-rate-limit
- OpenStreetMap/Nominatim
- OpenWeather
- Jest/ts-jest

## Existing API Source

### Auth

Base `/api/auth`

- `POST /register`
- `POST /login`
- `POST /refresh`
- `POST /logout`

The source contains access-token signing, HTTP-only refresh-cookie handling, refresh-token records, expiry/revocation checks, and refresh rotation code.

### Entries

Base `/api/entries`

- `GET /`
- `POST /`
- `GET /streak`
- `GET /on-this-day`
- `GET /tags`
- `GET /nearby`
- `GET /:id`
- `PUT /:id`
- `DELETE /:id`

Entry list/nearby routes contain mood/date/tag filter handling in source.

### Users

Base `/api/users`

- `GET /me`
- `PATCH /me`

### Correlations

Base `/api/correlations`

- `/summary`
- `/weather`
- `/time-of-day`
- `/day-of-week`
- `/location-type`

### Feed

- `GET /api/feed`

The source contains cursor-pagination and activity/milestone item code.

### AI

Existing routes/modules are under `/api/ai`. AI work is outside the scope for this README cleanup and should not be described as newly completed unless separately verified.

## Structure

```text
Server/
├── README.md
├── package.json
├── tsconfig.json
├── scripts/
│   └── seedDemo.ts
├── test/
└── src/
    ├── Config/
    ├── Controllers/
    ├── Db/
    ├── Middleware/
    ├── Models/
    ├── Routes/
    ├── Scheduler/
    ├── Services/
    ├── Types/
    ├── Utils/
    └── Validations/
```

Compiler output is configured for `dist/`.

## Resilience Source

- Entry creation source uses an EntryService and `Promise.allSettled`.
- Weather/geocoding services contain timeout/retry handling.
- Geocoding source contains rounded-coordinate LRU caching and token-bucket throttling.
- Login/API middleware/rate-limit source exists.

These describe source present in the project, not runtime validation against an external database/API.

## Environment

```bash
PORT=6969
MONGODB_URI=mongodb_connection_string
# Legacy/current project alternative:
# MONGO_DB_CREDENTIALS=mongodb_connection_string
JWT_SECRET=your_access_token_secret
# Existing utilities may also recognize legacy alternatives.
REFRESH_TOKEN_SECRET=your_refresh_token_secret
OPENWEATHER_API_KEY=your_openweather_api_key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
ANTHROPIC_API_KEY=optional_existing_integration_key
ANTHROPIC_MODEL=claude-sonnet-4-20250514
```

Use `OPENWEATHER_API_KEY`, not the legacy misspelling `OPEANWEATHER_API_KEY`.

Startup validation is in source and requires MongoDB configuration, access-JWT configuration, `REFRESH_TOKEN_SECRET`, `OPENWEATHER_API_KEY`, and `CLIENT_URL`.

## Local Development

```bash
npm install
npm run dev
```

Default: `http://localhost:6969`.

## Build, Test, and Seed

```bash
npm run build
npm test
npm run seed:demo
npm start
```

Current local verification:
- `npm run build`: passing.
- focused Jest unit suites: passing.
- Database-backed integration/supertest suites and live API behavior are not claimed as complete.

## Runtime/Database Verification Still Required

The project should not claim live MongoDB/API behavior, external-provider behavior, index coverage, or deployment readiness unless those checks are actually run.

## Security

- Rotate real credentials if exposed.
- Keep `.env` out of source control.
- Use HTTPS and production Secure cookie settings.
- Revoke/rotate refresh sessions after password or refresh-secret changes.
- Use least-privilege MongoDB credentials and restricted CORS for production.
