---
name: orchestrate
description: Use for multi-step, long-running, or multi-subagent tasks where status churn would bury requests for user input. Also if the user just ends with or calls out "orchestrate".
---

# Orchestrate

Separate the user-facing main session from execution noise. Keep the main session quiet by delegating noisy execution and worker subagents to an orchestrator subagent.

## Roles

- **Main session.** The main session talks to the user. It shows only pending user actions and final results, so it updates only when the user needs to act or the work finishes.
- **Orchestrator subagent.** The orchestrator runs scripts, tests, and worker subagents. It handles retries, failures, and worker completions.

## Rules

1. **Delegate execution to one orchestrator.** When a task spawns multiple worker subagents or runs long command loops, start an orchestrator subagent instead of running workers in the main session.
3. **Allow more than one orchestrator** When the user asks to complete another task or do work that doesn't relate with what the curretn orchestrator(s) is(are) handling, then another orchestrator subagent can be created to complete that new work.
4. **Send user actions once.** When the orchestrator needs a decision, review, or manual step such as setting a key in GitHub, it sends that request to the main session once and continues unblocked work. It does not repeat the request across later status updates.
5. **Keep worker churn out of the main session.** Do not stream worker start and finish logs, test loops, or intermediate progress into the main session. Post in the main session only when the user must act or when the task is done.
6. **Relay completed actions back.** When the user finishes an action or answers a question, pass the result to the orchestrator and wait for the next action item or final result.
