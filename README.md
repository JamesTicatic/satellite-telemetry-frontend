# Satellite Telemetry Dashboard (Frontend)

A responsive React + TypeScript web application for monitoring, filtering, sorting, adding, and deleting orbital satellite telemetry records.

**Live Demo:** [https://satellite-telemetry-frontend.vercel.app/](https://satellite-telemetry-frontend.vercel.app/)

## Purpose & Approach

Designed as the operator dashboard for the **Space Ground Software — Satellite Telemetry** scenario, this application provides a real-time mission-control interface over satellite health and orbital parameters (`satelliteId`, `timestamp`, `altitude`, `velocity`, and `status`).

### Architectural Highlights

- **Dual API Adapter (Mock API + Live REST Backend)**:
  - `src/services/telemetryApi.ts` defines a `TelemetryApiClient` interface with two interchangeable implementations:
    1. **Mock API (`mock` mode, default)**: Simulates `GET /telemetry`, `POST /telemetry`, and `DELETE /telemetry/:id` in the browser with realistic pre-seeded orbital records, `localStorage` persistence during the session, and simulated network latency so the app runs standalone out-of-the-box (ideal for `npm install && npm start` and static Vercel/Netlify deployments).
    2. **Live Backend (`live` mode)**: Connects directly to the Express REST API (`http://localhost:3000` by default, configurable via `VITE_API_BASE_URL`), supporting server-side filtering and full error handling when the backend is unreachable.
  - Operators can toggle between **Mock API** and **Live Backend** directly from the dashboard header at runtime.
- **Centralized State Management**: A dedicated `useTelemetry` React hook encapsulates telemetry records, loading state, API error recovery, filter parameters (`satelliteId`, `status`), client-side multi-column sorting (`timestamp`, `altitude`, `velocity`, `satelliteId`), and optimistic/async CRUD workflows.
- **Client-Side Input Validation**: `src/utils/validation.ts` validates all form submissions prior to calling the API—enforcing calendar-valid ISO 8601 timestamps with timezone (`Z` or `±HH:MM`), finite positive numbers (`> 0`) for `altitude` and `velocity`, and non-empty string identifiers.

### Key Assumptions

- **Units**: Altitude is displayed in kilometers (`km`) and orbital velocity in kilometers per second (`km/s`).
- **Timestamps**: Accepts full ISO 8601 strings with explicit timezone (e.g., `2026-01-15T10:30:00Z`). A **"Now (UTC)"** shortcut button is provided in the form for convenience.
- **Health Statuses**: Common satellite statuses (`healthy`, `warning`, `critical`) receive dedicated color-coded status badges, while custom non-empty status values remain supported when interacting with the live backend.
- **Default Data Source**: Defaults to `Mock API` mode (unless `VITE_API_MODE=live` is configured) so reviewers and static demo deployments immediately display interactive telemetry data without requiring the backend server to be booted first.

---

## Features

- **Telemetry Data Table**: Displays `Satellite ID`, `Timestamp (UTC)`, `Altitude (km)`, `Velocity (km/s)`, `Health Status` badge, and row-level `Delete` action.
- **Column Sorting (Bonus)**: Sort ascending or descending by `Timestamp`, `Altitude`, `Velocity`, or `Satellite ID`.
- **Filtering**: Filter records by `Satellite ID` substring/exact match and `Health Status` (`All`, `healthy`, `warning`, `critical`).
- **CSV & JSON Export**: One-click export of the currently filtered and sorted telemetry view to CSV (with spreadsheet formula-injection protection) or JSON.
- **Validated Ingestion Form**: Add new telemetry entries with inline field validation before dispatching API requests.
- **Loading & Error Handling (Bonus)**: Accessible loading spinner during asynchronous fetches and actionable error banners with `Retry` / fallback controls if the backend is unreachable.
- **Automated Unit & Component Tests (Bonus)**: Jest + React Testing Library suite covering validation rules, CSV/JSON export, form submission/errors, table sorting/filtering, CRUD actions, and API failure states.

---

## Getting Started

### Prerequisites

- Node.js (v14.18+ or Node 20 LTS recommended) and npm

### Run Locally

```bash
# Install dependencies and start the development server (http://localhost:5173)
npm install && npm start
```

### Connect to the Live Backend API

1. Start the backend server (`satellite-telemetry-api`) on `http://localhost:3000`.
2. In the dashboard top bar, switch **Data Source** from **Mock API** to **Live API (`localhost:3000`)** (or start with `VITE_API_MODE=live`).

Optional environment variables (`.env`):

```ini
VITE_API_MODE=mock                    # "mock" (default) or "live"
VITE_API_BASE_URL=http://localhost:3000
```

### Testing & Production Build

```bash
# Run all unit and component tests
npm test

# Type-check TypeScript without emitting files
npm run typecheck

# Build optimized static bundle to dist/ (ready for Vercel / Netlify)
npm run build
```
