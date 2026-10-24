# Agent guide for Dossier

Dossier is Tushar Kanti Dey's portfolio, engineering notes, case-study archive, and credential registry. This file provides repository guidance for coding agents. Start with `README.md` for setup and `package.json` for the current scripts and dependency versions.

## Stack and structure

- Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS 3, and Motion.
- `src/app/`: Pages, layouts, metadata, and API route handlers. The home page is `src/app/(main)/page.tsx`.
- `src/features/`: Portfolio, case studies, engineering notes, credentials, contact, and resume modules. Each owns its components and any domain-specific data, hooks, schemas, types, or utilities.
- `src/components/`: Shared layout, content rendering, SEO, technology badges, and UI primitives.
- `src/server/`: Server-only database, repositories, security, email/contact services, and R2 storage code.
- `src/server/db/schema.ts` and `migrations/`: Drizzle schema and SQL migrations for Neon PostgreSQL.
- `src/lib/`: Shared utilities, sanitization, SEO, structured data, and client/edge security helpers.
- `src/config/`: Site identity, profile, and local font configuration. Domain configuration and Zod schemas live with their features.
- `src/hooks/` and `src/types/`: Hooks and types shared across features.
- `src/proxy.ts`: Request IDs and CSRF cookie initialization.
- `public/`: Public assets, including `llms.txt` and `docs/Resume.pdf`.
- Colocated `*.test.ts` files cover individual modules; `src/tests/integration/` covers interactions between modules. `src/tests/setup.ts` supplies shared Vitest setup.
- `scripts/db/`: Database seed scripts; `docs/architecture.md` explains folder ownership and dependency boundaries.

## Development commands

Use npm with the committed `package-lock.json`.

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run check
```

`npm run check` runs lint, TypeScript, repository-wide Prettier checks, and tests. Format only the files being changed to avoid unrelated formatting churn. Report any existing failures separately from failures introduced by the change.

For compilation without a live database:

```sh
SKIP_DB_BUILD=true npm run build
```

An offline build can render empty or fallback database content; it does not verify live database, email, Redis, or R2 behavior. Deployment builds should use the configured database.

## Implementation conventions

- Use the `@/*` alias for imports from `src/` and preserve strict TypeScript checking.
- Put domain code in the owning feature, and use direct module imports. Keep shared runtime utilities independent of feature implementations. See `docs/architecture.md` for placement examples.
- Keep pages and layouts as Server Components where possible. Add `"use client"` only where hooks, browser APIs, or interactive state require it.
- Keep database, storage, email, and secret-dependent code under `src/server/` with `import "server-only"`. Do not import it into Client Components.
- Reuse repository loaders for articles, case studies, and credentials; preserve their asynchronous interfaces and existing `React.cache()` deduplication.
- Preserve published-content filtering and existing fallback behavior. Do not expose drafts through pages, metadata, or discovery files.
- Reuse Zod schemas, body-size limits, sanitizers, authorization checks, CSRF validation, and rate-limit helpers when changing API handlers.
- Keep schema changes in explicit migrations. Request handlers must not create or alter database tables.
- Reuse existing design tokens and components, and retain keyboard accessibility and responsive behavior.

## Configuration and external services

See `README.md` and the relevant server modules for environment variable names. Keep `.env` values, API keys, database URLs, and credentials out of source, documentation, logs, and public assets.

The application uses Neon PostgreSQL, Cloudflare R2, Upstash Redis, and SMTP or Resend email delivery. Tests mock external services. Production rate-limited endpoints fail closed if Redis is unavailable; preserve that behavior.

Database scripts include `db:generate`, `db:migrate`, `db:seed`, `db:seed:case-studies`, and `db:studio`. Migration and seed commands can change the configured database; they are not part of routine lint, test, or documentation validation.

## Public routes and discovery

- `/`: Portfolio, including `#about`, `#selected-work`, `#experience`, and `#contact` sections.
- `/work/[slug]`: Published project case studies.
- `/engineering-notes` and `/engineering-notes/[slug]`: Article index and detail pages.
- `/credentials` and `/credentials/[slug]`: Credential index and detail pages.
- `/resume` and `/docs/Resume.pdf`: Resume viewer and PDF.

`src/config/site.ts` defines the canonical origin and contact/social metadata. Keep `public/llms.txt` and `public/seo.txt` aligned with it and with actual page routes. Discover database-backed slugs through the repositories rather than inventing static links.

`src/app/robots.ts` generates `/robots.txt`; edit that source instead of adding a conflicting `public/robots.txt`. Public pages and rendering assets remain crawlable, while API routes are disallowed. Robots rules are crawler guidance, not authentication. `next.config.ts` also applies `X-Robots-Tag` headers to API responses.

`src/app/sitemap.ts` generates `/sitemap.xml`. Redirects are defined in `next.config.ts`: `/projects` and `/work` lead to the home page's selected-work section, `/projects/[slug]` redirects to `/work/[slug]`, and `/blog` redirects to `/engineering-notes`. Prefer canonical destinations in new links.
