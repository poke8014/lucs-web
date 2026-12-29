# Luc's Web - agent entry file

Luc Tang's personal site (lucttang.dev): a landing page that links to side projects, each one a section of a single Next.js app deployed to Vercel from `main`.

Read [ops/HANDOFF.md](ops/HANDOFF.md) before your first edit: the rules and decisions the code can't show you.

## Projects

Each project has one home file that lists everything it owns (its footprint). Start there.

| Project | Route | Status | Home |
|---|---|---|---|
| Landing | `/` | live | [src/CONTEXT.md](src/CONTEXT.md) (the shared app shell) |
| Tang Therapeutics | `/tangtherapeutics` | live | [planning/tangtherapeutics/CONTEXT.md](planning/tangtherapeutics/CONTEXT.md) |
| Sunshower | `/sunshower` | active build | [planning/sunshower/CONTEXT.md](planning/sunshower/CONTEXT.md) |
| Zazen | `/zazen` | active build | [planning/zazen/CONTEXT.md](planning/zazen/CONTEXT.md) |
| Scrapaholic | none | archived 2026-05-07 | [archive/scrapaholic/README.md](archive/scrapaholic/README.md) |

New project: copy [_templates/project/CONTEXT.md](_templates/project/CONTEXT.md) to `planning/<slug>/CONTEXT.md` and follow its checklist. Retiring one: the same checklist, in reverse.

## Where things live

| Folder | Holds | Belongs to |
|---|---|---|
| `src/app/` | every page, one folder per project (Next.js requires pages here) | each project |
| `src/data/` | data the app reads at build time, all derived | Sunshower |
| `planning/<project>/` | the project's home file, plans, specs, backlog | that project |
| `vault/` | Obsidian knowledge base (LLM wiki) | Sunshower |
| `ops/` | deploys, CI, branching, data build, link check | shared |
| `.claude/skills/` | recurring workflows, as markdown any agent can follow | shared + Sunshower |
| `_templates/` | blank starters: new work is a copy | shared |
| `archive/` | retired projects | none |

## Route by task

| If you are | Read |
|---|---|
| starting any task | [start-task](.claude/skills/start-task/SKILL.md) (branch first, never on `main`) |
| changing app code | [src/CONTEXT.md](src/CONTEXT.md), then the project's home |
| working in `vault/` | [vault/CLAUDE.md](vault/CLAUDE.md) (the schema, non-negotiable), then the tail of [vault/log.md](vault/log.md) |
| bulk scraping for the vault | [sunshower-scrape](.claude/skills/sunshower-scrape/SKILL.md) |
| deploying, CI, branching, env vars | [ops/CONTEXT.md](ops/CONTEXT.md) |
| finishing a task | [ship](.claude/skills/ship/SKILL.md) |
| changing an `.md` file | run `python3 -I ops/check-links.py` afterwards (CI runs it too) |

## Conventions

- Every new feature request gets its own new branch, holding both the code and its related docs, and the finished work is committed, pushed and opened as a PR to `main` without asking. Merging waits for human review ([ops/CONTEXT.md](ops/CONTEXT.md)).
- Components PascalCase; tests `feature-name.test.ts` beside the code they test.
- Wiki file names and frontmatter: [vault/CLAUDE.md](vault/CLAUDE.md).

## Deliberate exceptions to the ICM layout

- `vault/CLAUDE.md` and `planning/sunshower/CLAUDE.md` are real files, not pointers here: the LLM-wiki pattern and Claude Code's auto-loading of nested `CLAUDE.md` depend on them. `vault/` is a declared Obsidian vault, so `[[wikilinks]]` are allowed there.
- No numbered stage folders. The task sequence is the skills (`start-task`, the work, `ship`); status lives in each backlog's 🚧 / 📋 markers.
- Code is grouped by layer under `src/app/` because Next.js requires it, so each project's home lists its footprint instead of holding it.
