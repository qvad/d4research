# Nia usage audit, 2026-10-29 to 2026-11-12

Stage 1 of a three-stage pipeline: this audit and plan, then implementation by Qwen3.8 Flash, then review by Claude Opus. This document proposes changes and does not change code.

## Scope and method

- Period: 2026-10-29 to 2026-11-12 (15 days), one environment.
- Sources, all read-only:
  - `~/.t3/userdata/statev2.sqlite`, opened with `sqlite3 -readonly`. Tables: `orchestration_v2_projection_runs`, `orchestration_v2_projection_threads`, `orchestration_v2_projection_turn_items`, `orchestration_v2_projection_provider_turns`.
  - `~/.t3/userdata/d4-agent/state.json`: Nia's own usage records (`usage`, the last 100 manager turns, 2026-11-06 to 2026-11-12) and action cards (`actions`).
  - The server journal for 2026-11-12 and one pi session log under `~/.pi/agent/sessions/`.
- "Nia project" means the project whose workspace is `~/.t3/userdata/d4-agent/workspace`. It holds Nia's conversations and the threads Nia launched without a target project.
- The query commands are in the appendix. Counts were taken on 2026-11-12 after 18:30 UTC. Nia kept running, so a re-run returns slightly higher totals.

### Limits of this audit

- The journal reaches back 5.5 hours, so log-based findings cover 2026-11-12 only.
- Nia's usage records hold the last 100 manager turns. `projection_thread_turn_usage` has no row after 2026-10-13 and `provider_route_telemetry` is empty.
- Each manager model ran in its own date range, on different requests. The data cannot separate the effect of the model from the effect of the workload. Comparisons between models below are observations.
- The local Qwen manager on pi ran two turns.
- A turn's input-token count is the sum over every model call in that turn. A turn with four tool calls counts the conversation about four times.

## Findings

### 1. `d4_agent_read_host` accepts a remote-host option without approval

`classifyHostReadOnly` (`apps/server/src/d4Agent/hostReadOnly.ts`) accepts a unit name that starts with `-`, because `SAFE_UNITS` allows a leading hyphen. I ran the classifier on these commands and each returned `{ ok: true }`:

- `systemctl --user status -Hroot@10.0.0.1`
- `systemctl show -Hroot@10.0.0.1`
- `systemctl --user status -Mfoo`

`-H` makes `systemctl` connect to another host over SSH, and `-M` targets a container. A command that passes the classifier runs without an approval card. No such command appears in the 192 recorded host reads. An independent reviewer found this during the review of this audit.

### 2. Nia cannot read or list threads, although her instructions tell her to

`t3_thread_read` failed 8 of 8 times and `t3_thread_list` 3 of 3 times, always with `capability_denied: The operation could not be completed.` The 8 read targets were ordinary threads in other projects.

Cause, confirmed in code:

- `OrchestratorMcpService.loadCaller` (`apps/server/src/mcp/OrchestratorMcpService.ts`) loads the calling thread with `loadProjection`, which runs `assertOrdinaryThread` on it.
- `assertOrdinaryThread` rejects every thread Nia owns. When Nia is the caller, the call fails whatever the target is.
- `NIA_USER_INSTRUCTIONS` (`packages/provider-core/src/server/d4AgentPolicy.ts`) says: "Use t3_thread_list and t3_thread_read to find active threads."

The check predates Nia's user turns. No test asserts that a Nia caller must be denied.

### 3. One in five Nia MCP tool calls failed

100 of 481 MCP tool calls in the Nia project failed (20.8%).

| Tool                 | Failed / total | Main cause                                                                                   |
| -------------------- | -------------- | -------------------------------------------------------------------------------------------- |
| `d4_agent_read_host` | 39 / 192       | Refused by the read-only classifier (finding 4)                                              |
| `d4_agent_action`    | 24 / 56        | 12 worker-model mismatch (fixed), 5 background turns drafting `start`, 2 Tool Guard, 5 other |
| `t3_thread_launch`   | 12 / 38        | 10 opaque `orchestration_error` (fixed), 2 `runtime_mode_escalation_denied`                  |
| `t3_thread_read`     | 8 / 8          | Finding 2                                                                                    |
| `t3_thread_list`     | 3 / 3          | Finding 2                                                                                    |
| Other tools          | 14             | Context-scope refusals and schema errors                                                     |

