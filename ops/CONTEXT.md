# Ops Workspace

Deployment and operations configuration. Agent-facing invariants and decision rationale live in [HANDOFF.md](HANDOFF.md).

## Infrastructure

- **Hosting**: Vercel (auto-deploy from `main` branch)
- **CI**: GitHub Actions (`.github/workflows/ci.yml`) — lint + typecheck + unit tests + doc link check on push/PR to main
- **Database**: Supabase (Postgres) planned for Sunshower — not yet wired up. Schema sketched in [../planning/sunshower/tech-stack.md](../planning/sunshower/tech-stack.md#database-architecture).
- **Env vars**: see `.env.example` at project root

## Data Build

[build-plant-data.mjs](build-plant-data.mjs) reads `vault/plants/*.md` frontmatter plus iNaturalist photo metadata (`vault/raw/assets/inaturalist/<slug>/metadata.json`) and emits `src/data/plants.json` for the app to consume at build time.

- Run `node ops/build-plant-data.mjs` after any change to plant-page frontmatter, and commit the regenerated JSON.
- `src/data/plants.json` is derived output — never hand-edit it.

## Branching Strategy

Every task gets its own feature branch off `main`. No direct commits to `main`.

1. Update local `main` from GitHub, then branch from it, for any change (feature, fix, doc, refactor). Commands: [start-task](../.claude/skills/start-task/SKILL.md).
2. Each time you create a branch, remove the local worktrees and branches whose PR has merged (Luc, 2026-12-30). The checks to make first are in [start-task](../.claude/skills/start-task/SKILL.md).
3. Run the pre-deploy checks below locally before committing finished work.
4. Keep related code and docs together: one branch, one PR (Luc, 2026-12-29).
5. Commit the finished work to that branch without waiting to be asked, once the checks pass.
6. When the feature is finished and its checks pass, push it and open a PR to `main` without asking (Luc, 2026-12-28).
7. Merge to `main` only after a person has reviewed the PR and CI is green.

`main` is what Vercel auto-deploys, so it should always be in a shippable state.

## Pre-Deploy Workflow

Before pushing to `main`, run checks locally to catch issues early:

1. `npm run lint` — ESLint
2. `npm run typecheck` — `tsc --noEmit`
3. `npm test` — vitest unit tests
4. `npm run build` — full production build

If you changed any `.md` file, also run `python3 -I ops/check-links.py` (exits 1 on any link or contract input that doesn't resolve; CI runs it on every push to a PR).

If all pass locally, push. Vercel auto-deploys from `main`; GitHub Actions runs CI in parallel.

## Monitoring a Deploy

After pushing, check the CI pipeline:

1. Run `gh run list --limit 5` to find the latest workflow run.
2. Run `gh run watch <run-id>` to stream CI status until it completes.
3. If CI passes, verify the live site at the Vercel deployment URL.

## Debugging a Failed Deploy

1. Run `gh run view <run-id> --log-failed` to see only the failed step output.
2. Identify which step failed (lint, typecheck or tests) and fix locally.
3. Do not push again until the fix passes the same local pre-deploy checks above.
