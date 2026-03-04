# REM Waste Management — Skip Hire Booking Flow

A complete multi-step booking flow application for skip hire services, built as a QA assessment project demonstrating full-stack development, automated testing, and comprehensive quality assurance documentation.

## Quick Start

### Docker (Recommended)

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Local Development

**Prerequisites:** Node.js 20+

```bash
# Terminal 1 — Start the API server
cd server
npm install
npm run dev
# Server runs at http://localhost:4000

# Terminal 2 — Start the UI
cd ui
npm install
npm run dev
# UI runs at http://localhost:3000 (proxies API to :4000)
```

## Project Structure

```
├── server/                    # Express + TypeScript API
│   ├── src/
│   │   ├── fixtures/          # Deterministic test data
│   │   ├── middleware/         # Validation, error simulation
│   │   ├── routes/            # API route handlers
│   │   └── index.ts           # Server entry point
│   └── Dockerfile
├── ui/                        # React + TypeScript + Tailwind
│   ├── src/
│   │   ├── api/               # API client functions
│   │   ├── components/        # Reusable UI components
│   │   ├── context/           # Booking state (Context + useReducer)
│   │   ├── pages/             # Step pages (4 steps)
│   │   └── types/             # TypeScript interfaces
│   └── Dockerfile
├── automation/                # Playwright E2E tests
│   ├── tests/
│   │   ├── general-booking.spec.ts
│   │   └── heavy-waste.spec.ts
│   └── playwright.config.ts
├── manual-tests.md            # 40 manual test cases
├── bug-reports.md             # 4 documented bugs
├── docker-compose.yml         # Single-command deployment
└── README.md                  # This file
```

## Architecture

The application consists of two services:

- **Frontend** (port 3000): React SPA with a 4-step booking wizard
- **Backend** (port 4000): Express API with deterministic fixture data

```
User → [React UI :3000] → [Express API :4000]
                             ├── POST /api/postcode/lookup
                             ├── POST /api/waste-types
                             ├── GET  /api/skips
                             └── POST /api/booking/confirm
```

In Docker, Nginx serves the built frontend and proxies `/api/*` requests to the backend container.

## Booking Flow

| Step | Screen | Description |
|------|--------|-------------|
| 1 | Postcode Lookup | UK postcode validation, address lookup, manual entry fallback |
| 2 | Waste Type | General/Heavy waste toggle, plasterboard branching with 3 handling options |
| 3 | Skip Selection | 8 skip sizes in card grid, disabled skips for heavy waste, pricing |
| 4 | Review & Confirm | Summary, price breakdown (base + surcharge + VAT), double-submit prevention |

## API Contract

### POST `/api/postcode/lookup`

```json
// Request
{ "postcode": "SW1A 1AA" }

// Response
{
  "postcode": "SW1A 1AA",
  "addresses": [
    { "id": "addr_1", "line1": "10 Downing Street", "city": "London" }
  ]
}
```

### POST `/api/waste-types`

```json
// Request
{ "heavyWaste": true, "plasterboard": false, "plasterboardOption": null }

// Response
{ "ok": true }
```

### GET `/api/skips?postcode=SW1A1AA&heavyWaste=true`

```json
// Response
{
  "skips": [
    { "size": "4-yard", "price": 120, "disabled": false },
    { "size": "12-yard", "price": 260, "disabled": true }
  ]
}
```

### POST `/api/booking/confirm`

```json
// Request
{
  "postcode": "SW1A 1AA",
  "addressId": "addr_1",
  "heavyWaste": true,
  "plasterboard": false,
  "skipSize": "4-yard",
  "price": 120
}

// Response
{ "status": "success", "bookingId": "BK-12345" }
```

## Deterministic Fixtures

The backend uses fixed data for predictable testing:

| Postcode | Behavior |
|----------|----------|
| `SW1A 1AA` | Returns 12 London addresses |
| `EC1A 1BB` | Returns 0 addresses (empty state) |
| `M1 1AE` | 2-second simulated latency, then 4 Manchester addresses |
| `BS1 4DJ` | 500 error on first call, success on retry |

**Skip sizes:** 2-yard through 16-yard (8 total). When `heavyWaste=true`, 2-yard, 14-yard, and 16-yard are disabled.

**Plasterboard options:** Separate Collection, Mixed Load (+£30 surcharge), Bag and Label.

## Running E2E Tests

```bash
cd automation
npm install
npx playwright install chromium

# Run all tests (auto-starts server + UI)
npx playwright test

# Run with visible browser
npx playwright test --headed

# View HTML report
npx playwright show-report
```

