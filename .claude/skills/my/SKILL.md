---
name: my
description: "Run one of the user's shortcut commands: idea, bug, answer, moveon, review, retro, clear."
disable-model-invocation: true
argument-hint: "(idea|i): <text> | (bug|b): <text> | answer [<part>] | moveon | review | retro | clear"
---

The user typed `/my $ARGUMENTS`. Match its first word to one command below and run it; that command is the whole task.

- `idea: <text>`, `i: <text>`, `bug: <text>` or `b: <text>` → add one line to `TRIAGE.md` in the repo root, reworded where that makes it clearer and keeps its full meaning. Confirm in one line that quotes the entry.
    - Idea: `- [ ] YYYY-MM-DD: FEAT: <text>` at the end of the file.
    - Bug: `- [ ] YYYY-MM-DD: BUG: <text>` directly above the first unticked entry, or at the end when there is none.
- `answer [<part>]` → append your last response before this command, or only the `<part>` of it the command names, as Markdown, to `ANSWERS.md` in the repo root. Start the entry with a heading line holding the current timestamp and a short title naming what the entry is about (`## YYYY-MM-DD HH:MM — <title>`).
- `moveon` → move on with the plan per `docs/references/move-on-with-the-plan.md`.
- `review` → read `.claude/skills/code-review/SKILL.md` and follow it as if the user had typed `/code-review fixed point is the tag review; number findings ST1…, SP1…, end each with your recommendation (fix or skip, and why); write the review to REVIEW.md in the repo root, replacing its content; then run git tag -f review.`
- `retro` → read `.claude/skills/retro/SKILL.md` and follow it as if the user had typed `/retro everything since the previous /retro in this project's session logs (or since the first session, if there was none), across /clear and compaction, including sessions without plan steps. Start from what went sideways: check failures, my corrections, workarounds, claims later proven wrong. Then go through every category of the skill. Verify each root cause against the logs or the code before writing it down. Merge recurring findings; number them R1…. Treat every finding already in RETRO.md as dismissed: leave it out of the new text entirely. Append the result to RETRO.md in the repo root, below any text already in it.`
- `clear` → in the repo root, empty `REVIEW.md` and cut `RETRO.md` down to the findings I dismissed: the heading `# Dismissed findings` and one bullet per finding (`- <finding>: <what happened and what was suggested, in one sentence>`), bullets from earlier clears included. Remove everything else from it.

Read session logs with `node .claude/skills/my/session-log.mjs`; without arguments it prints its usage.

When no command matches, list the commands above and stop.
