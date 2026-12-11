# LeaveFlow — Leave Planner & Management

An enterprise-style Angular 19 leave management machine-test implementation. Employees manage their own leave and balances; managers manage direct reports; administrators manage all other employees. All names and data are fictional demonstration records.

## Prerequisites and setup

- Node.js 22.x (see .nvmrc), npm and Git.
- Angular CLI 19.2.x is installed as a local dev dependency.
- Chrome or Chromium for Jasmine/Karma tests.

```bash
git clone https://github.com/Aravinthkumardev/leave-management.git
cd leave-management
npm ci
```

Start the mock API in terminal 1:

```bash
npm run api
```

Start Angular in terminal 2:

```bash
npm start
```

Open http://localhost:4200. For GitHub Codespaces use `npm start -- --host 0.0.0.0`, then open forwarded port 4200. Keep forwarded ports private. The development proxy sends /api requests to 127.0.0.1:3000. The backend need not be exposed publicly.

The first API start copies db.json to ignored db.local.json. Changes persist locally across restarts. To reset the demo, stop the API, remove db.local.json and restart it. Do not remove a local database if you need its records.

## Demo identities

Use the top-bar demo-user selector (no passwords).

| User | Role | Access |
| --- | --- | --- |
| Asha Rao | Employee | Own applications, balances, dashboard, reports and calendar |
| Rahul Menon | Manager | Own records and direct reports (Asha and Meera), approvals and team applications |
| Nikhil Kumar | Admin | Own records and all other employees |

Employees cannot access manager-only routes. A manager cannot approve their own application. Access is simulated; the JSON Server API itself is not a secure authorization boundary.

## Features and routes

| Route | Function |
| --- | --- |
| /leave/dashboard | Six statistics and four Highcharts charts |
| /leave/my | Personal application search, filters, cards/table, edit and cancel |
| /leave/my/balance | Per-type allocation, usage, pending and available |
| /leave/my/create | Reusable typed reactive form |
| /leave/team | Manager applications, create on behalf, approve/reject |
| /leave/team/balance | Team balance table/cards, employee details via employee filter |
| /leave/team/create | Reusable team leave form with employee CVA |
| /leave/calendar | Monthly calendar with clickable applications and holidays |
| /leave/:id/view | Application details and decision metadata |
| /leave/:id/edit | Edit eligible pending requests |
| /leave/reports | Scoped filters, summary cards, charts, paginated records |

## Architecture

```text
src/app/
  core/
    models/          Typed domain interfaces
    services/        Auth, employee directory, theme, language
    guards/          Functional role guard
    interceptors/    Demo identity header for local API only
  layout/            Responsive application shell
  shared/
    components/      Cards, charts, date range, filter, employee CVA,
                     pagination, status, confirmation, holiday display
    validators/      Reactive cross-field validation
    utils/           Pure leave-policy functions and tests
  features/leave/
    applications/   Shared own/team list
    balance/        Shared own/team balance
    calendar/       Monthly calendar
    components/     Reusable create/edit form and detail view
    dashboard/      Shared dashboard/report presentation
    services/       HTTP access, leave actions, policy, balances,
                     reports, dashboard and holidays
    leave.routes.ts Lazy-loaded child routes
public/i18n/         en.json and ar.json
db.json              Versioned mock seed
db.local.json        Ignored runtime data
scripts/             Mock API launcher
```

Components use standalone imports, OnPush change detection, signal inputs/outputs and tracked control-flow loops. Angular signals represent UI state and computed values. RxJS handles HTTP, shared directory requests, refresh streams, debounced filtering, switching holiday/balance requests, combining data and cleaning up view subscriptions. Forms are typed Reactive Forms; the employee select implements ControlValueAccessor. Components call services rather than issuing raw HTTP requests.

The form shows immediate validation feedback. LeaveRequestService checks current applications, permissions, holiday data, overlap and available balance again before saving. LeaveActionsService checks the current pending status and actor permissions before changing status. This is a frontend demo; concurrent server writes are not atomic.

## APIs and holidays

Mock endpoints: GET /api/employees, /api/departments, /api/leaveTypes and /api/leaves; GET/PATCH /api/leaves/:id and POST /api/leaves.

PublicHolidayService uses HttpClient with:
`https://date.nager.at/api/v3/PublicHolidays/{year}/{countryCode}`.
The default country is India (IN), separate from UI language. It caches successful responses by year/country, shares concurrent requests, excludes nationwide holidays from working-day calculations, and handles timeout/failure. If India data cannot be retrieved, a clearly labelled limited demo company calendar is used (Republic Day, Independence Day, Gandhi Jayanti, Christmas Day). This is not a complete statutory holiday calendar. Failed external requests can be retried. Other country errors are surfaced rather than replaced with fabricated live data.

## Theme and language

ThemeService sets data-theme on the root element. Colors are defined centrally in src/styles.css using CSS custom properties. Components and charts consume these tokens. Light/dark selection persists locally.

LanguageService selects English or Arabic with ngx-translate, updates the document lang and dir, and persists the preference. CSS logical properties, grid direction and text-start alignment support RTL. Translation JSON includes navigation, controls, statuses, validation messages, and fixed lookup values. Employee names, user-entered reasons and external holiday names are not automatically translated.

## Leave policy assumptions

- Saturday and Sunday are non-working days; dates are inclusive; past dates and cross-calendar-year requests are not permitted.
- Half-day requests apply to a single working day. Two active half-day requests on the same date are treated as overlapping.
- Pending and approved applications block overlapping requests. Rejected and cancelled requests do not.
- Available = allocated - approved days - pending days. Allocations are fixed annual amounts; no carry-over, accrual or payroll.
- Only pending applications may be edited or cancelled; only managers/admins may approve or reject another authorized employee's pending request.
- Dashboard/report leave counts are application counts; monthly trends use the start month. Available balance cards use current-year allocations, even with a report date filter. Calendar shows pending and approved leave on working days.
- Search, filtering and pagination are client-side over the small mock data set; a real HRMS should use server pagination and authorization.
- The project uses Tailwind CSS 3.x with Angular 19. Highcharts is used for evaluation; a commercial deployment must review its licensing.

## Read-only API diagnostics

With both servers running, execute `npm run check:api` to check the four mock collections through both port 3000 and the Angular proxy on port 4200. A failure exits with a non-zero status and identifies the failing endpoint. This check does not change records.

## Build and unit tests

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

If Chrome is not located automatically, set CHROME_BIN to an installed Chrome/Chromium binary. Unit tests cover duration, holidays/weekends, half days, overlap, balance, role permissions, reusable pagination and HTTP service success/error handling, and service-level authorization, duration recalculation and overlap prevention. Tests are authored; run the commands above to verify in the target environment.

## Manual verification and screenshots

See [docs/manual-test-checklist.md](docs/manual-test-checklist.md). Capture actual screenshots after starting both servers, including dashboard, leave form, team approvals, balance, calendar, Arabic RTL and dark theme. Screenshots are not included until the application is run and verified; do not treat mockups as implementation evidence.

## Limitations

Production authentication, authorization enforcement on a server, real HR integrations, payroll, notifications, deployment and CI/CD are outside this exercise. Live public holiday coverage and browser behavior must be verified in the review environment. Use the incremental Git commit history to inspect implementation changes.

![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)