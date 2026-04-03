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
- **Context**: `context/AtBatContext.tsx` — global state with AsyncStorage persistence
- **Components**: `ActionButton`, `StatCard`, `SeasonPicker`
- **Colors**: Dark navy theme (`constants/colors.ts`)
