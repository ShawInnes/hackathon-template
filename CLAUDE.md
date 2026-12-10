# CLAUDE.md

Next.js 16 App Router hackathon project. TypeScript, Astryx design system (`@astryxdesign/core`, Tailwind as a token-backed escape hatch), Interior micro-interaction patterns (https://www.interior.dev/docs/, copied source powered by the included `motion` dependency), Better Auth (OIDC PKCE — see `better-auth` rule), Prisma 7 ORM, PostgreSQL. Turbopack is the default bundler.

Detailed rules live in `.claude/rules/` and load automatically — each file's frontmatter carries its own `description` and (if scoped) `globs`; a file with no `globs` is always active. This CLAUDE.md is an index, not a mirror of that content.

## Workflow

Default to implementing directly — this is a hackathon, optimise for speed. Only ask a clarifying question first if the request is genuinely ambiguous (conflicting requirements, no reasonable default); otherwise pick the sensible default and go. Don't restate your understanding before starting, and don't stop for plan approval on multi-file changes — the diff is the plan. Offload research/exploration to subagents (`Explore`) to keep context clean. Run the commands in `## Verification` after you're done, not as a gate before starting.

## Helper Skills

Invoke these skills (via the `Skill` tool) for the patterns below. Each is a self-contained guide with install commands, code patterns, and verification checklist. Patterns for Zod, TanStack Form/Query/Table, code quality, and worker jobs live in the matching `.claude/rules/*.md` file instead — those load automatically when you touch relevant files, no explicit invoke needed.

| Skill | Use when |
|-------|----------|
| `secrets-scanning` | Setting up gitleaks, recovering from a leaked secret, adding new env vars |
| `create-nextjs-component` | Creating any new React component |

## Rules

Always active — read their frontmatter for the exact constraint: `genai-llm-integration`, `ui-url-driven-navigation`, `adding-features`, `check-before-creating`, `no-overengineering`, `no-todos-or-partials`, `no-orphan-features`, `commit-after-feature`, `dev-server`, `zod-schemas`, `code-quality`, `secrets-handling`.

Loaded when touching matching files — `src/components/**` / `src/app/**/*.tsx`: `ui-astryx-first`, `ui-interior`, `ui-component-reuse`, `ui-scroll-patterns`, `tanstack-table`, `tanstack-form`, `tanstack-query`. Other scopes: `prisma` (`prisma/**`), `better-auth` (`src/lib/auth.ts`, `src/lib/session.ts`, `src/lib/actions/**`), `devcontainer` (`.devcontainer/**`, `package.json`).

## Prisma Workflow

After any change to `prisma/schema.prisma` or `prisma/migrations/`: `npm run prisma:migrate` → `npm run prisma:generate` (if migrate was skipped) → `npm run prisma:seed`. Full workflow in `.claude/rules/prisma.md`.

## Verification

Run before calling a task done:

- `npm run typecheck` — TypeScript, no emit
- `npm run lint` — ESLint
- `npm run format:check` — Prettier
- `npm run test` — Vitest
- `npm run lint:prisma` — schema lint (only if `prisma/schema.prisma` changed)

Pre-commit already runs lint-staged + gitleaks — never bypass with `--no-verify`. Do not run `npm run build` (see `dev-server` rule).

<!-- ASTRYX:START -->
Astryx v0.7.22 · 178 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then Tailwind utilities backed by tokens. No raw hex/px.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any style={{…}}, raw <div>/<span>, imported .css/@apply, or hardcoded/arbitrary value (bg-[#fff], p-[13px]) with the component or a token-backed utility.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
