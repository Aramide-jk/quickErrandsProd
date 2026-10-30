# Development Roadmap and Launch Gates

This is a dependency-based sequence, not a calendar commitment. Work proceeds only after the relevant product, provider, safety, and operational decisions are approved. Scope is in [MVP scope](../product/mvp-scope.md); feature plans follow [vertical-slice conventions](../development/feature-planning.md).

## Phase 0 — Product and operating decisions

Confirm ABU/Samaru service zones and hours, campus access/transport rules, vendor capacity, safe custom-task and prohibited-package policy, runner age/identity/transport requirements, fees/minimum earnings, vendor and runner contracts, stage-specific cancellation/compensation, PSP marketplace authorization/capture/refund/split/payout capabilities, privacy and retention, support coverage, and provider readiness. For Gas, determine legal/operator/transport/insurance/training requirements and written approval path. For Wallet, determine whether any buyer credit arrangement is permissible and PSP-supported; distinguish refunds from credits and provider payouts from platform ledger balances.

**Exit:** decisions have owners and evidence; partners/service area identified; sandbox flow for vendor settlement, capture/refund, runner payout and reconciliation is proven; safety and incident escalation are assigned. Do not invent production prices or enable specialist service based only on a toggle.

## Phase 1 — Documentation and technical foundation

Approve glossary/scope, modular boundaries, state models, schema/API proposal, security controls, design system, acceptance criteria, and ADRs. After code work is approved: establish repository/workspace, CI and strict TypeScript conventions, identity/resource authorization, zone/place model, migrations/audit, vendor/provider onboarding, catalog, inquiries/quotes, admin essentials, logging and backups.

**Exit:** role-scoped access and immutable quote/order snapshots are designed and verified; database constraints and migration process reviewed; no unapproved launch geography/provider config.

## Phase 2 — Minimal technical pilot

Private, supervised, one-zone vertical slice: one single-vendor food order and one safe custom errand; initially ASAP, automatic matching, thin buyer/vendor/runner/operations path, provider sandbox/test doubles and manual exception fallback. Exercise payment failure/late callback, runner decline and assignment race, cancellation/refund, handover proof and reconciliation. Validate with known participants before public exposure.

**Exit:** happy and failure paths are tested end to end; operational team can resolve vendor, runner, payment and custody issues. This pilot is not the full MVP and does not activate Gas or claim all services are implemented.

## Phase 3 — Commerce and service foundations

Expand to Food & Drinks catalog/options, pickup/delivery, vendor confirmation, final quoting, payment and dispatch. Add Groceries & Shops product/unit/stock rules, Ask Store, expiring quotes and buyer-approved checkout. Build service discovery and the updated buyer/runner navigation, Orders, Wallet read views, messaging and operational support. Buyer credit remains disabled. Ensure vendor allocations and runner obligations reconcile.

**Exit:** invited cohort evidence for order acceptance, stock/quote accuracy, payment/refund reconciliation, support load, runner economics and mobile resilience.

## Phase 4 — Task services and public-MVP capabilities

Add Send Package and defined safe Custom Errand categories with separate validators/workflows, standard pricing, location privacy and task proof. Roll out preferred runner and open request after auto matching is reliable; add tipping, vendor inquiries/quotes, scheduled windows/revalidation, durable jobs, payment/refund/payout reconciliation, and operational dashboards progressively by zone/cohort.

**Exit:** all four non-gas MVP services have acceptance tests and support procedures. Public rollout requires real PSP contract/provider smoke tests, refund/payout reconciliation, backups/restore, monitoring/incident readiness, legal/privacy review, campus permission, approved fees/terms, and staffed support.

## Phase 5 — Gas Refill activation gate

Gas is part of intended MVP scope but must not be publicly orderable until: providers/stations are verified; permissible collection/refill/return and transport roles are confirmed in writing with qualified counsel/regulator as appropriate; authorized transport model/vehicle requirements, insurance, trained personnel, cylinder inspection/rejection, chain-of-custody and incident playbooks are proven; measured quantity/quote/payment/refund rules are agreed; dispatch excludes ordinary unqualified runners; and a controlled test passes with operation owner assigned.

Runner signup may capture interest/applications only. Separate approval grants an explicit Gas capability; every gas job also checks current approved status and mode. If any activation criterion is missing, leave Gas disabled and communicate “Coming Soon” or unavailable. Do not interpret the target of five MVP services as authorization to bypass this gate.

## Phase 6 — Later expansion

Laundry & Dry Cleaning: provider quote and turnaround, garment/item capture, distinct collection and return jobs, provider custody, loss/damage process. Multi-vendor carts, route batching, buyer credits, advanced automation, additional campuses and other restricted services each need separate approval and measured readiness. No default implementation of unrestricted wallet top-ups or cash handling.

## Release gates and measurement

Use internal/partner → invited cohort → zone-limited public release. A service or dispatch mode needs its own flag, owner, support flow, telemetry, rollback and readiness evidence. Track conversion and quote acceptance alongside completion, vendor response, dispatch time, runner earnings, refund rates, incidents, contribution margin, and unresolved ledger differences. Set numeric thresholds from observed pilot data, not illustrative targets. Detailed quality checks: [testing strategy](../TESTING_STRATEGY.md).
