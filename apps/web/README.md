# QuickErrand web

Frontend-only QuickErrand prototype built with Next.js App Router, TypeScript
and Tailwind CSS. It now includes Buyer, Runner, Vendor and Operations/Admin
workspaces backed by simulated client-side data. It does not contain a backend,
database, real authentication, payments, payouts, dispatch, or live location.

Run commands from the repository root:

```bash
pnpm dev:web
pnpm typecheck:web
pnpm lint:web
pnpm test:web
pnpm build:web
```

Feature UI lives in `src/features`, reusable components in `src/components`, and
backend-replaceable data contracts in `src/lib`. See
[`docs/development/frontend-progress.md`](../../docs/development/frontend-progress.md)
for the current phase checklist and verification evidence. The legacy `mockup/`
directory is reference-only and is never imported at runtime.
