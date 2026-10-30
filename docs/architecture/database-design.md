# Proposed Logical Database Design

**Status:** Architecture proposal, not a finalized schema. This document describes logical entities and integrity requirements; it is not SQL, a migration plan, or evidence of a running database. Provider contracts, legal review, task policy, retention, and launch gates remain authoritative where they are unresolved in the product and workflow documents.

## Design principles

- PostgreSQL is the transactional source of truth; use PostGIS for campus-zone and proximity queries. Keep one database initially, while assigning domain write ownership to modules.
- Persist separate, versioned lifecycles for commercial requests, provider fulfillment, dispatch, payment, and accounting. A customer-facing status is a derived projection, not a second source of truth.
- Use immutable snapshots for accepted catalog lines, inquiry quotes, fee quotes, accepted terms, task details, and policy versions. Corrections create revisions or compensating records; they do not rewrite accepted history.
- Represent money as integer minor units plus an explicit ISO currency. Record timestamps as UTC instants; scheduled windows also retain their named IANA time zone (initial campus rendering: `Africa/Lagos`).
- Enforce invariants with `NOT NULL`, `CHECK`, foreign keys, uniqueness, exclusion/partial uniqueness where suitable, and carefully scoped database procedures/triggers for cross-row invariants. Application validation improves errors but is not the integrity boundary.
- External PSP/bank actions are not part of a PostgreSQL transaction. Persist an intent and outbox message atomically, call providers idempotently, verify callbacks or query results, and reconcile ambiguous outcomes.

## Logical entity map

```text
Account ──< RoleGrant / ProviderMembership
  ├──< SavedLocation                 CampusZone (PostGIS)
  ├──< CommercialOrder ──< VendorSuborder ──< OrderLineSnapshot
  │          ├── ServiceDetails (typed by service)
  │          ├── FeeQuote / InquiryQuote
  │          ├── FulfillmentJob ──< DispatchOffer ── RunnerAssignment
  │          └── PaymentIntent ──< ProviderPaymentEvent
  └── Wallet views: BuyerCreditAccount (gated) | RunnerPayableAccount

JournalTransaction ──< JournalPosting >── LedgerAccount
Payout ──< PayoutAttempt                 Refund ──< RefundAttempt
OutboxMessage ──< JobAttempt             AuditRecord / Dispute
```

The diagram is conceptual: typed detail relations, payment allocations, and multiple fulfillment legs may add one-to-many records. “Wallet” is a presentation over separate records, not one fungible balance.

## Proposed entities and ownership

