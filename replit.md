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

## Pothole Reporter (artifacts/pothole-reporter + artifacts/api-server)

Full-stack web app where citizens submit pothole reports (photo + GPS + description), an AI vision model verifies them, and admins manage status.

- **Auth**: Replit Auth (OpenID Connect) via cookie sessions. First user to sign in is auto-promoted to `admin`; subsequent users default to `user`. Role is set on session at login.
- **Storage**: Replit Object Storage. Photos uploaded via presigned URL flow (`/api/storage/uploads/request-url`), served back via `/api/storage/objects/...`.
- **AI verification**: `lib/integrations-anthropic-ai` (`claude-sonnet-4-5`) inspects each uploaded photo. If `confidence ≥ 0.5` the report's status auto-promotes from `Uploaded` to `Verified`. Notes/severity stored on the report.
- **DB schema** (`lib/db/src/schema`): `users` (with `role`), `reports` (id, userId FK, imageUrl, latitude, longitude, description, status, aiDetected, aiConfidence, aiNotes, createdAt). Push with `pnpm --filter @workspace/db run push`.
- **API contract** (`lib/api-spec/openapi.yaml`): public `/api/reports/feed` (verified only), authed `/api/reports`, `/api/reports/my`, `/api/reports/stats`, admin-only `/api/admin/reports`, `/api/admin/reports/:id/status`, `/api/admin/stats`. Regenerate hooks: `pnpm --filter @workspace/api-spec run codegen`.
- **Frontend** (`artifacts/pothole-reporter`): React 19 + Vite + Tailwind 4 + shadcn + wouter + TanStack Query. Pages: `/` Landing (public, with feed), `/dashboard` (user's reports + stats), `/report` (photo + Leaflet `MapPicker` + description), `/admin` (table with status select + filter tabs + stats).
- **Theme**: Teal primary (`hsl(173 80% 28%)`), card-based layout. Status colors per `StatusBadge` component.
- **Statuses**: `Uploaded` → `Verified` → `In Progress` → `Completed`, plus `Rejected`. AI promotes `Uploaded` → `Verified`; admins handle the rest.