46 of the 100 failures will not recur as recorded: 24 came from one run (finding 4) and 22 from two causes that are fixed. Nia called 25 distinct MCP tools in the period. The same threads also hold 291 shell commands (13 failed), 21 file changes and 33 web searches.

### 4. Host reads: one retry loop and eleven refused read-only forms

39 of 192 `d4_agent_read_host` calls were refused.

- 24 refusals belong to one `dimaggi-local` run on 2026-11-06. The model sent two `cat` commands 12 times each. Both name a script outside the readable paths. The run failed after 7,487 seconds.
- 2 refusals are `df -h` with no path. The reason says "df is not in the read-only allowlist". `df -h /` is allowed, so the reason misleads.
- 13 refusals are `systemctl` commands. 2 used shell syntax (a glob, a `;` separator) and stay refused. 11 were read-only forms the classifier does not accept:
  - `systemctl --user list-units --failed` with or without `--no-pager` (2)
  - `systemctl --user status <unit> --no-pager -n 20` (1)
  - two or more units after `status`, `show` or `list-timers` (4)
  - one unit after `list-timers` (2, one of them system scope)
  - `systemctl --user show <unit> -p A,B,C,D` (1)
  - system-scope `systemctl status <unit> --no-pager -n 5` (1)

`D4Agent.readHost` (`apps/server/src/d4Agent/D4Agent.ts`) appends "Draft a pc action instead; the user approves it." to every refusal.

### 5. Manager turns read far more than they write

From `state.json` `usage` and, for pi, from the provider-turn records:

| Manager model     | Turns                   | Input tokens | Output tokens | Median input per turn | Median duration |
| ----------------- | ----------------------- | ------------ | ------------- | --------------------- | --------------- |
| Claude Opus 5.5   | 58 (55 with token data) | 43,228,902   | 182,095       | 431,201               | 34 s            |
| Claude Sonnet 5.5 | 28                      | 7,994,318    | 31,749        | 186,494               | 10 s            |
| dimaggi-local     | 12                      | 2,763,821    | 1,905         | 230,923               | 357 s           |
| Qwen MLX via pi   | 2                       | 2,115,802    | 20,070        | 1,057,901             | 404 s           |

- Opus: 237 input tokens per output token. 41,245,362 of the input tokens (95.4%) were cache reads. The largest turn read 4,817,920 tokens.
- Qwen via pi: 186,640 of the input tokens were uncached and 1,929,162 were cache reads.
- The context never came near the rotation threshold. The largest context fill on a Claude manager thread was 215,949 of 1,000,000 tokens (21.6%). `d4Agent.sessionBudgetPercent` is 90 and had no effect in the period.
- Input per turn is the context fill multiplied by the number of model calls in the turn. The data shows two ways to reduce it: fewer tool calls per turn and a smaller starting context.
- As of the audit, `d4Agent.modelSelection` is absent from `settings.json`, so the manager runs on the schema default, Claude Sonnet 5.5.

### 6. A Nia turn on local Qwen starts with a 61,539-token prompt

From the pi session log of the two Qwen manager turns on 2026-11-12:

- First request: 61,539 input tokens, 62 seconds to the first response.
- The request carries 146 tool schemas (141 are `mcp__t3-code__*`), 105,329 characters, and a skills list of 62,629 characters.
- The first request of the second turn: 101,423 input tokens with zero cache reads, 158 seconds to the first response. The cause of the cache miss is not verified.

### 7. Long and failed manager runs

Nia project runs: 296 in 15 days. 278 completed, 13 failed, 3 cancelled, 2 interrupted.