| Area | Logical records and important relationships |
|---|---|
| Identity & access | `Account` (stable ID, lifecycle, contact references), `RoleGrant` (account, role, scope, grant/revocation actor/time), `ProviderMembership` (account-to-provider/store scope), `RunnerProfile` and `RunnerCapability` (approval evidence references, service/vehicle capability, status, effective period). Do not encode mutable roles as an unchecked user-supplied enum or treat signup consent as specialist approval. Enforce unique active grants per account/role/scope. |
| Campus, zones & locations | `Campus`, `ServiceZone` (versioned boundary geometry and active period), `SavedLocation` (owner, point, label, access notes, precision classification), `RunnerPresence` (latest coarse presence/freshness) and short-lived `RunnerLocationSample` only if justified by an approved purpose/retention policy. Prefer PostGIS geography/geometry with SRID and zone containment constraints. Store exact addresses and contact data as sensitive fields with access/retention controls. |
| Providers & catalog | `Provider` with subtype/capability records for vendor, grocery store, laundry provider, or gas station; `ProviderVerification` with status/evidence reference/expiry; `ProviderHours` and capacity. `CatalogItem`, `CatalogOption`, `Availability`, and versioned prices belong to a provider. Catalog IDs referenced by an accepted order must also have immutable line snapshots so later edits cannot alter the order. Laundry and gas records may exist in the model but activation is gated. |
| Inquiries & quotes | `Inquiry` scoped to buyer and provider/order; `InquiryMessage` with author and timestamps; `ProviderQuote` with version, currency, line details, expiry, issuer, and status; `QuoteApproval` by buyer. Price-bearing revisions require an explicit approval against the exact quote version. Chat messages cannot themselves amend an order. |
| Commercial request & workflows | `CommercialOrder` (buyer, service key, zone, timing, fulfillment mode, accepted terms, idempotency key, version); `OrderTransition` (from/to state, actor, reason, timestamp, request ID). `VendorSuborder` associates one provider with a parent order and its own confirmation/preparation state. Public MVP checkout is single-provider; retain parent/suborder shape without enabling multi-provider carts. `VendorOrderLineSnapshot` records item/options/quantity/unit price/tax/total at acceptance. |
| Typed service details | One detail record per order, selected by `service_key`: Food & Drinks (vendor/pickup-delivery/prep details); Groceries & Shops (unit/weight/substitution rules and inquiry linkage); Send Package (pickup/dropoff, size/weight band, declared contents category, recipient instruction); Custom Errand (task category, description, eligibility/review result and policy version); Gas Refill (station/provider, cylinder identifier/type/size/condition, requested quantity, confirmed quote, actual filled quantity, custody handoffs, receipt reference); Laundry (provider, item/service details and separate collection/return legs, deferred). Use a parent FK plus a uniqueness rule so the same order cannot acquire conflicting service detail types; require exactly one matching detail before an order becomes dispatchable (enforce with a deferred constraint trigger or an equivalent database-owned finalization operation). Do not store raw payment credentials or unnecessary identity documents here. |
| Pricing & scheduling | `PricingPolicy` immutable versions and effective windows; `FeeQuote` with issuer, expiry, currency, component amounts, policy version and exact inputs snapshot. Persist `ScheduledWindow` with UTC start/end plus IANA zone and requested local representation where needed for audit; constrain start < end and reject overlapping active windows per resource only where the business rule truly requires exclusivity. Schedule is a promise window, not a runner reservation. |
| Fulfillment & dispatch | `FulfillmentJob` (order, leg/purpose, pickup/dropoff references, service eligibility, status/version); `DispatchRequest` (mode, criteria/policy version, expiry); `DispatchOffer` (job, runner, offer status/expiry); `RunnerAssignment` (job, runner, provisional/confirmed/released/completed, timestamps). `JobHandover` stores proof type and protected proof reference, not plaintext PIN. Each package, gas, or laundry custody leg is independently trackable. |
| Payments | `PaymentIntent` (order, amount/currency, capture policy/state, idempotency key); `PaymentAllocation` (intent allocated to vendor/platform/tax/runner obligations); `ProviderPaymentEvent` (provider event ID, verified signature result, provider reference, event time, payload digest/redacted normalized data, processing state); `Refund` and `RefundAttempt` (source payment, amount, destination, reason, provider status/ref); `SettlementBatch` / `SettlementLine` for provider reports. Preserve provider IDs with unique constraints scoped to provider/account. |
| Double-entry accounting | `LedgerAccount` (account class, currency, owner/account scope where applicable, control-account designation); `JournalTransaction` (business source, idempotency key, effective/recorded time, status); `JournalPosting` (account, debit/credit side or signed amount, currency, amount). Every posted transaction must balance to zero per currency and have at least two non-zero postings. Posted journals are immutable; corrections use reversing/new journals. Validate balance at posting boundary inside the database (e.g. a database-owned posting operation plus deferred constraint trigger); do not rely only on application arithmetic. Unposted drafts are not wallet balances. |
| Buyer credits & runner payables | Buyer credits use distinct `BuyerCreditAccount`/credit lots and `BuyerCreditEntry` backed by dedicated liability ledger accounts; these are deployment-gated until legal/provider approval. Runner obligations use `RunnerPayableAccount`/`RunnerEarning` and dedicated runner-payable ledger accounts. Enforce account class and owner-type consistency, and prohibit cross-class postings/redemptions. Neither account stores an editable balance; balances are derived from posted entries, optionally through rebuildable read models. Refund-to-source remains a `Refund`; it must not silently become buyer credit. A buyer-credit refund path, if approved, is an explicit separate destination entry. |
| Runner earnings & payout | `RunnerEarning` references a verified completed fulfillment, runner, policy version, gross amount/currency, and hold/availability status. `Tip` is separate from the base earning and points to its source payment and assigned runner; define reversal/dispute handling. `Payout` requests amount/currency and provider account reference; `PayoutAttempt` stores provider reference, idempotency key, status and verified result. Never store raw bank credentials; retain a provider token/reference and masked display details only. Failed/unknown payouts remain liabilities until reconciled; reversal adds new ledger entries rather than deleting history. |
| Disputes, operations & communication | `Dispute` (order/payment/fulfillment reference, category, status, resolution); `EvidenceReference` (private object-storage key, classification and retention); `SupportCase`; `OperationsAction` with actor, permission, reason, before/after reference and timestamp. `Notification` records delivery intent/status but is not authoritative order/payment state. |
| Async & audit | `OutboxMessage` written in the same transaction as its domain transition, with unique event ID, aggregate/version, type, safe payload reference, availability and delivery state; `JobAttempt` with retry schedule and error classification. `AuditRecord` records privileged access and mutations without duplicating secrets or exact location data. Retention and redaction policies apply independently to jobs, audit and personal data. |