The Playwright config automatically starts both the server and UI via `webServer` configuration, so no manual setup is needed.

### Test Coverage

| File | Tests | Description |
|------|-------|-------------|
| `general-booking.spec.ts` | 5 | Full general waste E2E, validation, empty addresses, retry, loading |
| `heavy-waste.spec.ts` | 4 | Full heavy waste + plasterboard E2E, plasterboard gating, back nav, confirm |

**Total: 9 E2E tests**, all passing.

## Test Data & Mocking Strategy

### E2E Tests (Integration)

Tests run against the **real backend** with deterministic fixtures. No API mocking is used in the default test suite — this provides true integration coverage of the full stack.

The backend fixtures are designed to produce consistent, predictable results:
- Specific postcodes map to specific address sets
- Heavy waste deterministically disables specific skip sizes
- The `BS1 4DJ` postcode uses an in-memory counter for retry testing

### Why This Approach

| Approach | Used For | Trade-off |
|----------|----------|-----------|
| Real backend + fixtures | Default E2E suite | High confidence, slower, server dependency |
| Playwright `page.route()` | Isolation tests (if needed) | Fast, no server, lower confidence |

For production-scale testing, the recommendation is to layer both:
1. **Integration tests** (current) against real fixtures for critical paths
2. **Isolated tests** using `page.route()` for edge cases, error states, and parallel speed

### Using `page.route()` for Mocking

Playwright supports intercepting API calls for isolated testing:

```typescript
await page.route('**/api/postcode/lookup', (route) => {
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      postcode: 'SW1A 1AA',
      addresses: [{ id: 'mock_1', line1: 'Mock St', city: 'London' }],
    }),
  });
});
```

## CI/CD — GitHub Actions

The project includes a CI pipeline at `.github/workflows/ci.yml` that runs on every push and PR to `main`/`master`:

1. **Type-check** server and UI (`tsc --noEmit`)
2. **Build** the production UI bundle
3. **Run all 9 Playwright E2E tests** against a real server + UI
4. **Upload** HTML test report and failure artifacts

This ensures quality gates are enforced on every deployment.

## Test Documentation

- **[manual-tests.md](manual-tests.md)** — 40 manual test cases (12 positive, 12 negative, 6 edge, 5 API failure, 5 state transition)
- **[bug-reports.md](bug-reports.md)** — 4 documented bugs with severity, reproduction steps, and evidence

## UI/UX Evidence

The `evidence/` directory contains automated screenshots and reports:

| Screenshot | Description |
|-----------|-------------|
| `01-09` | Desktop booking flow (postcode through success) |
| `10-15` | Mobile booking flow (375px viewport) |
| `06` | Disabled skips for heavy waste |
| `08` | Price breakdown with surcharge + VAT |
| `16` | Validation error state |
| `17` | API error state (BS1 4DJ) |
| `18` | Retry success state |
| `19` | Empty addresses state (EC1A 1BB) |
| `lighthouse-report.html` | Full Lighthouse performance + accessibility audit |
| `flow-video.webm` or `flow_video.mp4` | Flow video (60–120s); see below to generate |

### Flow video (60–120 seconds)

**Option A — Automated (Playwright records the flow):**

```bash
cd automation
npm run record-flow-video
```

This runs a headed-style recording of the full booking flow (desktop then mobile) and copies the video to `evidence/flow-video.webm`. Ensure the server and UI are not already running on 3000/4000 (Playwright will start them), or run with `reuseExistingServer: true` (default).

**Option B — Manual recording:** Start the app (`docker compose up` or server + UI locally), then use a screen recorder (e.g. Windows Game Bar `Win+G`, OBS, or Loom). Record 60–120 seconds showing: postcode lookup, waste type and plasterboard options, skip selection with disabled skips, review and price breakdown, confirm and success; optionally show error/retry (BS1 4DJ) and a mobile view. Save as `evidence/flow-video.mp4` or `evidence/flow_video.mp4`, or link in README if hosted elsewhere.

## Accessibility

- All interactive elements have `aria-label` or associated `<label>` elements
- Keyboard navigation supported (Tab, Enter, Space)
- Focus indicators visible on all interactive elements
- `data-testid` attributes on all elements for stable test selectors
- Color contrast follows WCAG AA guidelines (green on white)
- Loading states announced via visible text ("Searching...", "Loading...")
- Full Lighthouse audit available at [`evidence/lighthouse-report.html`](evidence/lighthouse-report.html)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Tailwind CSS v4, Vite |
| Backend | Express, TypeScript, Node.js |
| Testing | Playwright |
| Deployment | Docker, Nginx |
