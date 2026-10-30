# Order, Payment, Dispatch, Scheduling, and Wallet Workflows

**Status:** Proposed state and sequencing model; no application workflow is implemented. See [scope](../product/mvp-scope.md), [user flows](../product/user-flows.md), [database design](database-design.md), and [API design](api-design.md).

## State ownership

Do not use one universal `order.status` to represent independent concerns. Maintain histories for:

- Commercial request/parent order and vendor suborders.
- Provider confirmation and buyer-approved quote revision.
- Payment authorization, capture, refund, chargeback, and provider settlement.
- Delivery job, runner offers, provisional acceptance, confirmed assignment, custody, and proof.
- Service-specific fulfillment (preparing/ready, task execution, package custody, gas station processing/return, later laundry collection/return).
- Buyer credits (only if approved), runner earnings/tips, payout batches, and disputes.

The customer-facing summary is derived. Each transition records actor/system, timestamp, reason, version, and correlation ID. Accepted order/task details and quotes are immutable snapshots.

## Vendor-backed Food & Drinks and Groceries

1. Buyer creates a cart/request with server-resolved product, quantity, modifier and quote snapshots; no client total is trusted. Public MVP defaults to one vendor per cart/order.
2. Vendor accepts, rejects, or proposes a versioned revision with confirmed availability/price/preparation or service window. A revision requires explicit buyer approval; chat text cannot change price.
3. Server issues an expiring, itemized quote: provider items, delivery, platform/service fees, tax/other approved charges, and optional zero-default tip.
4. Pickup path: buyer approves final quote, payment is captured/verified according to provider flow, then vendor is told to prepare. No delivery fee or runner.
5. Delivery path: vendor confirmation and buyer approval occur first; payment is authorized if supported; dispatch requests a provisional eligible runner acceptance based on selected mode. The runner is not sent to travel yet.
6. Once authorization and a valid provisional runner acceptance are verified, capture payment. Only after capture confirmation is assignment finalized and vendor preparation authorized. If capture fails, release provisional runner and keep vendor from preparing. If the PSP cannot support this sequencing under the marketplace contract, the alternate capture/refund policy must be approved before implementation.
7. Near readiness, reconfirm runner availability; dispatch toward pickup at readiness/lead time, not order submission. If runner fails, rematch; if impossible, offer only a genuinely valid pickup or cancellation/refund option.
8. Record pickup and delivery proof; completion creates runner earning and tip obligations. Reconcile vendor settlement and runner payout independently.

Food uses required variants and add-ons. Groceries add unit/size/stock rules, optional substitutions, and structured Ask Store quotes. Stale quotes or inventory are revalidated at checkout. No substitution or changed total without buyer approval.

## Standalone Send Package and Custom Errand

1. Collect service-specific details, supported locations, time window, package/task constraints, recipient, and terms. Run eligibility/prohibited-content checks before ordinary dispatch.
2. Custom errands use defined categories and review for ambiguous/high-risk instructions. Purchases route through an approved provider quote; runners never prefinance.
3. Server computes and snapshots fee, runner earnings quote, accepted rules, and cancellation policy. Buyer cannot set, bid, or negotiate the runner fee.
4. Buyer authorizes payment (or other PSP-supported booking flow); dispatch offers only to eligible runners. After verified acceptance, capture and confirm assignment under the approved provider sequencing. For unsupported authorization, specify prepayment plus automatic refund/reconciliation before public release.
5. Reveal precise pickup/dropoff/contact only when an eligible runner is assigned and the information is needed. Record pickup and completion proof (e.g. recipient PIN); handle unreachable recipient, failed pickup/delivery, wrong/prohibited contents, return/custody, and dispute under policy.
6. Complete only after verified fulfillment or an audited support resolution. Then create earning/tip obligations and reconcile payment/payout.

## Gas Refill (specialist and compliance-gated)

1. Service remains disabled until provider, station, transport, safety, insurance, campus, and applicable legal/regulatory gates have documented evidence and an accountable owner.
2. Runner signup may ask whether the applicant is interested in applying for gas work. This is an interest flag only; it does not grant eligibility. Standard runner approval does not imply gas qualification.
3. Buyer selects an approved station/provider, supplies cylinder capacity/type, number of cylinders, requested kilograms per cylinder, collection/return place and window. Provider checks station/route availability, cylinder compatibility/condition, safe quantity, and fulfillment method.
4. Quote distinguishes refill amount, specialist round-trip transport, fees, applicable charges, currency, and expiry. Provider confirms the quote and a specifically gas-eligible transport person/vehicle or station-run delivery.
5. Buyer approves the final quote and payment arrangement. If price depends on measured refill, use a provider-confirmed quote/max authorization with an explicit capture/refund rule; do not silently capture more than approved.
6. Track chain of custody: cylinder ID/description and condition, collection proof, station handoff, station inspection and rejection reason if any, actual fill weight and receipt, return handover, and buyer receipt confirmation.
7. Gas delivery assignment is filtered by separately approved gas eligibility; never broadcast to the ordinary runner pool. If no approved transport is available, do not proceed. Stop-work/escalation is required for leaks, unsafe cylinders, mismatches, incident, or unauthorized route.
8. Refund, rejected-cylinder, partial service, custody loss, incident, partner payout, and dispute policies must be defined before activation. Provider settlement and any qualified partner payout are separate ledger obligations.