## Database-enforced integrity requirements

These are proposed non-negotiable invariants, even though the final physical schema is TBD:

1. IDs are primary keys; all relationships use foreign keys with deliberate delete behavior. Financial, accepted-order, quote, dispatch, audit, and handover history must not cascade-delete with an account or provider. Use deactivation/anonymization or restricted deletion instead.
2. Required ownership, currency, amounts, timestamps, state/version, and idempotency/provider keys are `NOT NULL` where the record is actionable. Use `CHECK` constraints for positive/non-negative amounts, start-before-end, allowed enum/state values, and coherent terminal timestamps.
3. Use unique constraints for account identity, provider-scoped external references, quote version per inquiry/order, event ID per PSP account, idempotency scope/key, and a single active dispatch winner per fulfillment job. For the last rule, use a partial unique index over active/provisional/confirmed assignment states (or equivalent serialization plus a database constraint). Acceptance is compare-and-set against the expected job/offer version in one transaction.
4. Keep parent/order service type and typed detail type consistent. A database constraint trigger or controlled finalization operation should prevent an actionable order with missing or conflicting service details; application checks alone are insufficient.
5. Ensure money never crosses currencies inside one balanced journal transaction. A database posting boundary checks total debits equal total credits by currency before marking a journal posted. Disallow mutation/deletion of posted entries through privileges and a database trigger; use reversal journals.
6. Prevent duplicate completed earnings for one fulfillment/runner/policy basis and duplicate tip settlement for one source tip. Prevent payout amount from exceeding the runner’s eligible payable amount at the payout reservation boundary; serialize reservations or use an atomic account/version lock plus ledger postings.
7. Enforce state changes through allowed transitions (e.g. transition table plus database-owned command boundary/trigger for critical state families), actor/resource foreign keys, and monotonic aggregate versions. Cross-module FK relations are okay; cross-module direct updates are not.
8. Quote and policy snapshots are immutable after buyer acceptance. Any revision creates a new version; approvals FK to the exact version and cannot approve expired/replaced quotes.
9. Gas jobs require an active verified gas provider and a separately approved gas-capable runner/transport authorization at assignment time. Runner signup interest alone is not eligibility. Service activation is a server-controlled, versioned gate; the DB should reject gas assignment when the approval/activation references are absent or expired.
10. For actual refill quantity: record requested quantity, provider-confirmed quote quantity/price basis, measured actual quantity, receipt reference, and final amount as distinct facts. Do not overwrite the quote. If price is exact, constrain final charge to the accepted quote. If price varies by actual weight, require a buyer-authorized maximum and constrain final capture to that ceiling; otherwise require a new buyer approval before charging. This policy is unresolved and must be decided before Gas activation.
11. Soft-delete or redact personal data only under a documented retention policy; never cascade-remove the financial evidence needed for reconciliation, disputes, and legal retention.

Some cross-row invariants (balanced journal totals, exact-one typed detail, and state transition legality) are not expressible as simple row `CHECK`s. Put them at a database-owned posting/finalization boundary with deferred constraint triggers or equivalent transactional database enforcement; clearly document any invariant that PostgreSQL cannot enforce declaratively. Do not imply a foreign key or application transaction alone proves it.

