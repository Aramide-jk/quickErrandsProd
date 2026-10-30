# QuickErrand

QuickErrand is a proposed campus-based marketplace and task-fulfillment platform, starting at Ahmadu Bello University (ABU), Samaru, Zaria. The repository contains product and architecture documentation, an approved HTML mockup, and the production web frontend under `apps/web`.

## Product scope

Six student-facing services are planned. Five are intended for MVP scope: Food & Drinks, Groceries & Shops, Send Package, Custom Errand, and Cooking Gas Refill. Gas Refill is a hard-gated service: it must remain unavailable for public ordering until the provider, transport, safety, insurance, campus, and applicable regulatory approvals are verified. Laundry & Dry Cleaning is deferred to a later release. See [MVP scope](docs/product/mvp-scope.md).

## Architecture direction

The current recommendation is a TypeScript modular monolith, with service-specific workflows and shared platform capabilities for identity, locations, pricing, payments/ledger, dispatch, scheduling, notifications, messaging, support, and audit. This is a target design, not an implemented stack. See [architecture baseline](docs/architecture/architecture-baseline.md), [database design](docs/architecture/database-design.md), and [API design](docs/architecture/api-design.md).

## Documentation map

- [Product scope](docs/product/mvp-scope.md) and [user flows](docs/product/user-flows.md)
- [Architecture](docs/architecture/architecture-baseline.md), [order workflows](docs/architecture/order-workflows.md), [database](docs/architecture/database-design.md), and [API](docs/architecture/api-design.md)
- [Design system](docs/design/design-system.md), [Phase 1 frontend contract](docs/design/phase-1-frontend-contract.md), and [security](docs/SECURITY.md)
- [Roadmap](docs/operations/roadmap.md), [testing strategy](docs/TESTING_STRATEGY.md), [decisions](docs/DECISIONS.md)
- [Development standards](docs/development/standards.md), [feature planning](docs/development/feature-planning.md), and [Codex instructions](AGENTS.md)
- [Master blueprint](QuickErrand_Master_Product_Blueprint.md) (with current-decision precedence note)

## Current status

Frontend Phase 1 is implemented under `apps/web` with the Welcome and Buyer Home routes; the existing `mockup/` remains a reference prototype. No backend, migrations, provider integrations, production fees, compliance approvals, or live service zones are implemented. Proposed choices and unresolved decisions remain labeled in the linked documents. Do not treat illustrative examples or acceptance targets as approved tariffs or guarantees.

## Before later frontend and backend phases

Approve Phase 1 before continuing to the remaining Buyer screens. Resolve the relevant approval items in [DECISIONS.md](docs/DECISIONS.md) before backend or regulated-service implementation, then continue with vertical slices, tests, and operational recovery paths.
