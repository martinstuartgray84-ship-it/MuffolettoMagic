# Casa Muffoletto — instructions for AI agents

This file is for Codex and any other coding agent. The full project brief is in `CLAUDE.md`:
read it before changing anything, and follow it as if it were written for you.

The short version:

- This is the design and works record for a house in Sicily, published as a Next.js site on Vercel.
- There is no database. `/content` is the database: `house.json`, `rooms/<slug>.json`, `tasks.json`.
- `content/tasks.json` is the single to-do and shopping list. IDs are `t001`, `t002`… and are never reused.
- The owners decide. Never record a suggestion as agreed: use `suggested: true` on tasks and the
  `Proposed by …(not yet agreed):` prefix in room issues. `JOB n — …` means the owners have agreed it.
- Before committing, run `npm run check` and `npm run build`. Never push a broken build.
- Updates go straight to `main`; Vercel deploys from it. Pull before you start, as other agents edit this repo too.
- Keep `vercel.json` as it is, and do not add auth middleware.
- The site is public: do not publish photos showing people.