## Wallet and financial source-of-truth rules

The buyer and runner navigation may both link to “Wallet,” but their backing account classes and ledger paths remain strictly separate:

- Buyer experience: source-refund history/status first. Buyer credit balance and redemption are unavailable unless the legal/provider gate is approved. No top-ups, transfers, or withdrawals in the MVP. A refund to the original method is represented as a provider refund obligation/status and reconciled against the PSP; it is never credited to the buyer-credit subledger by default.
- Runner experience: pending and available earning obligations, tips, payout requests/attempts, completed payouts, and reconciliation status. “Available” means due under the approved settlement policy, not that funds are held in an unrestricted QuickErrand account. Payout is marked settled only on authoritative provider/bank evidence.
- The accounting ledger is the authority for obligations and allocation. PSP and bank records are external evidence reconciled to it. A displayed balance is a derived projection of posted ledger entries, not a mutable field and not proof of segregated funds or a regulated wallet.
- Credits, vendor payable, runner payable, platform revenue, PSP clearing, refund liability, and cash/bank control accounts must be distinct ledger account classes. Enforce compatible owner/class mappings at posting. Do not use one generic “wallet balance” account for both buyer credits and runner funds.
- Every charge, capture, fee, allocation, tip, earning, refund, payout, reversal, and adjustment carries a stable source/business ID and idempotency key. A duplicate webhook or retry cannot create a second posting. Reconciliation exceptions are first-class records with owner, age, severity and resolution audit.

This is a proposed accounting model, not a claim that QuickErrand may legally hold customer value or that a provider supports a particular split, authorization, capture, refund, or payout flow. Obtain Nigerian payments/legal review and provider confirmation before enabling buyer credits, live money movement, settlement, or payouts.

## Transaction boundaries and failure recovery

Align physical transaction boundaries with [Order and Payment Workflows](order-workflows.md):

1. **Request/quote acceptance:** persist request revision, immutable snapshots, quote approval, aggregate version, transition history, and outbox event atomically. Do not invoke external services inside the DB transaction.
2. **Dispatch acceptance:** in one DB transaction, compare expected job/offer state and version, acquire the one-winner assignment constraint, expire competing offers, and write the dispatch event. A lost race returns the current assignment; it cannot create a second winner.
3. **Payment calls:** persist an idempotent provider operation intent and outbox record; call PSP separately; process signed webhook or provider query idempotently; store raw provider payload only if justified, otherwise keep a digest and normalized fields. On timeout, reconcile before retrying a potentially non-idempotent operation.
4. **Capture vs vendor preparation:** for delivery, capture only after authoritative authorization and provisional runner acceptance, then confirm assignment and tell vendor to prepare only after verified capture. For pickup, capture after vendor confirmation and buyer approval, with no dispatch record. A failed capture releases provisional assignment. If PSP capabilities force a different order, document an ADR and customer remedy before launch.
5. **Refund/payout/settlement:** create an obligation/attempt record and corresponding ledger postings according to whether the instruction is pending or settled; use provider event/query evidence to transition to settled. Failed/uncertain outcomes stay visible and retry/reconcile safely; do not erase or blindly repeat. Refund-to-source and any legally enabled credit destination are distinct flows.
6. **Scheduled request:** store requested window, timezone, revalidation cutoff, and durable scheduled job. Job claim and state transition are atomic/idempotent; handler rereads current order/provider/capacity/payment state before dispatch. Long-lived payment authorization is not assumed. The scheduled job is a trigger, not a guarantee that capacity remains available.
7. **Gas actual amount:** quote, maximum authorization, actual measured quantity, final charge/refund delta, proof, and custody events need explicit linked records. Capture/refund adjustments follow the chosen policy; a job retry must not duplicate the adjustment.

## Query-driven index recommendations

These are index candidates tied to expected access patterns, not performance guarantees. Validate against representative data and actual `EXPLAIN (ANALYZE, BUFFERS)` plans before retaining each index; account for write/storage cost and remove unused candidates.