This document does not decide whether an individual student/vehicle can legally or safely carry a cylinder. That is a Phase 0 approval gate.

## Runner assignment modes

- **Automatic (default):** hard eligibility checks first (verification, service capability, location freshness, capacity, transport, job/time constraints), then deterministic ranking for pickup ETA, workload, reliability and fairness.
- **Preferred runner:** buyer selection sends a provisional invitation, not a guarantee or instruction to travel. Default fallback asks buyer; automatic fallback only with explicit consent.
- **Open request:** bounded eligible pool, no precise dropoff before assignment, no bidding. First eligible acceptance wins with transactional compare-and-set/constraint; other offers close.
- **Provider-operated fulfillment:** specialist services may select their own approved team; record provider and accountable handler distinctly from an ordinary runner.

Offers carry unique attempt IDs, expiries, versioned earnings and idempotency. Stale/duplicate acceptance fails safely. Reassignment invalidates previous active ownership and prevents overlapping custody. Before pickup, rematch; after pickup, human-led recovery/handoff.

## ASAP and scheduled work

ASAP means earliest feasible service after the applicable provider, payment and dispatch conditions—not a guaranteed duration. Scheduled service is a disclosed window with a named timezone (`Africa/Lagos` for the initial region), represented as UTC instants plus timezone context.

At request, validate service/zone/provider hours and timing rules. Do not claim a runner is reserved unless an actual supported reservation exists. Do not hold an authorization for days unless the PSP allows it. A durable worker revalidates availability, route, payment readiness and runner supply at a configured cutoff, then starts dispatch near readiness. Failure leads to buyer-approved reschedule/alternative or cancellation/refund. Timers re-read current state and are safe under duplicate/late execution.

## Payments, ledger, buyer wallet, and runner wallet

QuickErrand is not assumed to be a bank, escrow holder, or e-money issuer. PSP allocation/split is not proof of settlement. Use an append-only balanced double-entry journal with separate control accounts for PSP clearing, vendor payable, runner payable, tips, QuickErrand fees, taxes, refunds, chargebacks, and approved credit liabilities. The authoritative accounting record must not be a mutable cached balance.

**Buyer Wallet:** shows refund history/destination/status. A refund goes to the original payment method where supported and policy requires; never convert all refunds into credits by default. Any buyer credit is a separate liability/product capability, disabled until counsel and PSP confirm the legal, contractual, safeguarding, redemption, expiry, and accounting model. No top-up, transfer, cash-out, or unrestricted withdrawal in MVP. If credits are approved, define how mixed credit/card tender unwinds on refund and prohibit cross-use with runner earnings.

**Runner Wallet:** read model over pending earnings, payable earnings, tips, payout initiated/succeeded/failed/reversed and history. Earned is not the same as available or paid. Define eligibility (verified job completion, dispute hold, provider settlement/payout policy) and avoid indefinite unexplained holds. Use approved payout rails. Pending or uncertain provider response is reconciled before retry. A failed/reversed payout remains a liability; post adjustment entries, do not delete.

Tips are separate, default zero, tied to the fulfilled job/runner, non-coercive, and not paid to a nonexistent assignment. If promising 100% to the runner, QuickErrand bears associated payment cost or explicitly obtains approval for a different disclosed policy.

## Cancellation, refunds, and failure compensation

Policies must be stage-specific and service-specific, disclosed before payment, and approved by buyer/vendor/runner agreements. Baseline:

| Point | Default handling to define/implement |
|---|---|
| Before provider acceptance/payment | Expire/cancel request; release any quote/slot, no refund entry |
| Authorized, not captured | Void authorization and release provisional dispatch |
| Captured, work not started | Apply published cancellation terms; issue provider refund/credit only as selected and approved |
| Vendor preparation/task execution started or runner en route | Support applies stage policy and compensation; audit the decision |
| Goods/package/cylinder in custody | No automatic full refund/completion; support-led safe return/recovery and dispute |
| Scheduled revalidation fails before dispatch | Notify; buyer-approved alternative/reschedule or cancel/refund |
| Refund/payout pending or failed | Show accurate processing state, retry idempotently, reconcile provider; do not report settled |

Partial refunds, partial grocery adjustments, multi-leg service recovery, rejected gas cylinders, chargebacks and payout reversals require explicit ledger mapping. Never edit historical postings; use new balanced reversals/adjustments and reason-coded audit entries.

## Transaction boundaries and recovery

1. A database transaction persists domain transition plus outbox intent.
2. Runner acceptance is an atomic compare-and-set; DB uniqueness/constraints enforce at most one active winner.
3. PSP authorization/capture/refund and payout occur outside DB transactions, with stable idempotency/provider references and authoritative webhook/query verification.
4. Ledger postings are balanced, append-only, unique by economic event/idempotency key; refunds and corrections are new postings.
5. Durable jobs have claim/lease, retries/backoff, dead-letter/operator alert and state recheck. Duplicate/out-of-order webhooks and jobs are harmless.
6. Regular reconciliation compares expected checkout/allocation/ledger obligations to PSP transactions, settlement reports, payout results and bank statements. Discrepancies surface to Finance Ops; no silent balancing adjustment.
