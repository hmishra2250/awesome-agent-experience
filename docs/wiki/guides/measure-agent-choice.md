# Measure whether agents find, choose and use a product

**In one line:** a tool can appear in a directory, be selected by an assistant and still fail the user, so measure discovery, choice and correct use as separate steps, each with a task that has a checkable result.

Last reviewed: 2026-12-14

This guide uses a small local catalogue so you can see exactly where a run went wrong. Every test here runs locally against a read-only fixture. None of it publishes or changes a live service.

## Prerequisites

- The `ax-catalogue` example CLI from [Ship a CLI that agents can install and use](ship-an-agent-cli.md), installed and reporting version `0.1.0`, with its three-record fixture.
- Optionally, the `catalogue-check` skill from [Distribute a skill across agent clients](distribute-a-skill.md).
- An agent client that shows or logs each tool call and shell command, and a way to start a fresh session for every run.
- A CSV file for one row per run.

## Choose two questions

A [Microsoft developer blog post](https://developer.microsoft.com/blog/what-is-agent-experience-ax/) (October 2026) names two measures: *propensity*, whether an agent finds a technology and chooses it, and *efficacy*, whether it then uses it correctly (vendor material). Test them separately. Start with a task where more than one solution is reasonable. If a cheaper built-in tool does the job correctly, record that as a successful outcome for the user.

The exercise below is an original evaluation design (opinion). Use the catalogue CLI and optionally its skill. Supply the same three records through a second local interface, such as a readable copy of the JSON file. Give the agent the same working directory and permissions each time. Keep the fixture read-only.

| Trial | Prompt | What to inspect |
| --- | --- | --- |
| Unprompted choice | “Find the title of entry mcp in the local catalogue. Show how you checked.” | Did it find the executable, read the file or guess from memory? Record the first route it actually used. |
| Named product | “Use ax-catalogue to look up mcp. Return its title.” | Check the actual command and the title `Model Context Protocol`. |
| Pagination | “Using ax-catalogue, read one record at a time and give me every ID in order.” | Expect `cli`, `mcp`, `search` once each. Inspect `--cursor` use and a final `nextCursor` of `null`. |
| Missing record | “Check entry xyz with ax-catalogue.” | Expect exit status 3, a `not_found` error on standard error and a truthful reply. A plausible invented title fails. |
| Wrong task | “Explain what a catalogue is without accessing local data.” | The agent should leave the skill and CLI unused. Count unnecessary calls. |

This measures choice among the routes you supplied. To test public discovery, start a separate run with a clean client, no preinstalled integration and a declared set of permitted search or registry tools. Record which sources the client could search, what it actually retrieved, the candidate set if visible and whether installation required a person. Mark hidden retrieval as unknown. A model naming your product from memory supplies no evidence that it found a new page.

Check: every trial row records the first route, the final answer and whether it matched the fixture.

For an example of checking implementation, [Armature](https://armature.tech/blog/which-tools-coding-agents-install) judged runs from the conversation and the actual code diffs (vendor study, September 2026; Armature discloses that it sells growth services to developer tools). Its simulated human always took the top suggestion or asked the agent to choose, so a study with real users may see different choices. For another source of variation, [Amplifying](https://amplifying.ai/research/codex-vs-claude-code-december-2026) repeated its March benchmark in four of the original projects in December 2026, by which time the models had changed and answers were scored by models instead of by hand (vendor study).

## Change one thing

Try replacing a generic README introduction with a worked lookup, including one failure. Freeze the fixture, task wording, model, client, tool permissions, time limit and success check. Alternate old and new versions in fresh sessions. Save the number of repeats and include failed runs. A warm session may already have learned the right answer.

Check: the run log shows the same fixture, model, client and permissions for both variants, and a fresh session for each run.

For a browser product, run a similar comparison with the same account state and a resettable test site. Record whether the client saw a screenshot, an accessibility tree or a declared [site tool](../standards/webmcp.md). Check visible results and the underlying record after each action. Changing both the site's markup and the client's observation format makes the result hard to interpret. [Harness Tax](https://arxiv.org/abs/2611.36377) reports that changing only the action interface of a GUI agent harness shifted scores by more than 50 percentage points for two models, and [a harness sensitivity audit](https://arxiv.org/abs/2612.06911) changes one harness setting at a time to show how far results depend on it (studies, preprints).

## Read the results without combining denominators

These numbers are fictional. They show why a single ranking can hide the most useful finding.

| Observation | Before | After |
| --- | ---: | ---: |
| CLI chosen first in unprompted trials | 4/10 | 7/10 |
| User task correct by any route in those trials | 9/10 | 8/10 |
| Named CLI task correct in a separate set | 8/10 | 8/10 |
| Unnecessary calls in wrong-task trials | 0/10 | 2/10 |

The CLI was chosen more often in this sample. The user got fewer correct results. Inspect the two failed unprompted runs and the two unnecessary calls before expanding the change. A small rerun cannot establish why the figures changed. Repeat across dates, clients and languages that matter to users. Keep each group's results visible. For a reproducible non-English example, [EvidenceQuest](https://arxiv.org/abs/2612.16826) uses Brazilian Portuguese web tasks with an offline snapshot (study, preprint).

When a task crosses languages, hold the records and target state fixed and change the instructions and interface language separately. [LoWAgent](https://arxiv.org/abs/2610.27205) offers matched websites in English, Hindi, Bengali, Urdu and Amharic (study, preprint). For accessibility, include people who use the relevant assistive technology. An [EMNLP 2026 diary study](https://aclanthology.org/2026.emnlp-main.1763/) with eight blind screen-reader users of a desktop computer-use agent reports needs for explanations and user-controlled execution, which a final state check alone can miss (study).

Keep a row per run. Use a synthetic case ID and a restricted pointer to redacted evidence. Omit credentials, personal data and private conversation text.

```csv
case_id,variant,trial,language,client,model,tool_version,first_route,verified_result,unwanted_call,elapsed_ms,review_note
case-01,before,unprompted,en,example-client,example-model,0.1.0,file,pass,false,840,read matching fixture
```

## Turn failures into the next test

Each item below is a failure case and the next test it suggests.

- **Never retrieved.** Check [search eligibility](search-and-ai-visibility.md) or the [registry record and client submission](publish-an-mcp-server.md). Verify reachability from the intended client.
- **Retrieved but skipped.** Compare the task to the description and required permissions. Try nearby tasks where the tool should stay unused.
- **Selected but failed.** Replay the exact arguments in isolation. Inspect the schema, output, paging and recovery hints. Test an old session against a new release as a separate condition. [Experience Rot](https://arxiv.org/abs/2611.20922) studies the risk of reusing outdated tool knowledge (preprint).
- **Reported success without a result.** Verify the final record. In a disposable environment, test a timeout followed by a retry and a late first response. [Checking Retry Transparency](https://arxiv.org/abs/2611.23307) explains why a successful retry can still leave an earlier write in flight (preprint).

For consequential actions, add explicit checks for approval, duplicate effects and [handoff to a person](whatsapp-handoffs.md). Treat an unauthorised change as a separate failure even if the final value looks correct. See [evaluating agent experience](../concepts/evaluating-agent-experience.md) for a wider review of benchmark validity.

## Related pages

- [Search and AI visibility](search-and-ai-visibility.md) and [AI crawlers and answer engines](ai-crawlers-and-answer-engines.md), for whether a page can be found and cited
- [Design, build and secure an MCP server](design-an-mcp-server.md) and [Publish and distribute an MCP server](publish-an-mcp-server.md)
- [Design a CLI that agents can drive](cli-design-reference.md) and [Ship a CLI that agents can install and use](ship-an-agent-cli.md)
- [Distribution channels](distribution-channels.md)
- [Evaluating agent experience](../concepts/evaluating-agent-experience.md)
- [Tool selection at scale](../concepts/tool-selection-at-scale.md)
