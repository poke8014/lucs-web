# {Project name} - project home

{One sentence: what this page is, at which route, and who it's for.}

Status: {idea | active build | live | archived YYYY-MM-DD}.

## Footprint

Every place this project lives. Keep this table current: it is the checklist for changing, moving or retiring the project.

| What | Where |
|---|---|
| Pages | `src/app/{slug}/` |
| Fonts and metadata for this section | `src/app/{slug}/layout.tsx` |
| Link from the landing page | `PROJECTS` in `src/app/page.tsx` |
| Data the app reads | {path, and how it is built, or "none"} |
| Plans, specs, backlog | this folder |
| Outside services | {name: what it owns, or "none"} |
| Env vars | {names in `.env.example`, or "none"} |
| Deploy, CI, branching | shared: `ops/CONTEXT.md` |

## Rules

- {Rules that apply only to this project: copy style, sources of truth, privacy. Repo-wide rules live in `ops/HANDOFF.md`; link, don't copy.}

## Check

{One concrete act after any change: the ship skill's checks, then what a person opens and confirms.}

---

## New project checklist (delete this section once done)

1. On a fresh branch (`start-task` skill), copy this file to `planning/{slug}/CONTEXT.md` and fill it in.
2. Create `src/app/{slug}/page.tsx` and `src/app/{slug}/layout.tsx` (the layout scopes fonts and metadata to the section).
3. Add `{ href: "/{slug}", label, note }` to `PROJECTS` in `src/app/page.tsx`.
4. Add a row to the Projects table in `AGENTS.md` and the route to `src/CONTEXT.md`.
5. Run `python3 -I ops/check-links.py`, then ship.

## Retiring a project

Walk the Footprint table: move plans to `archive/{slug}/`, delete the code from `src/app/`, remove the landing link, env vars and the `AGENTS.md` row (mark it archived), and write `archive/{slug}/README.md` saying what was removed and in which commit.
