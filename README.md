# ParaBank Playwright Framework

A modular Playwright and TypeScript framework for ParaBank UI, API, and end-to-end
regression tests. It supports a local ParaBank container and a separately
configured remote ParaBank instance.

## Local setup

The local application uses Parasoft's official Docker Hub image directly; this
repository does not build a custom ParaBank image.

```powershell
npm ci
npx playwright install
Copy-Item .env.example .env
npm test
```

`npm test`, `npx playwright test`, and the `test:*` scripts start
`parasoft/parabank:latest` with Docker Compose when `TEST_ENV=local`, wait for
both the UI and API to respond, then run the requested Playwright tests. If
Docker is unavailable or the local app does not become ready, the runner uses
the optional `FALLBACK_UI_BASE_URL` and
`FALLBACK_API_BASE_URL` pair. Both must be configured; it will never silently
fall back to the public demo. A test failure after execution starts does not
cause a second run against another environment. Compose exposes
8080 (web), 61616 (loan processor), and 9001 (database); host ports can be
changed in `.env`. Stop and remove the local container with:

```powershell
npm run local:down
```

The local container's database is not mounted to a host volume. Removing the
container therefore gives the next local run a clean application database.

## Remote setup and CI

To select a remote environment directly, set `TEST_ENV=remote` and provide
`UI_BASE_URL` and `API_BASE_URL` for an already-running, isolated ParaBank
instance. Explicit remote, staging, and production modes skip local Docker
startup. For example:

```text
TEST_ENV=remote
UI_BASE_URL=https://parabank.example.test/parabank
API_BASE_URL=https://parabank.example.test/parabank/services/bank
```

GitHub Actions defaults to local Compose mode, so no remote URL variables are
required for CI. Each job removes its local container after the run. To use a
remote instance instead, set the repository variable `TEST_ENV=remote` and
provide `UI_BASE_URL` and `API_BASE_URL` for an owned instance that permits
registration. Optional `FALLBACK_UI_BASE_URL` and `FALLBACK_API_BASE_URL`
variables can provide a remote fallback when local Docker startup fails.

For production targets, set `TEST_ENV=prod` and explicitly opt in with
`ALLOW_PRODUCTION_TESTS=true`. Production execution is disabled by default.

## Test-user isolation

Before UI or API tests run, the Playwright setup project registers a new user
with a dynamically generated username and logs in. It discovers the created
customer ID through that user's account and stores the identity and browser
storage state under `auth/storageStates/`. Those generated files are ignored by
Git. API and UI tests use this per-run user; no public demo credentials or
seeded customer/account IDs are required.

Each setup run creates a separate remote user. Use an isolated remote
application/database that can be reset periodically, since ParaBank does not
provide a supported user-deletion workflow for cleaning up registered test
customers.

## Commands

```powershell
npm run typecheck
npm test
npm run test:ui
npm run test:api
npm run test:e2e:ui
npm run test:e2e:api
npm run test:smoke
npm run test:regression:ui
npm run test:regression:api
npm run test:network
npm run report
npm run allure:generate
npm run allure:open
```

UI tests run in Chromium, Firefox, and WebKit. API tests run once in the `api`
project. Both browser and API projects depend on the user-registration setup
project so they share the same generated test identity.

Allure results are written to `allure-results/` alongside the existing HTML and
JUnit reports. Generate and open the interactive Allure report locally with the
commands above; this requires Java 8 or newer. GitHub Actions provisions Java
17, generates the Allure HTML report even if tests fail, and uploads both the
raw results and report as workflow artifacts.

## Playwright MCP in VS Code

The workspace includes a VS Code MCP server configuration at
`.vscode/mcp.json`. Open the workspace in VS Code, approve/start the
`playwright` MCP server from the MCP servers UI, and use it with Copilot Chat
to explore the ParaBank UI, inspect page structure, and interact with a browser.
The first start may download `@playwright/mcp` through `npx`; Node.js 20 or
newer is required.

The MCP server is a browser exploration tool, separate from the Playwright test
runner. It does not start ParaBank, run `auth.setup.ts`, or use the test
runner's generated storage state. For local exploration, start the app first
with `npm run local:up` and wait for it with `npm run local:wait`, then navigate
the MCP browser to `http://127.0.0.1:8080/parabank`. For remote exploration,
navigate to the configured `UI_BASE_URL`. Prefer isolated test environments;
MCP browser actions can change application data.

## Structure

- `compose.yaml`: local ParaBank service using the official image
- `config/`: local/remote environment and generated user configuration
- `constants/`: shared endpoints
- `data/`: non-secret test data
- `fixtures/`: shared Playwright fixtures
- `pages/`: page objects
- `tests/ui/`: UI tests
- `tests/api/`: API tests
- `tests/e2e/`: UI-to-API end-to-end regression scenarios
- `tests/network/`: network interception tests
- `utils/`: helpers and data factories
