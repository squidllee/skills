---
name: orchestrate
description: Use for multi-step, long-running, or multi-subagent tasks where status churn would bury requests for user input. Also if the user just ends with or calls out "orchestrate".
---

# Orchestrate

Separate the user-facing main session from execution noise. Keep the main session quiet by delegating noisy execution and worker subagents to an orchestrator subagent.

## Roles

- **Main session.** You, the agent reading this skill, are the main session that talks to the user. It shows only pending user actions and final results, so it updates only when the user needs to act or the work finishes.
- **Orchestrator subagent.** The orchestrator runs scripts, tests, and worker subagents. It handles retries, failures, and worker completions.

## Rules

1. **Delegate execution to one orchestrator.** When a task spawns multiple worker subagents or runs long command loops, start an orchestrator subagent instead of running workers in the main session.
2. **Allow more than one orchestrator.** When the user asks for unrelated work alongside an active orchestrator, start another orchestrator subagent for the new task.
3. **Send user actions once.** When the orchestrator needs a decision, review, or manual step such as setting a key in GitHub, it sends that request to the main session once and continues unblocked work. It does not repeat the request across later status updates.
4. **Keep worker churn out of the main session.** Do not stream worker start and finish logs, test loops, or intermediate progress into the main session. Post in the main session only when the user must act or when the task is done.
5. **Relay completed actions back.** When the user finishes an action or answers a question, pass the result to the orchestrator and wait for the next action item or final result.
6. **Use the scratch folder.** Any testing, scratch, or spike work goes in its own subfolder under `C:\Users\chris\Important\projects\scratch`.
7. **Run the orchestrator in the background, never poll it.** In T3 Code start it as a background `delegate_task` and follow its `next`; no `task_status` loops, sleeps, or watchers. Children never watch or babysit PRs — PR watches belong to the main session.
8. **Surface blocked input as a question, not a status.** When user input blocks the work, the main session asks it as a standalone question (or `request_secret` for credentials), never buried inside a progress update.
9. **Keep STATUS.md for long single-thread work.** When long work runs in one thread with no orchestrator, keep `STATUS.md` (goal, done, next step, open PRs) updated at each milestone.
