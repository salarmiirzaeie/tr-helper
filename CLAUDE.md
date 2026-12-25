# CLAUDE.md

Rules for every task in this project. Read them before planning or writing code.
Reply to the user in Persian. Code, identifiers, comments and commit messages are in English.

## Product

A Persian trading journal and risk-management app for traders in Iran (crypto, gold/FX, Iranian stock market).
Distributed on Cafe Bazaar and Myket. Built with React Native.

**In scope:** trade journal, performance analytics, position-size/risk/fee calculators, price alerts, portfolio tracking.

**Out of scope. Do not add without the user's explicit decision:**
- Buy/sell signals, price predictions, or investment advice
- Order execution, wallets, custody, or exchange accounts with trade or withdraw permission
- Forex broker promotion, betting-like mechanics, or profit promises

Crypto is one asset category, not the identity of the app.

## Stack

- Expo (dev build, not Expo Go) + TypeScript in `strict` mode
- expo-router, Zustand (client state), TanStack Query (server state)
- expo-sqlite with versioned migrations
- zod for validating all external and imported data
- A decimal library (e.g. decimal.js) for money and quantity math
- Jest + React Native Testing Library

Do not add a dependency without stating why, its size impact, and whether it works without Google Play Services.

## Architecture

Feature-first with inward-pointing dependencies:

```
src/
  app/                 routes only, no logic
  features/<name>/
    domain/            entities and pure calculations, no React or IO
    data/              repositories, SQL, API clients
    ui/                screens, components, hooks
    index.ts           public API of the feature
  shared/              ui kit, theme, i18n, utils
  platform/            payments, notifications, analytics, storage adapters
```

- `ui -> domain <- data`. `domain` imports nothing from the other layers.
- Features import each other only through `index.ts`.
- Store-specific code (Bazaar, Myket) lives only in `platform/`, behind one interface, selected by build flavor.

## Design principles

- **SOLID:** one reason to change per module; extend by adding implementations, not by branching on type; implementations are interchangeable; small focused interfaces; depend on abstractions at IO boundaries (DB, network, payments, notifications).
- **DRY:** one source of truth for each business rule and formula. Extract on the third repetition. Do not merge code that only looks alike.
- **KISS / YAGNI:** the simplest solution that meets the current need. No speculative layers, options or generic frameworks. This wins over pattern purity.
- Composition over inheritance. Separation of concerns. Make illegal states unrepresentable with types.

## Clean code

- Names say intent; no unexplained abbreviations or magic numbers.
- Small functions and components. Split a file when it holds more than one responsibility.
- No `any`, no `@ts-ignore` without a comment giving the reason.
- Handle errors explicitly; never swallow them. Show the user a Persian message with a way to recover.
- Comments explain why, not what.
- Follow the patterns already in the codebase. No unrelated refactors inside a task.

## Money and data correctness

- Never use floating point for money, price or quantity. Store as decimal strings or scaled integers.
- Every amount carries its currency (IRT, IRR, USD, USDT). Never convert without an explicit, timestamped rate.
- Store timestamps in UTC; display in the Jalali calendar and Tehran time.
- Fees are part of every P/L calculation.
- Never lose user data: migrations are forward-only and tested, destructive actions need confirmation or undo, backup and restore include images.

## Performance

- Offline-first: journal and calculators work with no network.
- Targets on a low-end Android phone: cold start under 2.5 s, 60 fps scrolling, no visible input lag.
- Virtualized lists (FlashList) for trades. Paginate and aggregate in SQL, not in JS.
- Measure before memoizing or optimizing.
- Compress stored images. Watch APK size; ship per-ABI builds.
- Cache prices, show their age, and poll only while needed. Spare mobile data and battery.

## UI / UX

- RTL and Persian first. Persian digits for display; accept Persian, Arabic and Latin digits as input.
- Keep charts and numeric values readable inside RTL (isolate LTR runs).
- Design tokens only for color, spacing and type; no hardcoded values. Dark and light themes.
- Recording a trade takes as few taps as possible: smart defaults, remembered values, optional details collapsed.
- Every screen has loading, empty, error and offline states.
- Touch targets at least 48dp, sufficient contrast, screen-reader labels, font scaling respected.
- Profit and loss are never shown by color alone.

## Business

- Each feature must serve acquisition, retention or revenue. Say which one when proposing it.
- Ship small, get real user feedback, then expand.
- Freemium: core journaling and calculators stay free and useful; advanced analytics and higher limits are paid.
- Never lock the user's own data or its export behind a paywall.
- All purchases go through the store's own billing. No links to outside payment. Same price on every store.
- Entitlements are checked in one place and keep working offline for paying users.
- No dark patterns. No ads in paid tier; no advertising through notifications.
- Competitors to beat on reliability: they draw complaints about crashes, missing fee entry, lost images and tedious tag entry.

## Security and privacy

- Collect the minimum. Journal data stays on the device unless the user opts in.
- No secrets in the app bundle or repository; keys stay on the server.
- Keep tokens in secure storage. No personal or financial data in logs or analytics.

## Legal

Store and Iranian legal rules change and are not fully verified (Cafe Bazaar's rules could not be read as of 2026-12-25).
Check current rules before release and before any feature touching crypto, ads, payments or permissions.

## Working process

1. Before a non-trivial task, state a short plan and which rules above affect it.
2. Ask only when the decision is the user's (product, money, legal, irreversible).
3. Write tests for every domain calculation, migration and entitlement rule, including edge cases.
4. Before calling a task done: type check, lint and tests pass, and UI changes are checked in RTL. Report anything that was not run.
5. If a rule here conflicts with the task or is wrong, say so and propose the change instead of silently ignoring it.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Token efficiency

- Locate code with graphify first, then read only the lines needed.
- Do not read `node_modules/`, lock files or build output unless the task is about them.
- Trim long command output (`tail`, `--quiet`); do not reprint file contents in replies.
- No subagents unless the user asks or a web page has to be read.
- Keep this file short. Put long reference material in `docs/` and link to it.

## Expo

Before using an Expo or React Native API, read `AGENTS.md`: check the docs for the installed SDK version.
