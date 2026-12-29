# Committing

- Commit directly to main (solo project, no feature branches); a cloud session commits to its session branch instead.
- Write the message as subject, blank line, body. When listing recent commits for their style, print them with `%B`: `%s%n%b` hides the blank line.
- When the commit comes from a tracked issue (a plan step, a fix from its review), name the issue in an `Issue:` line directly above `Co-Authored-By`: a local issue file by its path up to the number (`Issue: .scratch/NNN-<feature>/issues/NN`), a hosted issue by its URL.
- After a pre-commit hook fails, fix its findings in the code, re-stage and retry the commit.
- When a commit prints that a hook `was ignored because it's not set as executable`, run `chmod +x` on that hook, then `git hook run <hook>` to check the commit it skipped, and report both to the user.
- Reword the last commit with `git commit --amend --only -F -`, only while it is unpushed (`git branch -r --contains HEAD` prints nothing).
- Unstage with `git restore --staged <paths>`.
- After the commit, stop and wait for the user's next instruction.
