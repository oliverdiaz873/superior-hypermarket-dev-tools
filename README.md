# superior-hypermarket-dev-tools

A lightweight developer utility for local orchestration of the Superior Hypermarket ecosystem. Simplifies the startup and lifecycle management of development services without introducing operational complexity or converting the ecosystem into a monorepo.

## Purpose

`superior-hypermarket-dev-tools` is independent developer tooling designed to reduce friction when setting up a complete local development environment. It automates service startup, validates prerequisites, and reports lifecycle status across the ecosystem during development.

### Scope

This tool is explicitly **not**:

- a monorepo
- a replacement for individual application repositories
- a replacement for the centralized E2E test harness (`superior-hypermarket-e2e`)
- a replacement for GitHub Actions or CI/CD infrastructure
- a production-grade orchestration system

Its role is strictly local developer convenience: workspace validation, service lifecycle management, and operational visibility without introducing architectural changes to the runtime or production setup.

## Managed Services

The tool orchestrates the following local development stack:

| Service | Port |
|---------|------|
| MongoDB | `27017` |
| API | `3000` |
| Next.js Storefront | `3001` |
| Angular Storefront | `4200` |
| Dashboard | `4201` |

## Ecosystem Architecture

For context, the diagram below shows the production deployment architecture of the ecosystem (Vercel, Render, MongoDB Atlas and Tigris), maintained in `superior-hypermarket-infrastructure` as the single source of truth. `dev-tools` is not deployed: it only orchestrates the local development stack.

![Hipermercado Superior ecosystem deployment architecture diagram](https://raw.githubusercontent.com/oliverdiaz873/superior-hypermarket-infrastructure/main/docs/architecture/deployment-architecture.svg)

[Open the original diagram in the infrastructure repository](https://github.com/oliverdiaz873/superior-hypermarket-infrastructure/blob/main/docs/architecture/deployment-architecture.svg)

## Requirements

- **Node.js** >= 22
- **MongoDB** running locally at `localhost:27017`
- All core ecosystem repositories present as siblings to this tool:
  - `superior-hypermarket-api`
  - `superior-hypermarket-storefront-next`
  - `superior-hypermarket-storefront-angular`
  - `superior-hypermarket-dashboard`
  - `superior-hypermarket-e2e`

## Installation

```bash
cd superior-hypermarket-dev-tools
npm install
```

## Quick Start

```bash
dev up      # Start all services and wait for readiness
dev status  # Show the current state of each service
dev down    # Stop services managed by this CLI instance
```

### Command Reference

#### `dev up`

Initializes and starts the local development stack:

- Validates all required repositories are accessible
- Verifies MongoDB and expected service ports
- Launches only services that are not already running
- Waits for health checks before reporting readiness
- Logs service output with clear identification for troubleshooting

#### `dev status`

Displays a table showing the current lifecycle state of each managed service.

#### `dev down`

Stops the processes that were started by the current CLI instance. Termination is graceful, with a timeout before forceful shutdown.

## How It Works

The tool performs the following operations:

1. **Validation** — Confirms all required repositories exist in the expected locations
2. **Health Checking** — Probes MongoDB and each service port before proceeding
3. **Selective Startup** — Launches only services that are not already listening
4. **Health Verification** — Waits for real application health endpoints before marking services as ready
5. **Logging** — Captures and displays service output with service-specific prefixes
6. **Lifecycle Management** — Tracks processes started within the current session for cleanup

## Important Design Constraint

**Process State Isolation**

`dev down` only terminates processes registered by the current CLI instance. Process state is held in memory and does not persist across separate CLI invocations.

This is an intentional design decision to keep the tool minimal, maintainable, and free from operational complexity:

- No PID persistence to disk or database
- No daemon or background service layer
- No external orchestration dependencies (PM2, Docker, Kubernetes)
- No centralized state management

This constraint means the tool is best suited to **same-session workflows** where you run `dev up`, work, and then `dev down` within the same terminal.

## Out of Scope

This utility intentionally does not:

- Replace `superior-hypermarket-e2e` (use Playwright for end-to-end validation)
- Replace GitHub Actions or CI/CD pipeline definitions
- Replace individual application build scripts or npm commands
- Modify or manage production infrastructure
- Introduce architectural changes to the runtime

Use this tool for local development convenience only. Production environments and CI/CD pipelines must use their own orchestration and validation strategies.