| Instance and model                  | Completed                           | Not completed                                | Notes                                                                |
| ----------------------------------- | ----------------------------------- | -------------------------------------------- | -------------------------------------------------------------------- |
| claudeAgent, Sonnet 5.5             | 126 (average 10 s)                  | 1 cancelled after 34,444 s (9.6 h)           |                                                                      |
| strataDeepseekClaude, Qwen3.8 Flash | 73 (average 138 s, longest 766 s)   | 0                                            |                                                                      |
| claudeAgent, Opus 5.5               | 58 (average 64 s)                   | 2 failed after 1 s                           | "Provider tool permissions could not change safely"                  |
| dimaggi-local                       | 15 (average 739 s, longest 4,427 s) | 8 failed (average 3,412 s, longest 17,234 s) | 503 unavailable ×3, repeated API errors ×2, stream closed ×2, 413 ×1 |
| nia-strata, Qwen3.8 Flash           | 0                                   | 7 (3 failed, 2 cancelled, 2 interrupted)     | "The local DeepSeek request failed"                                  |
| codex, gpt-6-luna                   | 4                                   | 0                                            |                                                                      |
| piStrata, Qwen MLX                  | 2 (404 s and 411 s)                 | 0                                            |                                                                      |

The cause of the 9.6-hour and 4.8-hour runs is not traced. Planning issue `d4research-eqm` covers recovery after interrupted provider runs.

Stage 2 of this pipeline runs Qwen3.8 Flash. Its record across all projects in the period depends on the instance:

| Instance and model                               | Runs | Completed | Failed | Interrupted or cancelled |
| ------------------------------------------------ | ---- | --------- | ------ | ------------------------ |
| strataDeepseekClaude, `qwen3.8-flash-next-iq3_s` | 82   | 74        | 1      | 7                        |
| piStrata, `qwen/qwen3.8-flash-next-iq3_s`        | 29   | 20        | 5      | 4                        |
| piStrata, `qwen/iQ-MLX-4.7bpw`                   | 12   | 4         | 6      | 2                        |

The 5 piStrata Flash failures are in one research thread.

### 8. Nia's usage records hold no tokens for pi turns

Both pi manager turns have no token attributes in `state.json`. Cause, confirmed in code:

- `captureUsage` in `D4Agent.ts` reads `turn.turnTokenUsage`.
- The pi adapter (`packages/provider-pi/src/server/adapter.ts`) emits `tokenUsage` and never emits `turnTokenUsage`.

The pi `tokenUsage` values are totals for the whole session. `apps/server/src/orchestration-v2/ThreadTokenUsage.ts` falls back to them, so thread usage shows a session total as if it were one turn. The pi row in finding 5 comes from the difference between consecutive totals.

### 9. One warning repeats 636 times in the journal

On 2026-11-12 the journal held 25,539 lines for 5.5 hours.

- "automatic thread settlement skipped" was logged 636 times, about 116 per hour. Every entry names the same group of 4 threads and the same cause: `Pull request not found`.
- Each entry prints a stack trace. 5,741 journal lines (22.5%) are stack-trace lines.
- The source is two `Effect.logWarning` calls in `apps/server/src/orchestration-v2/ThreadSettlementService.ts` that log `Cause.pretty(cause)`. The failing lookup itself repeats on every sweep.

### 10. Empty Nia threads

90 Nia conversation threads were created in 15 days. 37 have no run and 89 are archived.

21 of the 37 were archived 120 minutes after creation. That matches the idle-session close in `D4Agent.ts`: `sessionIdleMinutes` defaults to 120 and `settings.json` does not override it. The other 16 were archived between 1 and 84 minutes after creation. Why a session thread exists before its first turn is not traced.

### Already fixed during the period

- "The proposed worker does not match the model selected for this request": 12 failures, the last on 2026-11-02. The server now binds the worker model itself (`D4Agent.ts`, the block with the comment "The worker is the user's choice for this request").
- Opaque `t3_thread_launch` failures: 10, the last at 17:13 UTC on 2026-11-12. Commit `7ec4ef13c9` (17:18 UTC) fixed the cause and added a readable reason.

## Proposed changes

Five code changes. Each is one small diff with its own test. Implementer: Qwen3.8 Flash. Reviewer: Claude Opus.

### Change 1. Refuse option-shaped unit names in host reads

