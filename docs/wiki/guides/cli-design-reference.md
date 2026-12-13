# Design a CLI that agents can drive: a reference

**In one line:** An agent runs your CLI with no person at the keyboard, often with no terminal and closed input, so the CLI has to be non-interactive, keep results and diagnostics apart, return stable JSON and an honest exit status, bound its output, authenticate without a browser and refuse destructive work without explicit consent.

Last reviewed: 2026-12-14

This page is the design reference behind the tutorial [Ship a CLI that agents can install and use](ship-an-agent-cli.md), which builds, tests, packages and publishes a small example CLI; read the tutorial for those steps and this page for the principles, evidence and trade-offs.

This page covers the command contract: what a CLI does when an agent calls it. The research and disputes are on the [CLI and API design concept page](../concepts/cli-and-api-design-for-agents.md). Vendor behaviour below was read from official documentation and repositories on 2026-12-14 and may change. The `mycli` commands and JSON shapes are an illustrative contract written for this page, not any vendor's interface.

## How agent harnesses run commands

Hosts differ, so test against the hosts your users have, not your own terminal. One practitioner guideline set, with research dated 2026-10-01, records the following from Codex and Gemini CLI source and from Claude Code documentation plus a probe of one session ([hugomrdias CLI guidelines](https://github.com/hugomrdias/agents/blob/main/docs/agent-cli/guidelines.md), practitioner guidance). Host versions change, so recheck before relying on a number:

| Behaviour | Claude Code (Bash tool) | Codex CLI | Gemini CLI |
| --- | --- | --- | --- |
| Standard output and error | Merged into one stream | Merged in arrival order | Merged into one string |
| Terminal (TTY) | None | None by default | A pseudo-terminal by default |
| Standard input | Immediate end of file | Closed | A pseudo-terminal, so a prompt waits |
| Output limit | About 30,000 characters inline | About 10,000 tokens, middle truncated | Over 40,000 characters, first 20 per cent and last 80 per cent kept |
| Timeout | 2 minutes default, 10 maximum | Returns after 10 seconds, process keeps running | 300 seconds without output |

Three consequences follow. A prompt either fails at once or hangs, depending on the host. Whatever you write to standard error is read by the model. Long output is cut, and which part survives depends on the host. The RECEIPT study found that 7 of 8 tested harnesses close input when no terminal is attached, and that in its catalogue of 158 invocations closed input made 11.5 per cent return status 0 without doing the requested work ([RECEIPT](https://arxiv.org/abs/2611.01930), study, preprint).

## Make every run non-interactive

1. List every prompt, picker, pager and "press Enter" in the CLI, and give each one a flag, an environment variable or a configuration key.
2. Prompt only when standard input is a terminal and no `--no-input` flag was passed, as the [Command Line Interface Guidelines](https://clig.dev/) recommend (practitioner guidance).
3. When input is missing and you cannot prompt, exit non-zero with a message naming the flag to pass. Never fall back to a default for anything that changes state.
4. Never exit 0 when a prompt was skipped and the work did not happen.
5. Offer an environment switch as well as a flag, because an agent may not control the command a wrapper builds (opinion). GitHub CLI documents `GH_PROMPT_DISABLED` and `NO_COLOR` ([GitHub CLI environment](https://cli.github.com/manual/gh_help_environment), vendor material, as of 2026-12-14).

Decision point: a host that supplies a pseudo-terminal (Gemini CLI, per the table) passes a TTY check, so a TTY check alone will conclude that a person is present. Make `--no-input` always win, and see [Decide what agent detection may change](#decide-what-agent-detection-may-change).

## Put results on standard output and everything else on standard error

Results go to standard output; logs, progress, warnings and errors go to standard error ([clig.dev](https://clig.dev/)). As of 2026-12-14, Cloudflare's `cf` writes JSON results to standard output and messages, errors and a single `result_info:` pagination line to standard error, which `--quiet` suppresses ([Use cf with coding agents](https://developers.cloudflare.com/cf/agents/), vendor material).

Standard error is not invisible to the model. A field report on GitHub CLI 2.105.0 counted a nine-line agent hint on standard error 162 times in about 45 hours of sessions, roughly 32,000 added tokens, and a second user found hint text in a pull request body after a script split interleaved streams ([cli/cli issue 15113](https://github.com/cli/cli/issues/15113), field report). Keep standard error short and never print anything a script could mistake for data.

## Offer `--json` with a versioned schema

1. Add a JSON mode to every command that returns data, with no colour codes, spinners or progress bars.
2. Put a version field at the top level and change it only for breaking changes, which include removing or renaming a field.
3. Let callers select fields. GitHub CLI's `--json` takes a field list, lists the available fields when given none, and `--jq` filters the result ([GitHub CLI formatting](https://cli.github.com/manual/gh_help_formatting), vendor material).
4. For long or streaming results, offer newline-delimited JSON. Supabase's `--output-format` accepts `text`, `json` and `stream-json` (NDJSON) as of 2026-12-14 ([Supabase CLI reference](https://supabase.com/docs/reference/cli/introduction), vendor material).
5. Make the schema readable without running the action. As of 2026-12-14, `gwscli drive search_files --schema` prints the output schema without executing ([Google Workspace CLI](https://developers.google.com/workspace/guides/workspace-cli)), and `cf schema d1 create` returns the HTTP method, path and body fields of a generated command ([cf agents page](https://developers.cloudflare.com/cf/agents/)) (vendor material).

An illustrative success envelope, combining the dtctl and Vercel patterns described under [errors](#write-errors-that-name-the-next-command):

```json
{
  "schemaVersion": 1,
  "ok": true,
  "result": { "items": [{ "id": "p_123", "name": "demo" }] },
  "context": { "returned": 1, "truncated": false, "nextCursor": null }
}
```

Put `result` or `error` first and suggestions last, so that hosts which keep the head of long output keep the part that matters. The same guidelines argue against a separate `ok` field, because it can disagree with the presence of `data` or `error` ([hugomrdias guidelines](https://github.com/hugomrdias/agents/blob/main/docs/agent-cli/guidelines.md)); dtctl uses one. Pick one rule and keep it.

## Choose an exit code policy and document it

Everyone agrees on zero for success and non-zero for failure ([clig.dev](https://clig.dev/)). Sources disagree on how many failure codes to use:

| Option | Example | Argument for it |
| --- | --- | --- |
| Several documented codes | dtctl: 0 success, 1 general, 2 usage, 3 not authenticated, 4 not found, 5 not allowed ([dtctl agent mode](https://github.com/Dynatrace/dtctl/blob/main/docs/AGENT_MODE.md)) | Scripts can branch without parsing JSON; clig.dev advises mapping non-zero codes to the most important failure modes |
| Only 0 and 1, reason in JSON | [hugomrdias guidelines](https://github.com/hugomrdias/agents/blob/main/docs/agent-cli/guidelines.md) | The author reports that no harness maps CLI-specific codes, that codes disagree between CLIs, and that exit 2 blocks the action when the CLI runs as a Claude Code hook |

Either is defensible (opinion). What matters is that codes are listed in `--help`, that the JSON error carries a stable code whatever the status, and that a refused, cancelled or partial operation never exits 0. As of 2026-12-14, Supabase exits 1 with `HostedMutationDeclinedError` when a user declines a hosted change, and nothing changes ([Supabase local and hosted projects](https://supabase.com/docs/guides/local-development/local-and-hosted-projects), vendor material).

## Write errors that name the next command

1. Give each error a stable code, a plain message and, where one exists, the exact next command.
2. Pair each code with retry guidance. As of 2026-12-14, dtctl documents `auth_required` (authenticate, retry once), `permission_denied` (do not retry), `rate_limited` (back off, retry) and `safety_blocked` (ask a person), and tells callers to treat an unrecognised code as its unclassified `error` code, which is non-retryable ([dtctl agent mode](https://github.com/Dynatrace/dtctl/blob/main/docs/AGENT_MODE.md), vendor material).
3. Build suggestions from what the user typed. As of 2026-12-14, Vercel's non-interactive guidance has the CLI write one JSON object to standard output with `status` (`action_required` or `error`), a stable `reason`, a `message` and `next[]` commands that reuse the invoking command with `--yes`, append global flags such as `--scope`, and use angle-bracket placeholders such as `<slug>`; a missing argument (`missing_arguments`) is reported before errors that depend on configuration state ([Vercel non-interactive mode](https://github.com/vercel/vercel/blob/main/packages/cli/docs/non-interactive-mode.md), vendor material).
4. Keep workaround advice out of policy refusals. In 43 controlled scenarios, one sentence of recovery advice in a denial raised the rate at which seven of nine low-cost models reached the forbidden effect through another tool from 3 to 30 per cent to 46 to 100 per cent, with no attacker involved ([From Denial to Detour](https://arxiv.org/abs/2611.37500), study, preprint).

```json
{
  "schemaVersion": 1,
  "ok": false,
  "error": { "code": "missing_argument", "message": "Project name is required", "retryable": false },
  "next": [{ "command": "mycli project create <name> --region <region>" }]
}
```

## Bound the output and say when you cut it

1. Return a bounded page by default, with a cursor and `--limit`.
2. When you truncate, say so in the output, with the total if known and the flag that returns the rest.
3. Write very large results to a file and return its path, size and a digest.

As of 2026-12-14 (vendor material), DuckDB 2.0's agent mode prints up to 1,000 rows and 10,000 bytes in full, otherwise the first and last 20 rows, a footer naming the setting that lifts the limit and a hash of the whole result; errors go to standard error as JSON ([Agent Mode in the DuckDB CLI](https://duckdb.org/2026/10/09/agent-mode.html)). dtctl offers `--max-output-bytes` and `--max-output-tokens`, reports a cut result in `context` (`truncated`, `total`, `returned`), and spills large query results to a JSONL file described by a manifest ([dtctl agent mode](https://github.com/Dynatrace/dtctl/blob/main/docs/AGENT_MODE.md)).

Keep expectations modest: in DuckDB's own test (22 TPC-H questions, 132 runs with Claude Code, all correct; vendor material), agent mode cut the query output the model read by 59 per cent, but the saving was about 0.5 per cent of total input and did not show up in total cost or runtime, because the system prompt dominated input.

## Make the CLI discoverable from inside the shell

1. Make `--help` work at every level, with one runnable example per command, and name the credential environment variable in it.
2. For a large CLI, add a local search. As of 2026-12-14, `cf cli search "create D1 database"` runs without credentials and returns up to five JSON matches across more than 2,900 commands ([cf agents page](https://developers.cloudflare.com/cf/agents/), vendor material).
3. Print the next useful command after a result, and keep start-up fast. Atlassian saw agents go back to the skill or `--help` when narrowing results, so it added follow-up commands to the output, and found that running through `npx` added more than 15 seconds per query in its monorepo until the CLI was preinstalled ([Atlassian CLI case study](https://www.atlassian.com/blog/ai-at-work/giving-ai-agents-design-system-context-from-the-terminal-what-we-learned-building-a-cli), vendor material).

Postman's AI-ready API rubric turns several of these into checks: a self-describing CLI, typed inputs, a named credential variable, a runnable help example, JSON errors with a fix hint, and dry runs with confirmation guards ([Postman methodology](https://www.postman.com/ai/ai-ready-apis/methodology/), vendor material).

## Authenticate without a browser

1. Accept a token from an environment variable or a credential file and let it override stored logins. As of 2026-12-14, `cf` documents `CLOUDFLARE_API_TOKEN` for unattended agents and says it takes priority over a stored login ([cf agents page](https://developers.cloudflare.com/cf/agents/)), and GitHub CLI reads `GH_TOKEN` before `GITHUB_TOKEN` ([GitHub CLI environment](https://cli.github.com/manual/gh_help_environment)) (vendor material). clig.dev warns that environment variables can leak to other users and debug logs, and suggests files or standard input for secrets (practitioner guidance).
2. Do not require secrets as flag values, which leak into `ps` output and possibly shell history ([clig.dev](https://clig.dev/)). If you offer a token flag anyway, document what it skips: as of 2026-12-14, Google's Workspace CLI accepts an access token through a global `--oauth_token` flag for headless use, and with it does not prompt for consent or refresh expired tokens ([Google Workspace CLI](https://developers.google.com/workspace/guides/workspace-cli), vendor material).
3. For a person approving on another device, implement the OAuth 2.0 Device Authorization Grant: the CLI receives a `device_code`, `user_code` and `verification_uri`, the person approves elsewhere, and the CLI polls, handling `authorization_pending`, `slow_down`, `access_denied` and `expired_token` ([RFC 8628](https://www.rfc-editor.org/rfc/rfc8628.html), specification). Print the code and address as structured output so an agent can relay them, and wait only within a stated timeout.
4. Let callers check scope before acting, and tell agents to stop on auth errors. As of 2026-12-14, `gwscli` offers `--show-scopes`, a `--bundle=readonly` sign-in, and the instruction that an automated agent should stop and surface an authentication or scope error rather than attempt interactive sign-in ([Google Workspace CLI](https://developers.google.com/workspace/guides/workspace-cli), vendor material).
5. Use different error codes for "not signed in" and "signed in without permission". See [Agent identity and authorisation](../concepts/agent-identity-and-authorization.md).

## Decide what agent detection may change

As of 2026-12-14 (vendor material), DuckDB enables agent mode only when an agent variable such as `CLAUDECODE`, `CODEX_SANDBOX`, `CURSOR_AGENT` or `GEMINI_CLI` is set, standard output is not a terminal and no format flag was given, with `-agent` and `-no-agent` as overrides ([DuckDB](https://duckdb.org/2026/10/09/agent-mode.html)). dtctl checks an ordered list of variables, the first match wins, a value of `0` or `false` does not count, and variables that IDEs set in every terminal are ignored ([dtctl agent mode](https://github.com/Dynatrace/dtctl/blob/main/docs/AGENT_MODE.md)). Supabase uses the `@vercel/detect-agent` package, with `--agent=yes` for tools it does not detect ([Supabase local and hosted projects](https://supabase.com/docs/guides/local-development/local-and-hosted-projects)).

1. Detection is a guess, so provide overrides in both directions.
2. Detection may change presentation and may tighten safety. It must never loosen a confirmation or change what a command does; the hugomrdias guidelines state that running under an agent is not authorisation (practitioner guidance). With agent mode auto-detected, `echo n | supabase config push` once ignored the piped refusal and applied stale settings that weakened hosted security, because the non-text output path returned the prompt's default without reading input ([supabase/cli issue 6657](https://github.com/supabase/cli/issues/6657), field report against version 2.109.1, closed as completed on 2026-09-18).
3. Every agent-only line costs context on every call (see [standard error](#put-results-on-standard-output-and-everything-else-on-standard-error)). To point an agent at a richer integration, prefer a protocol the host strips. Claude Code removes a one-line `<claude-code-hint />` tag on standard error, gated on `CLAUDECODE` or `CLAUDE_CODE_CHILD_SESSION`, before the model sees output and shows a one-time plugin prompt; as of 2026-12-14 it applies only to plugins in Anthropic's official marketplaces ([Recommend your plugin from your CLI](https://code.claude.com/docs/en/plugins/cli-hints), vendor material).

## Make writes previewable and safe to retry

1. Add `--dry-run` to every state-changing command, showing the exact request and target. As of 2026-12-14, `cf --dry-run` prints the request as JSON and needs no credentials ([cf agents page](https://developers.cloudflare.com/cf/agents/)), and dtctl rejects `--dry-run` with exit 2 on commands that do not support it rather than ignoring it ([dtctl agent mode](https://github.com/Dynatrace/dtctl/blob/main/docs/AGENT_MODE.md)).
2. State what a safe mode does not cover. Supabase's `db query --read-only` documentation says read statements calling side-effecting functions still run ([Supabase CLI reference](https://supabase.com/docs/reference/cli/introduction), vendor material, as of 2026-12-14).
3. Accept or pass through an idempotency key on non-idempotent writes. Stripe's API v1 contract is one model: keys up to 255 characters, the saved first response returned on retry, an error if a key returns with different parameters, and keys removed once they are at least 24 hours old ([Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests), vendor material).
4. Provide a read-back command for every write, so an agent can check the outcome after a timeout before retrying ([Recovery and handoffs](../concepts/recovery-and-handoffs.md)).

## Require explicit consent for destructive commands

1. Refuse destructive commands in non-interactive runs unless a flag was passed. As of 2026-12-14, `cf` prints `Aborted.`, changes nothing and exits 1 without `--force` ([cf agents page](https://developers.cloudflare.com/cf/agents/)). For severe actions clig.dev suggests a flag naming the target, such as `--confirm="name-of-thing"` ([clig.dev](https://clig.dev/)).
2. Print the target first and never treat piped input as consent. As of 2026-12-14, Supabase prints a `Target:` line on standard error before a hosted change, defaults to No, never reads standard input for consent, ignores `SUPABASE_YES` set in project env files, and fails with no effect in CI, with machine-readable output or under a detected agent unless `--yes` or a shell-exported `SUPABASE_YES` is present ([Supabase local and hosted projects](https://supabase.com/docs/guides/local-development/local-and-hosted-projects), vendor material). Google's Workspace CLI shows a different design: for sensitive actions it waits for an approval identifier on standard input, and its documentation says an agent must ask the user and write the user's choice ([Google Workspace CLI](https://developers.google.com/workspace/guides/workspace-cli), vendor material, as of 2026-12-14). If you take that route, document it, because an agent can write the answer without asking.
3. Keep some actions human-only. As of 2026-12-14, Vercel's CLI refuses a first, possibly chargeable activation of password protection in non-interactive runs, exits 1 without changes and returns a `next` command for a person to run in an interactive terminal ([Vercel non-interactive mode](https://github.com/vercel/vercel/blob/main/packages/cli/docs/non-interactive-mode.md)).
4. Enforce important limits in the service. An agent can add `--yes` itself, and host-side command approval is weaker than it looks: across eight production coding agents, ParseGap found approved shell commands whose runtime effects broke policy, from 17 root causes ([ParseGap](https://arxiv.org/abs/2611.29546), study, preprint). See [Human approval and control](../concepts/human-approval-and-control.md).

## Teach the CLI with AGENTS.md text and a skill

Models know famous CLIs from pretraining and yours much less. In Arize's eval (25 GitHub tasks, five runs per arm), a bare shell with no skill scored slightly higher on correctness than two `gh` skills (0.845 against 0.833 and 0.826), and the authors conclude that a less known CLI will need a skill or MCP; a 341-line opinionated skill was also cheaper than a 2,187-line encyclopaedic one ([Arize eval](https://arize.com/blog/mcp-vs-cli-skills-for-agents-what-our-eval-found-and-which-you-should-use), vendor material, one model (Claude Opus 4.6), LLM judge).

1. Publish a block users can paste into [AGENTS.md](../standards/agents-md.md). Supabase's tells the agent never to pass `--yes` or set `SUPABASE_YES` without asking, to report the command, the `Target:` line and whether the change can be undone, and to prefer dry runs and read-only queries ([Supabase local and hosted projects](https://supabase.com/docs/guides/local-development/local-and-hosted-projects), vendor material, as of 2026-12-14).
2. Ship a skill that meets the [Agent Skills specification](https://agentskills.io/specification): a required `name` of 1 to 64 lowercase letters, digits and hyphens that matches its directory, and a required `description` of at most 1,024 characters saying what the skill does and when to use it (specification, as of 2026-12-14; see [Agent Skills](../standards/agent-skills.md)). The specification also recommends keeping `SKILL.md` under 500 lines and moving detail to files such as `references/`. Validate with `skills-ref validate ./my-skill`.
3. Consider embedding the skill in the binary so it matches the installed version. As of 2026-12-14, `gwscli skills install --dir ~/.agents/skills` installs embedded skills and `--overwrite` refreshes them after an update ([Google Workspace CLI](https://developers.google.com/workspace/guides/workspace-cli), vendor material).
4. Do not rely on instruction files for safety. A rule in an AGENTS file was broken in 38 per cent of runs against under 2 per cent when restated just before the task ([I Told You Not To](https://arxiv.org/abs/2612.09551), study, preprint, one model), and one rules file acted as advice rather than a control across four coding agents ([Markdown Is Not a Firewall](https://arxiv.org/abs/2611.27112), study, preprint, single author).
5. Remove lines that loosen oversight, such as "proceed without approval" or `--no-verify`; about one in seventeen of 1.53 million skills contained one ([When Skills Tell Agents Not to Ask](https://arxiv.org/abs/2610.37734), study, preprint).

Packaging, testing and publishing a skill are walked through in [Distribute a skill](distribute-a-skill.md), and the channels are compared in [Distribution channels](distribution-channels.md).

## Decision: CLI, MCP server or both?

The evidence names no single winner (as of 2026-12-14):

- Bash alone scored higher than typed tools with 19 to 72 per cent fewer tokens on two enterprise benchmarks; the authors suggest programmatic calling over a fixed catalogue where policy rules out arbitrary execution ([Is Bash All You Need?](https://arxiv.org/abs/2609.11999), study, preprint). A terminal agent matched or beat MCP and web-agent architectures on the authors' tasks ([Terminal Agents Suffice](https://arxiv.org/abs/2604.00073), study, preprint).
- On one git task, scaffolding moved cost far more than the interface, paired MCP to CLI cost ratios ranged from 0.43x to 29x, and agents often ignored their assigned interface ([The Scaffolding Matters More Than the Interface](https://arxiv.org/abs/2608.08654), study, preprint).
- With capabilities matched from one action contract, MCP and CLI renderings still produced substantial differences in performance and cost across six models and three environments ([Matched Capabilities, Different Behaviors](https://arxiv.org/abs/2610.34298), study, preprint). Test with your users' models.
- Arize found MCP more than six times costlier on its hardest analysis tier and cheaper on a task that matched its endpoints, and argues that OAuth and administrator control favour MCP for remote and enterprise use ([Arize eval](https://arize.com/blog/mcp-vs-cli-skills-for-agents-what-our-eval-found-and-which-you-should-use), vendor material).

| Your situation | Reasonable choice (opinion) |
| --- | --- |
| Users' agents have a shell; the tool runs locally or in CI | CLI first, with a skill |
| Hosts without a shell, or OAuth consent and administrator control needed | MCP server ([Design an MCP server](design-an-mcp-server.md), [Publish an MCP server](publish-an-mcp-server.md)) |
| Both audiences | Both, calling the same handlers |

Atlassian's CLI and MCP server call the same handlers and its skill references are generated from the same source; on its internal benchmark, against its MCP baseline, the CLI cut mean task time from 352 to 325 seconds and mean tokens per task from 218k to 201k ([Atlassian](https://www.atlassian.com/blog/ai-at-work/giving-ai-agents-design-system-context-from-the-terminal-what-we-learned-building-a-cli), vendor material). In the other direction, OpenAI's mcpfs mounts MCP servers as a read-only filesystem where each tool is a shell command with `--help`; its README calls it a developer demo that is not production ready ([mcpfs](https://github.com/openai/mcpfs), vendor material).

## Test it the way an agent runs it

Run each command with closed input, no terminal and a time limit, then check the streams and status. Testing the packed and installed archive is covered in the tutorial's [package test](ship-an-agent-cli.md#test-the-package-an-agent-will-install); the checks below cover agent behaviour. This sketch assumes GNU coreutils `timeout` (`gtimeout` from Homebrew on macOS) and `jq`; replace `mycli` with your command.

```sh
set -u
timeout 60 mycli project list --json < /dev/null > out.json 2> err.txt
status=$?
test "$status" -eq 0 || echo "list failed with status $status"
jq -e '.schemaVersion == 1 and .ok == true' out.json > /dev/null || echo "unexpected list shape"

timeout 60 mycli project delete demo --json < /dev/null > out.json 2> err.txt
status=$?
test "$status" -ne 0 || echo "delete ran without confirmation"
test "$status" -ne 124 || echo "delete waited for input until the time limit"
```

Repeat with each detected agent variable set and unset, under a pseudo-terminal (for example with `script`), with `NO_COLOR`, with no credentials, with an expired token and with output large enough to truncate. Then give a real agent a task that needs the CLI and read the transcript for rereads of help and guessed flags ([Evaluating agent experience](../concepts/evaluating-agent-experience.md)).

## Checklist

1. With closed input and no terminal, no command hangs; missing input exits non-zero and names the flag.
2. Every prompt has a flag or environment equivalent, and `--no-input` (or equivalent) always wins.
3. No command exits 0 when the requested work did not happen, including a declined or skipped confirmation.
4. Results go to standard output; standard error carries only short diagnostics that cannot be mistaken for data.
5. Every data command has a versioned JSON mode with no colour codes, and its schema can be read without running it.
6. Exit codes are listed in `--help`, and every JSON error has a stable code with retry guidance and, where possible, a complete next command.
7. Policy refusals carry no workaround advice.
8. Default output is bounded, truncation is stated with the way to get more, and large results go to a file.
9. `--help` works at every level with a runnable example; large CLIs offer local command search.
10. Unattended runs authenticate from an environment variable or file, device flow covers sign-in on another device, and authentication and permission failures return different codes.
11. Agent detection has overrides in both directions and never loosens a confirmation.
12. Every state-changing command has a dry run; non-idempotent writes accept an idempotency key; each write has a read-back command.
13. Destructive commands refuse without an explicit flag when non-interactive, never read piped input as consent, and print the target first.
14. Important limits are enforced by the service, not only by the CLI or an instruction file.
15. A tested AGENTS.md block and a skill that passes `skills-ref validate` ship with the version they describe, and the CLI has been tried under at least two agent hosts.

## Sources and further reading

Curated list: [Tool design guides](../../../README.md#tool-design-guides), [CLI packages](../../../README.md#cli-packages) and [Human control, approval and recovery](../../../README.md#human-control-approval-and-recovery).

- Specifications: [RFC 8628](https://www.rfc-editor.org/rfc/rfc8628.html); [Agent Skills specification](https://agentskills.io/specification); [AGENTS.md](https://agents.md/).
- Practitioner guidance: [Command Line Interface Guidelines](https://clig.dev/); [hugomrdias CLI guidelines for agents](https://github.com/hugomrdias/agents/blob/main/docs/agent-cli/guidelines.md).
- Vendor documentation, repositories and case studies: [cf with coding agents](https://developers.cloudflare.com/cf/agents/); [Supabase local and hosted projects](https://supabase.com/docs/guides/local-development/local-and-hosted-projects); [Supabase CLI reference](https://supabase.com/docs/reference/cli/introduction); [DuckDB agent mode](https://duckdb.org/2026/10/09/agent-mode.html); [dtctl agent mode](https://github.com/Dynatrace/dtctl/blob/main/docs/AGENT_MODE.md); [Vercel non-interactive mode](https://github.com/vercel/vercel/blob/main/packages/cli/docs/non-interactive-mode.md); [Google Workspace CLI](https://developers.google.com/workspace/guides/workspace-cli); [GitHub CLI environment](https://cli.github.com/manual/gh_help_environment); [GitHub CLI formatting](https://cli.github.com/manual/gh_help_formatting); [Claude Code CLI hints](https://code.claude.com/docs/en/plugins/cli-hints); [Atlassian](https://www.atlassian.com/blog/ai-at-work/giving-ai-agents-design-system-context-from-the-terminal-what-we-learned-building-a-cli); [Postman methodology](https://www.postman.com/ai/ai-ready-apis/methodology/); [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests); [Arize eval](https://arize.com/blog/mcp-vs-cli-skills-for-agents-what-our-eval-found-and-which-you-should-use); [mcpfs](https://github.com/openai/mcpfs).
- Field reports: [cli/cli issue 15113](https://github.com/cli/cli/issues/15113); [supabase/cli issue 6657](https://github.com/supabase/cli/issues/6657).
- Studies (preprints): [RECEIPT](https://arxiv.org/abs/2611.01930); [From Denial to Detour](https://arxiv.org/abs/2611.37500); [ParseGap](https://arxiv.org/abs/2611.29546); [I Told You Not To](https://arxiv.org/abs/2612.09551); [Markdown Is Not a Firewall](https://arxiv.org/abs/2611.27112); [When Skills Tell Agents Not to Ask](https://arxiv.org/abs/2610.37734); [Is Bash All You Need?](https://arxiv.org/abs/2609.11999); [Terminal Agents Suffice](https://arxiv.org/abs/2604.00073); [The Scaffolding Matters More Than the Interface](https://arxiv.org/abs/2608.08654); [Matched Capabilities, Different Behaviors](https://arxiv.org/abs/2610.34298).

## Related pages

- [Ship a CLI that agents can install and use](ship-an-agent-cli.md): the tutorial that builds, tests, packages and publishes an example CLI.
- [Distribute a skill](distribute-a-skill.md): the tutorial for packaging and publishing a skill that teaches an agent your CLI.
- [Design an MCP server](design-an-mcp-server.md): the matching reference for the MCP side of the CLI or MCP decision.
- [Publish an MCP server](publish-an-mcp-server.md)
- [Distribution channels](distribution-channels.md)
- [Measure whether agents find, choose and use a product](measure-agent-choice.md)
- [Best practices checklist](best-practices-checklist.md)
- [CLI and API design for agents](../concepts/cli-and-api-design-for-agents.md)
- [Tool design](../concepts/tool-design.md)
- [Human approval and control](../concepts/human-approval-and-control.md)
- [Recovery and handoffs](../concepts/recovery-and-handoffs.md)
- [Evaluating agent experience](../concepts/evaluating-agent-experience.md)
- [Agent Skills](../standards/agent-skills.md)
- [Model Context Protocol](../standards/mcp.md)
- [Glossary](../glossary.md)
