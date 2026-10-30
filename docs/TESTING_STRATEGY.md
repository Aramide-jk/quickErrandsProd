# Testing Strategy

**Status:** Proposed verification plan for future code. No application test suite exists in this planning repository; passing documentation checks is not evidence of runtime behavior.

## Principles

- Test business invariants and user outcomes, not implementation trivia alone.
- Exercise service-specific state transitions and cross-module boundaries; keep PSP, maps, push, SMS, storage and identity providers behind deterministic test adapters.
- Use synthetic accounts, addresses, IDs, payment references and proof files. Never use production credentials or customer data.
- Test in layers: domain/unit → database/adapter integration → API authorization/contract → browser/mobile flows → provider sandbox and operational rehearsals.
- Include negative, timeout, retry, concurrency, duplicate, late and out-of-order cases. Check actual ledger postings and public status, not just HTTP success.
- Label test doubles clearly; mocked PSP calls do not prove provider behavior. Report which tests ran and which were blocked by missing runtime/services.

## Domain and database tests

- Verify valid and invalid transitions for food/grocery request, vendor decision/revision, package, custom errand, gas workflow when test-enabled, and future laundry legs.
- Confirm snapshots are immutable after catalog/policy updates; expired/revised quotes cannot be used; product quantities/modifiers and stock constraints are enforced server-side.
- Verify all financial postings balance; duplicate economic events are rejected/idempotent; refunds, chargebacks, tips, runner earning, payout failure/reversal and credit liability stay in separate accounts.
- Test migrations against empty and representative data; rollback/recovery behavior where defined; foreign keys, unique provider refs, and one-active-runner invariant.
- Validate query behavior/index plans only when a real disposable database is available; no index-performance claim without evidence.

## API, authorization, and security tests

- Buyer cannot read/modify another buyer’s order, address, message, quote, wallet, refund, or dispute.
- Vendor staff cannot access another store or set unapproved price/stock/settlement; runners only see eligible offers and assigned customer details; admin scopes and step-up controls are enforced.
- Tampered fee, role, status, runner ID, settlement, location, and payment values are rejected or ignored in favor of server-owned truth.
- Invalid, oversized, wrong-type, malicious, stale, replayed, unauthenticated and rate-limited inputs return stable safe errors.
- Webhook signature, replay, amount/currency/provider reference, duplicate/out-of-order delivery, and post-timeout query reconciliation are tested.
- Verify file access scoping, expiring URLs, format and size limits; test PIN hashing, expiry, guessing limits, and recovery restrictions.

## Workflow and failure matrix

| Area | Required scenarios |
|---|---|
| Vendor orders | Vendor accept/reject/timeout, stock loss, quote revision and buyer approval, pickup path, no runner and valid pickup fallback |
| Grocery inquiries | Quote authorization, expiry, quantity/unit/variant, changed price and buyer re-approval |
| Package | Unsupported route/size/content, failed pickup, unreachable recipient, delivery PIN failure, return/custody dispute |
| Custom Errand | Prohibited/ambiguous task review, policy denial, changed scope, approved vendor purchase path, no runner, no personal advance |
| Gas (only in gated test environment) | Disabled gate, stale/unapproved qualification, provider/station failure, condition rejection, kg/price mismatch, custody event gaps, incident stop, refund/partner payment |
| Dispatch | Two runners accept simultaneously, offer expiry vs acceptance race, late acceptance, runner offline/reassign before and after pickup, duplicate worker event |
| Scheduling | Invalid zone/hours/window/timezone, capacity changes, provider or runner revalidation failure, delayed/repeated worker, cancellation near cutoff |
| Payments | Authorization/capture failure, duplicate submit, delayed/duplicate/out-of-order webhook, success after client timeout, amount mismatch, PSP outage |
| Financial recovery | Original-method refund, partial adjustment, failed refund retry, payout timeout/duplicate/reversal, ledger-to-provider/bank reconciliation |
| Wallet | Buyer refund history vs credit separation, credits disabled by default, if approved then tender split/refund restoration; runner pending/payable/paid/failed states and no cross-account access |
| Mobile/realtime | Lost network before/after submit, app background/resume, push/WebSocket loss, polling refresh, stale local draft and idempotent retry |

## UX and accessibility checks

Test buyer/runner navigation on narrow Android viewport and text scaling; vendor/admin responsive layouts; keyboard-only navigation; screen-reader names/live updates; focus management for modal/bottom sheet; visible validation; contrast; reduced motion; 44px minimum touch target; low-bandwidth skeleton/empty/error/offline states; no blank screen on rejected requests. Verify service cards clearly distinguish available, unavailable, gated, and coming-soon states.

## End-to-end acceptance by milestone

1. **Technical pilot:** single-vendor pickup/delivery and one safe errand with sandbox/test adapters; payment/dispatch failure and support path proven.
2. **Invited cohorts:** separate Food, Grocery, Package, and Errand flows; all assignment modes progressively tested; inquiries, scheduled windows and tips; wallet shows accurate read models and original-refund statuses.
3. **Gas activation:** test only with approved provider and transport setup; gate cannot be bypassed by UI/API or general runner permissions. No test alone constitutes legal approval.
4. **Public release:** real-provider sandbox/live smoke tests as authorized, reconciliation, backup restore, monitoring/alerts, incident rehearsal, privacy/security review and support readiness.

## Reporting

Record command, environment, commit/revision, result, skipped tests and reason. Distinguish static inspection, unit/integration tests, provider sandbox checks, and production evidence. Never call the platform production-ready solely because the build or unit suite passes. For rollout gates and service-specific success measures see [roadmap](operations/roadmap.md).