- Problem: finding 1.
- Change in `hostReadOnly.ts`: a unit name must not start with `-`. Apply the rule wherever `SAFE_UNITS` is tested, in `systemctlAllowed` and `journalAllowed`.
- Test: add refused rows to `apps/server/src/d4Agent/hostReadOnly.test.ts` for `systemctl --user status -Hroot@host`, `systemctl show -Mfoo`, `systemctl --user status a.service -Hroot@host` and `systemctl is-active -Hroot@host`. Keep an accepted row for a unit with an inner hyphen, such as `home-backup.service`.
- Risk: low. Unit names do not start with a hyphen.

### Change 2. Accept the refused read-only `systemctl` forms

- Problem: finding 4. 10 of the 11 refused forms expose nothing beyond forms already allowed.
- Change in `systemctlAllowed`. Parse each argument explicitly:
  - `--failed` as an argument of `list-units` (`systemctl --user --failed` without a verb is already accepted);
  - unit names after `list-timers`;
  - up to 8 units after `status`, `show`, `is-active`, `is-enabled`, `is-failed`;
  - `-n <count>` and `--lines=<count>` after `status` in user scope, with `SAFE_COUNT`;
  - a comma-separated property list after `-p` or `--property`, each part matching `SAFE_PROPERTY`.
- Unchanged: system-scope verbs stay `show`, `list-timers`, `is-active`. Globs, separators and pipes stay refused. Every unit obeys change 1.
- Test: one row per accepted form and one per form that must stay refused, including an option-shaped token in each new unit position.
- Risk: medium. Each new argument position is a place to smuggle an option. Change 1 lands first for that reason.
- Depends on change 1.

### Change 3. Refusals that state the rule

- Problem: finding 4. 24 repeated refusals, and a misleading reason for `df -h`.
- Change:
  - `hostReadOnly.ts`: a refusal may carry an optional `fix` string. For `df -h` and `du -sh` with no path or a path outside `SAFE_DISK_PATHS`, the reason names the command form and `fix` says "Pass one of: /, /tmp, /data."
  - `D4Agent.readHost`: when `fix` is present, the detail ends with it and omits the pc-action advice. Otherwise the detail keeps the advice and adds "The same command will be refused again."
- Test: assert the reasons and `fix` values in `hostReadOnly.test.ts`.
- Risk: low. A weak model may still retry. A per-conversation retry counter is not proposed.
- Depends on change 2.

### Change 4. Let Nia's user turns list and read ordinary threads

- Problem: finding 2. 11 of 11 calls failed.
- Change in `OrchestratorMcpService.ts`: in `listThreads` and `loadReadableThread` only, load a Nia-owned caller without `assertOrdinaryThread` when `scope.thread.turnMode === "user"`. The assertion sits inside `loadThreadRecords`, which `loadProjection` calls, so the change needs an optional flag passed from `loadCaller` through `loadProjection` to `loadThreadRecords`. The default keeps the assertion. Every target check stays. Every other `loadCaller` call site stays as it is: scheduled tasks, send, wait, interrupt and capabilities.
- Test: extend `apps/server/src/mcp/OrchestratorMcpService.test.ts` or `apps/server/src/orchestration-v2/D4AgentIsolation.test.ts`:
  - a Nia user-turn caller reads an ordinary thread and lists threads;
  - a Nia caller in a restricted turn is still denied;
  - an ordinary caller still gets `capability_denied` for a Nia-owned target;
  - a Nia user-turn caller still cannot schedule a task or send to a thread through `loadCaller`.
- Risk: this is an isolation boundary. The reviewer confirms that no path lets an ordinary thread read a Nia conversation.

### Change 5. Log the settlement warning once per cause

- Problem: finding 9. 636 identical warnings in 5.5 hours.
- Change in `ThreadSettlementService.ts`, at both `logWarning` sites:
  - for an expected failure, log the error message without the stack; keep `Cause.pretty` when the cause contains a defect;
  - keep the last logged message per thread key in a map inside the service and skip a warning that repeats it;
  - remove the key when the lookup succeeds or the thread leaves the sweep, so a later failure is logged again.
