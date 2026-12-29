---
name: start-task
description: Start any new unit of work in this repo — feature, fix, ingest, docs, refactor. Use at the beginning of a work session or when picking up a backlog item, BEFORE editing any file. Enforces branch hygiene, backlog pickup protocol, and points you at the right context docs for the task type.
---

# Starting a task

## 1. Branch hygiene (before any edit)

```
git status && git branch --show-current
```

- **Never work on `main`.** It auto-deploys to Vercel and must stay shippable.
- **Never reuse a merged or unrelated branch.** If the current branch isn't *this* task's branch, make a fresh one off up-to-date main (next bullet).
- **Update local `main` from GitHub first, every time** (Luc, 2026-12-29): `git fetch origin main:main && git checkout -b <prefix>/<kebab-slug> main`. If `main` is the branch checked out, use `git pull --ff-only origin main` in place of the fetch. If either refuses, local `main` has commits GitHub doesn't: stop and ask Luc, don't force it.
- **Every new feature request is a new task**, so it gets a new branch, even in the middle of a session.
- **Related code and docs share one branch and one PR** (Luc, 2026-12-29). A feature's backlog, spec, idea log and rule updates go with its code, never in a separate docs PR. If that feature's PR is still open, push follow-ups to its branch. A docs-only branch is for docs with no related code change.
- Prefixes: `feat/`, `fix/`, `chore/`, `docs/`.
- **Uncommitted changes from someone else's task?** Don't stash or discard them. If the current tip equals main's tip, branching in place is safe (the WIP rides along untouched — just never `git add` those paths). Otherwise stop and ask Luc.

Full strategy: [ops/CONTEXT.md → Branching Strategy](../../../ops/CONTEXT.md).

## 2. Backlog pickup (Sunshower work)

[planning/sunshower/backlog.md](../../../planning/sunshower/backlog.md) is the coordination surface:

- Flip the item 📋 → 🚧 and name yourself as owner.
- If your pickup changes the big picture, update the **Current state** paragraph at the top.
- Backlog ≠ vault log: the backlog is the plan; `vault/log.md` records wiki operations.

## 3. Read the right context first

| Task touches | Read first |
|---|---|
| Anything (orientation) | [ops/HANDOFF.md](../../../ops/HANDOFF.md) — invariants + decision index |
| `vault/` | [vault/CLAUDE.md](../../../vault/CLAUDE.md) — non-negotiable — plus tail of `vault/log.md` |
| Sunshower app or planning | [planning/sunshower/CLAUDE.md](../../../planning/sunshower/CLAUDE.md) then [CONTEXT.md](../../../planning/sunshower/CONTEXT.md) |
| Bulk scraping | **sunshower-scrape** skill |
| Deploy / CI / env | [ops/CONTEXT.md](../../../ops/CONTEXT.md) |

## 4. Conventions

- Commit messages for Sunshower work take the `sunshower: <what>` prefix (see `git log --oneline` for the pattern). Other work: plain imperative subject.
- When the task is done, close it out properly — see the **ship** skill.