| Candidate index | Query it is intended to support |
|---|---|
| GiST on active `ServiceZone` boundary and GiST on runner presence geography | Zone containment and nearest/fresh eligible runners for dispatch. Include time/status filtering in a separate B-tree or use a carefully measured composite strategy. |
| B-tree `(buyer_id, created_at DESC, id)` on commercial orders | Buyer order history, newest first, with stable pagination. |
| B-tree `(provider_id, status, scheduled_window_start)` on vendor suborders/orders | Vendor inbox for actionable requests and upcoming confirmed work. |
| B-tree `(fulfillment_job_id, status, expires_at)` on offers; partial unique active assignment by `fulfillment_job_id` | Dispatch offer expiry/active-offer retrieval and enforcement that a job has at most one active winner. |
| B-tree `(status, available_at, id)` on outbox/job work, plus unique event/idempotency keys | Workers claim pending messages/jobs efficiently and safely deduplicate retries. Validate locking/claim query plan and contention. |
| Unique `(provider_id, provider_account_ref, provider_event_id)`; B-tree `(payment_intent_id, recorded_at)` | Webhook deduplication and payment-event history/reconciliation. |
| B-tree `(account_id, created_at DESC, id)` for buyer refund/credit history and separate `(runner_id, status, created_at DESC)` for earnings/payout views | Wallet history queries while keeping buyer-credit and runner-payable reads separated by ownership/type. Ledger statements may need `(ledger_account_id, posted_at, id)` and periodic derived projections after measuring. |
| B-tree `(provider_id, effective_from, effective_to)` or version lookup key for policy/catalog records | Resolve currently effective catalog/rate/verification version; exact shape depends on temporal query pattern. |
| B-tree `(scheduled_window_start, status)` on scheduled work | Operations’ near-term revalidation/dispatch sweep. Durable job table may be the primary claim index instead; avoid duplicating without plan evidence. |

Do not add indexes merely because a column is searchable in theory. Spatial, status, owner, time, and idempotency indexes should be validated against the actual query and data distribution. No query plans have been run for this proposal.

## Privacy and access boundaries

- Role grants are scoped; a user role does not imply access to every row of that type. Every query and write is resource-scoped, with explicit buyer/provider/runner ownership.
- Consider PostgreSQL row-level security as defense in depth only after the app’s connection-pooling and transaction-local identity model are understood; it does not replace service authorization. Apply least-privilege database roles and separate migration/worker/API credentials.
- Exact addresses, phone numbers, identity verification, proof artifacts, and location samples are sensitive. Minimize collection, encrypt/protect sensitive fields and object storage, audit privileged reads, and enforce retention/deletion workflows. Avoid logging these values or indexing raw PII unless a specific access pattern demands it.
- Store provider account tokens/references, never raw card or bank credentials. Keep secrets outside the database/repository; redact PSP payloads and logs.

## Decisions still required before physical schema design

1. Final service activation list: five intended MVP services with Gas gated, versus four orderable services plus Gas activation later. The schema can represent all six, but activation must be explicit and Gas assignment blocked until approved. Laundry is later phase.
2. Selected PSP and its authorization/capture windows, split settlement, payout, refund, reversal, webhook and reconciliation capabilities/contract.
3. Ledger/accounting policy: chart of accounts, accounting basis, vendor settlement timing, runner payable availability/hold period, processing-fee allocation, tax treatment and tip reversals—approved by finance/accounting and counsel.
4. Whether and how restricted buyer credits are legally enabled; until then, no credit account can be funded or redeemed. Confirm refund-to-source support and customer disclosures.
5. Gas pricing when measured refill quantity differs from quote; authorized maximum, buyer approval, provider responsibility and custody evidence.
6. Exact runner/vendor/provider roles and scoped permissions, identity/age/verification evidence, and separate gas capability/transport approvals.
7. Location precision, presence freshness, retention, address masking and proof-of-delivery retention.
8. Service-zone boundaries and whether overlapping zones, resource-exclusive schedule slots, or capacity reservations are required.
9. Data retention, legal hold, account deletion/anonymization, dispute evidence and financial record retention periods.
10. Which cross-row invariants are implemented with declarative constraints versus database-owned transactional procedures/triggers, and which require explicit operational controls.

Finalize these through ADRs and policy documents before physical schema/migrations. This proposal has not been validated against a live database, migration, or query plan.
