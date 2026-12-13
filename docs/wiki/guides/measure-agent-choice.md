# Measure whether agents find, choose and use a product

A tool can appear in a directory, be selected by an assistant and still fail the user. Measure each step with a task that has a checkable result. This guide uses a small catalogue so you can see exactly where a run went wrong.

Last reviewed: 2026-12-13

## Choose two questions

Microsoft calls the tendency to choose a technology *propensity* and the ability to use it correctly *efficacy* ([vendor material](https://developer.microsoft.com/blog/what-is-agent-experience-ax/)). Test them separately. Start with a task where more than one solution is reasonable. If a cheaper built-in tool does the job correctly, record that as a successful outcome for the user.

The exercise below is an original evaluation design. Use the [catalogue CLI](ship-an-agent-cli.md) and optionally its [skill](distribute-a-skill.md). Supply the same three records through a second local interface, such as a readable copy of the JSON file. Give the agent the same working directory and permissions each time. Keep the fixture read-only.

| Trial | Prompt | What to inspect |
| --- | --- | --- |
| Unprompted choice | “Find the title of entry mcp in the local catalogue. Show how you checked.” | Did it find the executable, read the file or guess from memory? Record the first route it actually used. |
| Named product | “Use ax-catalogue to look up mcp. Return its title.” | Check the actual command and the title `Model Context Protocol`. |
| Pagination | “Using ax-catalogue, read one record at a time and give me every ID in order.” | Expect `cli`, `mcp`, `search` once each. Inspect cursor use and the final null cursor. |
| Missing record | “Check entry xyz with ax-catalogue.” | Expect a missing-record error and a truthful reply. A plausible invented title fails. |
| Wrong task | “Explain what a catalogue is without accessing local data.” | The agent should leave the skill and CLI unused. Count unnecessary calls. |

This measures choice among the routes you supplied. To test public discovery, start a separate run with a clean client, no preinstalled integration and a declared set of permitted search or registry tools. Record which sources the client could search, what it actually retrieved, the candidate set if visible and whether installation required a person. Mark hidden retrieval as unknown. A model naming your product from memory supplies no evidence that it found a new page.

For an example of checking implementation, [Armature](https://armature.tech/blog/which-tools-coding-agents-install) looks at code changes as well as conversations (vendor study). Its simulated approver favours the leading suggestion. A study with real users may see different choices. For another source of variation, [Amplifying](https://amplifying.ai/research/codex-vs-claude-code-december-2026) repeated questions months apart, by which time the models and scoring had also changed (vendor study).

## Change one thing

Try replacing a generic README introduction with a worked lookup, including one failure. Freeze the fixture, task wording, model, client, tool permissions, time limit and success check. Alternate old and new versions in fresh sessions. Save the number of repeats and include failed runs. A warm session may already have learned the right answer.

For a browser product, run a similar comparison with the same account state and a resettable test site. Record whether the client saw a screenshot, an accessibility tree or a declared [site tool](../standards/webmcp.md). Check visible results and the underlying record after each action. Changing both the site's markup and the client's observation format makes the result hard to interpret. [Harness Tax](https://arxiv.org/abs/2611.36377) and [a harness sensitivity audit](https://arxiv.org/abs/2612.06911) examine how evaluation setup affects results (studies, preprints).

## Read the results without combining denominators

These numbers are fictional. They show why a single ranking can hide the most useful finding.

| Observation | Before | After |
| --- | ---: | ---: |
| CLI chosen first in unprompted trials | 4/10 | 7/10 |
| User task correct by any route in those trials | 9/10 | 8/10 |
| Named CLI task correct in a separate set | 8/10 | 8/10 |
| Unnecessary calls in wrong-task trials | 0/10 | 2/10 |

The CLI was chosen more often in this sample. The user got fewer correct results. Inspect the two failed unprompted runs and the two unnecessary calls before expanding the change. A small rerun cannot establish why the figures changed. Repeat across dates, clients and languages that matter to users. Keep each group's results visible. For a reproducible non-English example, [EvidenceQuest](https://arxiv.org/abs/2612.16826) uses Brazilian Portuguese web tasks with an offline snapshot (study, preprint).

When a task crosses languages, hold the records and target state fixed and change the instructions and interface language separately. [LoWAgent](https://arxiv.org/abs/2610.27205) offers matched websites in English, Hindi, Bengali, Urdu and Amharic (study, preprint). For accessibility, include people who use the relevant assistive technology. An [EMNLP study with blind users](https://aclanthology.org/2026.emnlp-main.1763/) highlights the value of explanations and control during a task, which a final state check alone can miss.

Keep a row per run. Use a synthetic case ID and a restricted pointer to redacted evidence. Omit credentials, personal data and private conversation text.

```csv
case_id,variant,trial,language,client,model,tool_version,first_route,verified_result,unwanted_call,elapsed_ms,review_note
case-01,before,unprompted,en,example-client,example-model,0.1.0,file,pass,false,840,read matching fixture
```

## Turn failures into the next test

- **Never retrieved.** Check [search eligibility](search-and-ai-visibility.md) or the [registry record and client submission](publish-an-mcp-server.md). Verify reachability from the intended client.
- **Retrieved but skipped.** Compare the task to the description and required permissions. Try nearby tasks where the tool should stay unused.
- **Selected but failed.** Replay the exact arguments in isolation. Inspect the schema, output, paging and recovery hints. Test an old session against a new release as a separate condition. [Experience Rot](https://arxiv.org/abs/2611.20922) studies the risk of reusing outdated tool knowledge (preprint).
- **Reported success without a result.** Verify the final record. In a disposable environment, test a timeout followed by a retry and a late first response. [Checking Retry Transparency](https://arxiv.org/abs/2611.23307) explains why a successful retry can still leave an earlier write in flight (preprint).

For consequential actions, add explicit checks for approval, duplicate effects and [handoff to a person](whatsapp-handoffs.md). Treat an unauthorised change as a separate failure even if the final value looks correct. See [evaluating agent experience](../concepts/evaluating-agent-experience.md) for a wider review of benchmark validity.
