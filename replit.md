# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Baseball Stat Tracker (`artifacts/baseball-tracker`)
- **Type**: Expo mobile app
- **Preview path**: `/`
- **Description**: Mobile baseball at-bat tracker for live games
- **Storage**: AsyncStorage (no backend required)
- **Screens**:
  - `app/(tabs)/index.tsx` — Tracker (Hit/Out/Walk buttons + live stats)
  - `app/(tabs)/history.tsx` — History with season filter, delete, export, reset
  - `app/(tabs)/stats.tsx` — Lifetime stats + per-season breakdown
  - `app/(tabs)/games.tsx` — Per-game tracking with opponent teams
  - `app/paywall.tsx` — Subscription paywall (RevenueCat)
- **Context**: `context/AtBatContext.tsx` — global state with AsyncStorage persistence
- **Subscription**: `lib/revenuecat.tsx` — RevenueCat IAP context & hooks
  - Entitlement: `premium`
  - Product: `baseball_tracker_monthly` (monthly, $2.99)
  - Paywall shows on first launch; locked actions re-trigger it
  - Free trial: 5-day (configured in App Store Connect, not test store)
- **Components**: `ActionButton`, `StatCard`, `SeasonPicker`
- **Colors**: Dark navy theme (`constants/colors.ts`)
- **Feature gating**: Add/edit at-bats, add games, edit history — all gated behind `premium` entitlement

## RevenueCat Setup

- **Project ID**: `projb20a9109` (RevenueCat project "project-MkwrjOue")
- **App Store App ID**: `appa23513408e`
- **Play Store App ID**: `app0216f7dbae`
- **Entitlement**: `premium`
- **Offering**: `default` (current)
- **Package**: `$rc_monthly`
- **Seed script**: `pnpm --filter @workspace/scripts exec tsx src/seedRevenueCat.ts`
- **Note**: No test_store app — test store apps can only be auto-created via the RevenueCat dashboard. iOS API key is used as the dev/test key in Expo Go.
- **Note**: Web preview will show RC warning (iOS key invalid for web) — this is expected. App works correctly on iOS/Android.
- **Free trial**: Not testable in the test store; configure in App Store Connect for production. The paywall UI already displays trial text from the package's `introPrice` metadata.

## Publishing Checklist (when ready for App Store)

1. In RevenueCat dashboard, configure the 5-day free trial for `baseball_tracker_monthly` in App Store Connect
2. Enroll in Apple Small Business Program (15% commission instead of 30%) at https://developer.apple.com/app-store/small-business-program/enroll/
3. Add Privacy Policy URL (required for App Store submission)
4. Use Replit's Publishing pane to sync RevenueCat products to App Store Connect