- Test: extend `apps/server/src/orchestration-v2/ThreadSettlementService.test.ts`. Two sweeps with the same failure produce one warning. A different failure produces a second. A failure after a success is logged again.
- Risk: low. The failing lookup still runs on every sweep (Follow-ups).

### Implementation order

1. Change 1: `d4research-1cs`
2. Change 2: `d4research-jah` (blocked by `d4research-1cs`)
3. Change 3: `d4research-cs7` (blocked by `d4research-jah`)
4. Change 4: `d4research-uiu`
5. Change 5: `d4research-kcs`

Changes 4 and 5 are independent of the others. The IDs are Beads issues in the planning store.

## Changes I recommend not making

- Do not hand per-turn token usage for pi to stage 2. The fix needs a baseline of session totals that resets on a new session, a session switch, a fork and a process restart, and an interrupted turn stores different counters. It needs a design first (Follow-ups).
- Do not lower `sessionBudgetPercent` on this evidence. The context fill never exceeded 21.6%, so the setting did nothing in the period.
- Do not read the table in finding 5 as "Sonnet is cheaper than Opus". 27 of the 28 Sonnet turns are from 2026-11-07 and 2026-11-08 and the Opus turns are from 2026-11-08 to 2026-11-12. The requests differ.
- Do not widen `contentPathAllowed` to scripts or arbitrary home files. The 24 refusals came from one run. The path list is the boundary of what Nia reads without approval.
- Do not allow system-scope `systemctl status` or `df -h` without a path. They account for 3 refusals, and both limits are deliberate.
- Do not make local Qwen through pi the manager yet. The fixed prompt is 61,539 tokens, the first responses took 62 and 158 seconds, and the two turns read 1,270,591 and 845,211 input tokens.
- Do not add code for the worker-model mismatch or the opaque launch error. Both are fixed.
- Do not raise Nia's thread runtime mode so that she can launch `full-access` or `auto-accept-edits` threads. The 2 denials are the permission ceiling working. Changing it is a maintainer decision.
- Do not give a stuck-turn watchdog to stage 2. The cause of the long runs is not traced and `d4research-eqm` already owns recovery.

## Follow-ups

- Design per-turn token usage for the pi adapter (finding 8).
- Decide which tools and skills a Nia turn receives on pi. Evidence: 146 schemas sent, 25 MCP tools used.
- Back off the pull-request lookup that fails with "not found" on every sweep (finding 9).
- `t3_thread_list` does not filter Nia-owned threads, so a caller sees their titles. Decide whether to filter them. After change 4, Nia's own default list shows her conversations.
- `loadThreadCaller` (used by `request_secret`, `delegate_task`, `create_threads`) and `cancelTask` still deny a Nia caller. Decide per tool.
- Trace why 37 of 90 Nia session threads were created and never received a turn.
- Trace the 9.6-hour cancelled run and the 4.8-hour failed run.
- Find why `projection_thread_turn_usage` stopped on 2026-10-13 and why `provider_route_telemetry` is empty.
- Find why the prompt cache missed on the first request of the second Qwen turn.
- `D4AgentComposer.tsx` and `AgentMonitorSettings.tsx` (web and mobile) send the whole `d4Agent` object in a settings patch, and the server replaces the whole object (`packages/shared/src/serverSettings.ts`). A stale client can revert another client's change. No lost update was confirmed in this audit.

## Review

The review panel is incomplete: two of three reviewers ran.

- A Claude Fable subagent reproduced the raw counts and raised 13 points. The verified ones are applied: finding 1 is its discovery, change 4 is limited to user-turn list and read calls, and an unsupported `sessionBudgetPercent` recommendation and a Sonnet-against-Opus cost claim were removed.
- agy (Gemini 3.8 Flash) re-ran the queries and matched the counts. Its verified points are applied: the flag path in change 4, the idle-close explanation in finding 10 and the `--failed` note in change 2.
- Codex (`gpt-6-astra`) did not run. Both attempts stopped on the account usage limit.

## Appendix: query commands

Set `DB=~/.t3/userdata/statev2.sqlite` and `NIA=448e3241-64c0-43bc-b5e7-d7112bba510e` (the Nia project ID in this environment).

Runs by model and status (finding 7):

