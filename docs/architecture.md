# Application architecture

Dossier is one Next.js application with feature-oriented UI modules and a dedicated server layer. Public page paths and API endpoints are defined in `src/app/`. Moving implementation files does not change those URLs.

## Folder ownership

| Location                          | Responsibility                                                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                        | Next.js pages, layouts, API route handlers, metadata routes, and global styles. Compose features and call server services here. |
| `src/features/portfolio/`         | Home page composition, biography, experience, skills, and DevOps display.                                                       |
| `src/features/case-studies/`      | Selected work, case-study rendering/parsing, project types, and fallback project data.                                          |
| `src/features/engineering-notes/` | Article lists, article rendering, table of contents, and article types.                                                         |
| `src/features/credentials/`       | Credential registry and previews, validation schemas, and display utilities.                                                    |
| `src/features/contact/`           | Contact UI, form hook, request schemas, and contact configuration.                                                              |
| `src/features/resume/`            | Resume viewer, PDF component, and resume keywords.                                                                              |
| `src/components/`                 | Shared UI primitives, layout/navigation, syntax highlighting, SEO components, and technology badges.                            |
| `src/config/`                     | Shared site identity, profile information, and local font configuration.                                                        |
| `src/hooks/`                      | Reusable UI hooks for scrolling and animation.                                                                                  |
| `src/lib/`                        | Shared utilities, SEO builders, technology definitions, logging, sanitization, and client/edge security helpers.                |
| `src/types/`                      | Shared UI types and third-party declaration files. Domain types live in their feature.                                          |
| `src/server/`                     | Database, repositories, services, request readers, authorization, rate limiting, and object storage.                            |
| `src/tests/`                      | Shared test setup and integration tests that span modules.                                                                      |
| `scripts/db/`                     | Explicit database seed operations.                                                                                              |
| `migrations/`                     | Drizzle SQL migrations and migration metadata.                                                                                  |
| `public/`                         | Public assets and discovery files served without imports.                                                                       |

Within a feature, create `components/`, `hooks/`, `data/`, `lib/`, or `types/` only when needed. Small feature configuration and schema files can live directly in the feature directory. Do not create empty layers for symmetry.

## Dependency boundaries

- Routes compose UI from features and shared components. Keep database queries and external service calls in the server layer.
- Features can use shared components, hooks, configuration, and utilities. A composition component such as `HomePageShell` may compose other features explicitly.
- Shared runtime modules should not import feature implementations. Type-only domain references, such as a project type used by structured-data builders, are erased at build time.
- Feature directories contain both Server and Client Components. Preserve `"use client"` at interactive entry points and use direct imports so a broad barrel does not accidentally join server and browser dependencies.
- Database, storage, email, and authorization modules remain under `src/server/` with `import "server-only"`. Only Server Components and server entry points may import those modules at runtime.
- Server services may use a feature's pure schemas, configuration, data, and types. They must not import feature UI or browser hooks.
- Client components may use `import type` for inferred database record shapes; they must never import the database client or repository functions at runtime.
- Use `@/` imports across folders and short relative imports for siblings. Preserve literal paths in `next/dynamic` calls so Next.js can split those components into separate bundles.

## Backend flow

API route handlers in `src/app/api/` apply HTTP concerns and delegate to `src/server/services/`, `src/server/repositories/`, or shared server helpers. Repositories access the Drizzle database client in `src/server/db/`. Storage and email integrations live under `src/server/storage/` and `src/server/services/email/`.

Keep authorization, CSRF validation, size limits, sanitization, and rate limiting at their existing boundaries. Schema changes belong in explicit migrations rather than request handlers. The folder organization does not change production configuration or external services.

## Placement examples

- A contact form field: update `src/features/contact/components/ContactFormCard.tsx` and `src/features/contact/schemas.ts`; update the contact service if submission behavior changes.
- An article display change: use `src/features/engineering-notes/components/`; article persistence belongs in `src/server/repositories/engineering-notes.ts` and cached page loaders in `src/server/repositories/articles.ts`.
- A reusable button: use `src/components/ui/`.
- A site title or canonical URL change: update `src/config/site.ts`, then synchronize `public/llms.txt` and `public/seo.txt`.
- A database schema change: update `src/server/db/schema.ts` and generate/review the corresponding migration.

## Tests and validation

Keep unit tests beside the module they cover, using `*.test.ts` or `*.test.tsx`. Integration tests spanning security, repositories, schemas, or storage live in `src/tests/integration/`. Vitest discovers both through `src/**/*.test.{ts,tsx}` and uses `src/tests/setup.ts` to mock server-only guards and configure DOM assertions.

Run `npm run check` for lint, type checking, formatting, and tests. `SKIP_DB_BUILD=true npm run build` checks production compilation without database access, but it does not validate live data or email/storage delivery and can render fallback content. Use a database-connected build for deployment.

Database commands retain their npm names. `npm run db:seed:case-studies` runs `scripts/db/seed-case-studies.ts`; its optional full-content input is `src/features/case-studies/data/case-studies-full.json`. Metadata-only input is rejected by that script to avoid overwriting published bodies. No seed or migration command is part of routine validation.
