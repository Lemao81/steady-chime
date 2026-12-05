# Starting a feature

1. `/grill-with-docs <idea>`: answer the numbered question rounds until every decision is settled; in an Expo project, these include asking for the **upgrade path**: migrate or guard an older install's state, or assume a fresh install. Resolved terms go into `GLOSSARY.md`, decisions that are hard to reverse into `docs/adr/`.
2. `/to-spec`: confirm the proposed test seams; the conversation becomes `.scratch/NNN-<feature>/spec.md`.
3. `/to-tickets`: approve the tracer-bullet breakdown; it becomes one issue file per ticket with its blockers, and `plan.md` is written alongside.
Each stage is committed only when the user says so.

# Issue tracker

Issues, specs and plans live as local markdown files under `.scratch/NNN-<feature>/`; details in `docs/agents/issue-tracker.md`.
- `NNN` numbers features in the order they were started: three digits, one above the highest prefix already in `.scratch/` (`001-steadychime`, `002-chime-volume`). This numbered folder name replaces the plain `<feature-slug>` folder in `docs/agents/issue-tracker.md` and in the skills.
- Issues are sized by feature, never shrunk to fit one commit. Each has acceptance criteria and lists its work as numbered `## Steps`; one step is exactly one commit.
- `.scratch/NNN-<feature>/plan.md` has one `## [NN Issue title](issues/NN-slug.md)` heading per issue, with its steps below as checkboxes (`- [ ] 1.1 Step title`) in execution order. 📦 marks a step that edits `package.json`. In an Expo project, 🔧 marks one that changes native config (`app.json` plugins or permissions, `modules/`).
- Decisions that must wait until work starts go under `## Open decisions (ask the user before starting)`.
- Documentation an issue asks for goes where its reader looks: instructions for people in `README.md` or `docs/`, and in `CLAUDE.md` or `AGENTS.md` only a pointer an agent needs.
