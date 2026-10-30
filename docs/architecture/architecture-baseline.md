# Architecture Baseline

**Status:** Recommended target architecture for planning; not implemented. Provider choices, hosting, licensing, operational policy, and team capacity remain approval gates. Product scope is defined in [MVP scope](../product/mvp-scope.md).

## System shape

Use a **TypeScript modular monolith** with explicit domain ownership and a separately processable durable worker. Keep one API/business deployment initially; do not start with microservices, full event sourcing, or a generic workflow engine.

| Surface | Recommendation | Trade-off / boundary |
|---|---|---|
| Buyer/vendor/operations web | Next.js + TypeScript responsive web/PWA | Shared web delivery and discovery; preserve role-specific layouts and resource authorization |
| Web styling | Tailwind CSS with a single semantic QuickErrand token system | Keeps styles close to components and avoids a runtime CSS-in-JS layer; requires disciplined reusable primitives and token usage rather than scattered arbitrary values |
| Runner app | React Native + Expo, Android-first pilot | Better mobile push and active-job location path than browser-only; adds native release/permission lifecycle |
| Backend | NestJS + TypeScript modular monolith | Clear module boundaries/validation; extra framework conventions versus a smaller API framework; choose based on team capability before implementation |
| Persistence | PostgreSQL as transactional source of truth; PostGIS for zones/proximity | Strong invariants, relational finance and spatial support; requires migrations and DB operations |
| Async work | Transactional outbox plus durable worker/jobs; Redis only where justified | Reliable retries and scheduled dispatch; adds a worker lifecycle and queue operations, but avoids treating web-process timers as durable |
| External providers | PSP, maps/geocoding, push/email/SMS, private object storage behind adapters | Replaceability/testability; provider contracts and failure semantics still require due diligence |
| Realtime | Push/controlled polling first; WebSockets only if product evidence warrants | Simpler recovery from API truth; realtime is advisory, never order/payment source of truth |

The exact monorepo tool and deployment platform are undecided. Proposed repository organization:

```text
apps/
  web/                 buyer, vendor, operations surfaces
  runner/              Android-first runner application
  api/                 modular API application
  worker/              durable background job process
packages/
  contracts/           API schemas and generated types, if useful
  design-tokens/       cross-surface semantic tokens
  shared-config/       lint/type/test conventions after stack approval
docs/
```

This is a planning layout, not a required workspace manifest. Keep the backend a modular monolith even if API and worker run as different processes from the same codebase.

## Domain modules and ownership

1. **Identity & Access:** accounts, sessions, roles/capabilities, user mode switch, vendor/runner verification and resource-scoped authorization.
2. **Campus & Locations:** campuses, service zones, saved places, route input, runner presence freshness, location privacy.
3. **Provider & Catalog:** vendor/provider onboarding, business status, hours/capacity; provider capabilities and service categories.
4. **Food Ordering; Grocery Ordering:** service-specific catalog rules, cart snapshots, stock, vendor confirmation and fulfillment expectations. Grocery inquiries/quotes share a quote capability but keep grocery item semantics.
5. **Inquiry & Quote:** authorized provider conversations, attachment references, versioned quotes, expiry and buyer approval.
6. **Package; Custom Errand; Gas Refill; Laundry workflows:** typed service details, eligibility, service-specific lifecycle and fulfillment legs. Gas is a gated specialist module; Laundry is future scope.
7. **Order Core:** commercial request, parent/suborder references, accepted terms/snapshots, derived customer summary; not a universal state machine.
8. **Pricing:** versioned policies, fee breakdowns, immutable quote snapshots, effective dates and currency.
9. **Dispatch:** eligible runner/pool, modes, offers, atomic winner, provisional acceptance, assignment, reassignment and proof.
10. **Scheduling & Jobs:** time windows, durable deadlines, revalidation, reminders and dispatch triggers.
11. **Payments & Finance:** payment intents/evidence, merchant allocations/settlement, double-entry journal, refunds, buyer credits (disabled until approved), runner earnings/tips/payouts, reconciliation.
12. **Messaging & Notifications:** buyer/provider/assigned-runner communication and delivery channels; delivery failure cannot lose domain transitions.
13. **Trust, Support & Operations:** reports, disputes, moderation, overrides, incident runbooks and audited admin actions.
14. **Analytics & Audit:** operational product metrics and immutable administrative/financial trace references.

Each module owns its domain rules and writes. Cross-module calls use explicit commands/ports and transactionally persisted events, not direct writes into another module’s tables. Shared foundations should not erase service-specific validation or status history.

## Orchestration and consistency

Persist commercial request, vendor suborders, service details, payment, dispatch job, fulfillment, and financial records as conceptually separate state histories. Persisted service workflow coordinators call shared pricing/payment/dispatch interfaces. Customer-facing order status is a projection from authoritative histories.

Within a database transaction, update aggregate state and insert an outbox event. Workers claim durable jobs, re-read current state, call external systems idempotently, and record verified outcomes. Provider calls are not part of a PostgreSQL transaction. Use idempotent saga/reconciliation patterns for authorization/capture/refunds/payouts and dispatch offers. Realtime events and notifications never establish payment success or assignment ownership.

## Security, operations, and scaling

- Validate all untrusted input and enforce server-side actor+resource authorization for every read/write.
- Keep prices, service eligibility, policy versions, payment evidence, and assignment winner server-controlled.
- Use integer minor currency units and explicit currency; store instants in UTC plus named `Africa/Lagos` timezone context for scheduled windows.
- Store exact addresses and sensitive verification documents with least privilege, limited retention, and appropriate encryption; show only necessary detail to an assigned actor.
- Redact payment/auth credentials, identity documents, and precise location from logs. Audit admin action, actor, reason, target, and before/after.
- Instrument request, queue age/retries, webhook outcomes, assignment latency/failure, refund/payout reconciliation, incidents, and product funnel. Define SLOs from pilot evidence, not guesses.
- Backups and restore drills, secrets management, staging/production separation, deployment rollback, and incident ownership are pre-public launch requirements.
- Scale Postgres/PostGIS with measured queries/indexes first; extract services only when team ownership, throughput, or isolation needs justify it.

Detailed proposed entities live in [database design](database-design.md), API guidance in [API design](api-design.md), and state/transaction sequences in [order workflows](order-workflows.md). The chosen runtime and provider contracts require ADRs before implementation.
