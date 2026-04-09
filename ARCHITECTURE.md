# ARCHITECTURE

## Scope and assumptions
- This document is a pre-implementation architecture plan only.
- `PRD.md` was not present in the repository at planning time, so this architecture is based on the requested feature list and explicit placeholders where PRD-specific constraints should be applied later.

## Monorepo architecture
Recommended workspace layout:

```text
Friendship-App/
  apps/
    web/                # Next.js web + PWA
    desktop/            # Tauri shell + shared web UI build
    ios-mockup/         # SwiftUI prototype (non-production backend assumptions)
  packages/
    core-domain/        # domain models, validation, use-cases
    ui/                 # shared design system + primitives
    data-access/        # Supabase adapters + repositories
    crypto/             # encryption helpers and key handling interfaces
    notifications/      # notification abstraction (web + desktop)
    i18n/               # locale catalogs and i18n helpers
    config/             # eslint/tsconfig/tailwind/shared tooling
  infra/
    supabase/           # migrations, policies, seed data
    deployment/         # IaC/templates for app and edge deployment
  docs/
    ARCHITECTURE.md
    TASKS.md
    DECISIONS.md
```

## Shared code boundaries
- `packages/core-domain`: pure business logic, no UI framework imports, no direct network calls.
- `packages/data-access`: implementations of repository interfaces; depends on Supabase SDK.
- `packages/ui`: reusable components and tokens, framework-adapted wrappers where needed.
- `packages/crypto`: encryption/decryption primitives and key lifecycle interfaces only.
- `packages/notifications`: cross-platform notification API contracts and adapters.
- Boundary rule: app layers (`apps/*`) can import packages; packages cannot import app code.

## Web app architecture
- Framework: Next.js (App Router) with TypeScript.
- Layers:
  - Presentation: route segments, server/client components.
  - Application: domain use-cases from `core-domain`.
  - Infrastructure: Supabase client adapters from `data-access`.
- State strategy:
  - Server state via fetch/Supabase query hooks.
  - UI state local to components; global only for auth/session and app settings.
- Security:
  - Use server actions/API routes for privileged operations.
  - Enforce row-level security at Supabase layer.

## Desktop app architecture (Tauri)
- Tauri app wraps the shared web UI bundle.
- Rust side responsibilities:
  - Native notification bridge.
  - Secure local key storage hooks (OS keychain via Tauri plugins).
  - Optional background tasks/scheduler not possible in web-only runtime.
- JS/TS side responsibilities:
  - Reuse `packages/*` domain, data, UI logic.
  - Feature flags to swap web notification APIs for Tauri adapters.

## iOS mockup architecture
- SwiftUI-only mockup app focused on UX validation.
- Data mode:
  - Default: local mocked repositories mirroring domain contracts.
  - Optional: read-only Supabase integration for parity demos.
- No production-grade mobile backend commitments in this phase.

## Supabase integration approach
- Supabase services:
  - Auth for identity/session.
  - Postgres with Row Level Security (RLS).
  - Realtime for collaborative/notification events (if required by PRD).
  - Storage for user-uploaded assets.
- Access pattern:
  - Define repository interfaces in `core-domain`.
  - Implement in `data-access/supabase`.
  - Centralize query typing via generated types.
- Security:
  - RLS policies as primary data authorization layer.
  - Service role keys restricted to server-only contexts.

## Auth model
- Provider baseline: Supabase Auth (email magic link + OAuth providers configurable).
- Session model:
  - Web: secure cookies/session tokens managed by Supabase helpers.
  - Desktop: token persistence in OS secure storage via Tauri plugin.
- Authorization:
  - Role claims + RLS policy checks.
  - Fine-grained permissions encoded at row/object scope.

## Notification architecture (web + desktop)
- Shared abstraction in `packages/notifications`:
  - `requestPermission()`
  - `schedule()`
  - `sendImmediate()`
  - `subscribeTopic()`
- Web:
  - Push API + Service Worker for background notifications.
  - Fallback to in-app toasts when push unsupported.
- Desktop:
  - Tauri native notification APIs.
  - Optional background scheduler for timed reminders.
- Event source:
  - Supabase Realtime or server-side event dispatcher emits user-targeted events.

## Encryption strategy for notes and interaction logs
- Goal: protect sensitive user content at rest and in transit.
- In transit: TLS everywhere.
- At rest (application-level):
  - Encrypt note/log payloads client-side before persistence.
  - Use envelope encryption: per-item data key + user master key.
  - User master key derived from credential-based secret and stored via secure keychain mechanisms where available.
- Metadata strategy:
  - Keep minimal plaintext metadata required for indexing/filtering.
  - Avoid storing searchable plaintext for sensitive fields unless explicitly required.
- Rotation and recovery:
  - Key versioning in encrypted payload headers.
  - Recovery flow defined later from PRD/compliance requirements.

## i18n strategy
- Library: message-catalog based i18n shared through `packages/i18n`.
- Locale handling:
  - Default locale fallback (e.g., `en-US`).
  - Per-user persisted locale preference.
- Content handling:
  - UI strings fully localized.
  - User-generated content never auto-translated unless explicit opt-in.
- Build/runtime:
  - Static extraction of translation keys.
  - Lazy-load locale bundles.

## PWA/offline strategy
- Web app as installable PWA:
  - Manifest + service worker caching shell assets.
  - Offline-first for read-only views of recently synced data.
- Sync model:
  - Local queue for write intents while offline.
  - Conflict resolution strategy: last-write-wins baseline, upgradeable per entity.
- Desktop:
  - Local cache backed by filesystem/embedded DB optional for stronger offline support.

## Subscription gating strategy
- Entitlement model:
  - `free`, `pro`, `team` (placeholder tiers pending PRD).
  - Entitlements resolved server-side and mirrored client-side for UX.
- Gate enforcement:
  - UI gating in app layer.
  - Hard enforcement in server/domain layer to prevent bypass.
- Billing integration placeholder:
  - Web checkout provider TBD.
  - Entitlement sync job/webhooks update Supabase profile/entitlement tables.

## Deployment architecture
- Web:
  - Deploy Next.js app to managed platform (e.g., Vercel or equivalent).
  - Environment-separated deployments: dev/staging/prod.
- Supabase:
  - Dedicated project per environment.
  - Migrations managed in `infra/supabase` and applied via CI.
- Desktop:
  - CI builds signed Tauri binaries for macOS/Windows/Linux.
  - Auto-update channel separated by environment.
- iOS mockup:
  - TestFlight/internal distribution only in this phase.
- CI/CD:
  - Monorepo pipelines: lint/test/build per package, then app deploy/build jobs.
