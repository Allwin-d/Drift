# Drift Server

The Drift server is an Express 5 and TypeScript REST API backed by MongoDB/Mongoose. It handles authentication, protected journal entry CRUD, geospatial queries, reverse geocoding, weather enrichment, and refresh-token sessions.

## Overview

Drift is designed around a core idea: every journal entry should be more than plain text. The backend captures and stores context such as:

- user identity
- journal content
- mood score
- geolocation coordinates
- readable place name
- weather details
- time-of-day classification
- creation time

This makes later features like entry analysis, map views, and personal insights possible.

## Main Backend Features

### 1. User Authentication

- user registration with bcrypt password hashing
- login by email and password
- 1-hour JWT access tokens
- 7-day refresh tokens
- refresh-token values stored as hashes in MongoDB
- HTTP-only `session_id` refresh cookie
- refresh-token expiry and revocation checks
- login rate limiting: 5 attempts per 15 minutes
- Bearer access-token middleware for protected routes

### 2. Journal Entry Management

- create entries for the authenticated user
- fetch entries with descending creation date
- optional `page`, `limit`, and `mood` query parameters
- fetch an owned single entry
- delete an owned entry
- find nearby owned entries with MongoDB geospatial aggregation

### 3. Geolocation + Reverse Geocoding

- Accepts latitude and longitude from the client
- Uses Nominatim/OpenStreetMap reverse geocoding to determine place information
- Builds a readable `placeName` such as `City, State`

### 4. Weather Integration

- Calls the OpenWeather API based on user location
- Stores weather information like:
  - temperature
  - weather condition
  - weather icon
- Helps connect mood and journaling to real-world environmental context

### 5. Time-of-Day Classification

- Determines the session of the day based on the current hour
- Stores a `timeOfDay` value in the entry
- Supports later pattern analysis (for example: morning reflections vs evening journaling)

### 6. Data Validation and Security

- Input validation using Zod schemas
- Protected API routes with JWT verification
- Rate limiting on login requests
- CORS enabled for the frontend origin
- Ownership checks before deleting or accessing another user’s entry
- hashed refresh tokens and TTL cleanup
- Mongoose 2dsphere entry-location index
- Mongoose descending user/createdAt index

## API Structure

### Auth Routes

Base path: `/api/auth`

- `POST /api/auth/register` — register a new user
- `POST /api/auth/login` — login and receive JWT token
- `POST /api/auth/refresh` — issue a new access token using the HTTP-only refresh cookie

### Entry Routes

Base path: `/api/entries`

- `GET /api/entries?page=1&limit=10&mood=5` - fetch entries
- `POST /api/entries` - create an entry
- `GET /api/entries/nearby?lat=<lat>&lng=<lng>&radius=<meters>` - fetch nearby entries
- `GET /api/entries/:id` - fetch an owned entry
- `DELETE /api/entries/:id` - delete an owned entry

All entry routes require `Authorization: Bearer <access-token>`.

Nearby entries are limited to 10 results and default to a 5,000-meter radius.

## Server Architecture

```bash
Server/
├─ README.md
├─ package.json
├─ tsconfig.json
├─ src/
│  ├─ Config/
│  ├─ Controllers/
│  │  ├─ authControllers/
│  │  └─ entryControllers/
│  ├─ Db/
│  ├─ Middleware/
│  │  ├─ auth.middleware.ts
│  │  ├─ errorHandler.middleware.ts
│  │  └─ rateLimiter.middleware.ts
│  ├─ Models/
│  │  ├─ UserModel/
│  │  └─ EntrySchema/
│  ├─ Routes/
│  │  ├─ authRoutes/
│  │  └─ entryRoutes/
│  ├─ Services/
│  │  ├─ geoCoding/
│  │  └─ weather/
│  ├─ Types/
│  ├─ Utils/
│  ├─ Validations/
│  ├─ server.ts
│  └─ ...
```

## Database Design

### User Model

Stores:

- `name`
- `email`
- `passwordHash`
- `createdAt`

### Entry Model

Stores:

- `userId`
- `content`
- `mood`
- `location`
- `placeName`
- `weather`
- `timeOfDay`
- `createdAt`

The entry is linked to a specific user so each user can only access their own journal records.

## External Services Used

### OpenStreetMap / Nominatim

Used for reverse geocoding:

- converts latitude/longitude into readable regional information
- helps identify locality and state

### OpenWeather API

Used for live weather data:

- temperature in Celsius
- condition name
- icon code

## Security and Reliability

The backend includes the following protections and quality checks:

- hashed passwords using bcrypt
- JWT-based authorization
- request validation with Zod
- token verification middleware
- rate limiting on login route
- ownership checks for sensitive actions
- structured error responses

## Environment Variables

The server depends on environment variables such as:

```bash
PORT=6969
MONGO_DB_CREDENTIALS=mongodb_connection_string
ACCESS_TOKEN_SECRET=your_access_token_secret
JWT_SECRET_KEY=your_access_token_secret
OPEANWEATHER_API_KEY=your_openweather_api_key
```

Set `ACCESS_TOKEN_SECRET` in the deployment environment (Render: **Service → Environment**) to a long, random secret. For backward compatibility, the server also accepts `JWT_SECRET_KEY` if `ACCESS_TOKEN_SECRET` is not set. If both are set, `ACCESS_TOKEN_SECRET` takes precedence for signing and verification. Restart/redeploy the service after changing environment variables.

## Local Development

From the `Server` folder:

```bash
npm install
npm run dev
```

The server starts on:

```bash
http://localhost:6969
```

## Production Build

```bash
npm run build
npm start
```

`npm start` executes `node dist/server.js` after the TypeScript build.

## Notes

The backend is focused on the implemented MVP: authentication, refresh sessions, secure journal entry storage, weather/geolocation enrichment, entry filtering, and protected access to each user’s data.

Status code Meaning When to use
400 Bad Request -> Invalid request -> Missing or invalid input
401 Unauthorized -> Authentication required / invalid Invalid or missing token
403 Forbidden Access -> denied -> User doesn't have permission
404 Not Found -> Resource not found -> User ID doesn't exist
405 Method Not Allowed -> HTTP method not supported -> GET not allowed on an endpoint
409 Conflict -> Resource conflict -> Email already exists
422 Unprocessable Content -> Validation failed -> Invalid field values
429 Too Many Requests -> Too many requests -> Rate limit exceeded