```sh
sqlite3 -readonly "$DB" "select coalesce(r.provider_instance_id,r.provider) as inst,
  coalesce(json_extract(r.payload_json,'\$.modelSelection.model'),'?') as model, r.status, count(*) as n,
  cast(avg((julianday(r.completed_at)-julianday(r.requested_at))*86400) as int) as avg_s,
  cast(max((julianday(r.completed_at)-julianday(r.requested_at))*86400) as int) as max_s
  from orchestration_v2_projection_runs r
  join orchestration_v2_projection_threads t on t.thread_id=r.thread_id
  where t.project_id='$NIA' and r.requested_at>='2026-10-29'
  group by inst, model, r.status order by n desc limit 30;"
```

Tool calls and failures (findings 2 to 4):

```sh
sqlite3 -readonly "$DB" "select json_extract(i.payload_json,'\$.toolName') as tool, i.status, count(*)
  from orchestration_v2_projection_turn_items i
  join orchestration_v2_projection_threads t on t.thread_id=i.thread_id
  where t.project_id='$NIA' and i.updated_at>='2026-10-29' and i.type='dynamic_tool'
  group by tool, i.status order by count(*) desc limit 80;"
```

Refused host reads (finding 4):

```sh
sqlite3 -readonly "$DB" "select json_extract(i.payload_json,'\$.input.command'),
  substr(json_extract(i.payload_json,'\$.output.error'),1,120)
  from orchestration_v2_projection_turn_items i
  join orchestration_v2_projection_threads t on t.thread_id=i.thread_id
  where t.project_id='$NIA' and i.updated_at>='2026-10-29' and i.type='dynamic_tool'
  and i.status='failed' and json_extract(i.payload_json,'\$.toolName')='mcp__t3-code__d4_agent_read_host'
  limit 60;" | sort | uniq -c | sort -rn
```

Classifier check (finding 1), run from `apps/server`:

```sh
node -e "import('./src/d4Agent/hostReadOnly.ts').then(m => console.log(m.classifyHostReadOnly('systemctl --user status -Hroot@10.0.0.1')))"
```

Context fill and pi session totals (findings 5 and 8):

```sh
sqlite3 -readonly "$DB" "select max(json_extract(p.payload_json,'\$.tokenUsage.usedTokens')),
  max(json_extract(p.payload_json,'\$.tokenUsage.maxTokens'))
  from orchestration_v2_projection_provider_turns p
  join orchestration_v2_projection_threads t on t.thread_id=p.thread_id
  where t.project_id='$NIA' and t.title like 'Nia%' and t.created_at>='2026-10-29'
  and json_extract(p.payload_json,'\$.tokenUsage.maxTokens')>=200000;"
```

Nia threads without runs (finding 10):

```sh
sqlite3 -readonly "$DB" "select count(*),
  sum((select count(*) from orchestration_v2_projection_runs r where r.thread_id=t.thread_id)=0),
  sum(t.archived_at is not null)
  from orchestration_v2_projection_threads t
  where t.project_id='$NIA' and t.created_at>='2026-10-29' and t.title like 'Nia%';"
```

Manager token usage (finding 5):

```sh
python3 - <<'EOF'
import json, os, statistics
from collections import defaultdict
state = json.load(open(os.path.expanduser("~/.t3/userdata/d4-agent/state.json")))
groups = defaultdict(list)
for entry in state["usage"]:
    groups[entry["attributes"]["gen_ai.request.model"]].append(entry["attributes"])
for model, rows in groups.items():
    inputs = [r["gen_ai.usage.input_tokens"] for r in rows if "gen_ai.usage.input_tokens" in r]
    outputs = [r.get("gen_ai.usage.output_tokens", 0) for r in rows]
    cache = sum(r.get("gen_ai.usage.cache_read.input_tokens", 0) for r in rows)
    print(model, len(rows), sum(inputs), cache, sum(outputs),
          int(statistics.median(inputs)) if inputs else None)
EOF
```

Settlement warnings (finding 9), from a saved copy of the server journal:

```sh
rg -c "automatic thread settlement skipped" journal.txt
rg -c "    at file://" journal.txt
```
