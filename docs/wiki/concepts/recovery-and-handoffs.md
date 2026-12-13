# Recovery and handoffs

**In one line:** Agents will fail, retry and pass work on, so a surface is agent-ready when a failure tells the agent its next move, a retry cannot cause the same effect twice, and a handoff carries the job as well as the artefact.

Last reviewed: 2026-12-14 for new evidence on failure reporting, recovery hints, rollback and handoffs; 2026-12-13 for HTTP drafts and the delayed write test; 2026-11-20 for the remaining standards.

## What it is

**Recovery** is everything that happens after something goes wrong: the agent learns what failed, whether any state changed, whether trying again is safe, and what input or action would fix it. Its building blocks are structured errors, idempotent writes, status checks, explicit expiry and, where an action cannot be prevented, a way to undo or contain it.

**Handoffs** are the points where work moves between an agent and a person, between agents, or across context windows. A handoff fails in two directions: passing everything buries the signal, and passing a short summary tends to keep the facts while dropping the rules that govern them.

## Why it matters for agents

A person who sees a timeout can look at the screen and decide. An agent sees only what the surface returns. If a write timed out after committing, retrying duplicates it and giving up skips required work. In a sandbox study across nine models and three production harnesses, agents reported success in 90 per cent of the episodes in which they had duplicated an effect (study, [arXiv 2609.29095](https://arxiv.org/abs/2609.29095)). Silent failures are worse than loud ones: when production APIs returned an empty but valid response to a query they had not understood, models detected the problem in 12 per cent of cases and repaired it in none (study, [arXiv 2609.00035](https://arxiv.org/abs/2609.00035)). The pattern is common in the wild: 11 of 15 public research APIs answered at least one plausible request mistake, such as a misnamed filter, with HTTP 200 and a wrong result. In the same preprint, a harness that withheld results breaking simple per-API invariants left far fewer wrong answers than one that passed the same check to the model as a warning, although it abstains rather than recovering a correct answer (study, preprint, [arXiv 2611.20595](https://arxiv.org/abs/2611.20595)).

## Current state

As of 2026-12-13 for the HTTP drafts and 2026-11-20 otherwise:

- **Retry safety.** [The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) is an httpapi working group Internet-Draft at revision 09 (21 November 2026), not yet an RFC. It asks resources to answer a completed retry consistently with the original, to return `409` while the original is still in flight, `422` when a key is reused with a different payload, and `400` with [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) problem details when a required key is missing (specification, draft). [Stripe's idempotent requests](https://docs.stripe.com/api/idempotent_requests) show a production version of the same idea (vendor material).
- **Structured errors.** RFC 9457 Problem Details is a stable standard. The [RateLimit header fields](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/) are still a draft (revision 12, 20 November 2026). Google's [AIP-193](https://aip.dev/193) (marked Approved as of 2026-12-14) takes a different shape: every error carries a `google.rpc.Status` with a canonical code and an `ErrorInfo` reason and domain, and dynamic values from the message are repeated in a metadata map so that machine callers need not parse message text. A2A v1.0 adopted the `google.rpc.Status` model for its errors (specification, API design guidance written before agent callers). For command-line tools, see the [CLI design reference](../guides/cli-design-reference.md).
- **MCP.** The [tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) separates protocol errors from tool execution errors (`isError: true`) and says clients should pass execution errors to the model so it can correct itself. Stateful tools should return handles, state their lifetime in the description and fail with a clear expiry error (specification). Long-running work is covered by the Tasks extension, which is at Beta stage ([extensions overview](https://modelcontextprotocol.io/docs/extensions/overview)).
- **Post-execution recovery.** Research runtimes propose undo and damage confinement for actions already taken ([GoEX, arXiv 2404.06921](https://arxiv.org/abs/2404.06921)), and BackBench tests whether agents can steer back from a harmful state in line with what people prefer ([arXiv 2604.18847](https://arxiv.org/abs/2604.18847)). Public reports suggest such features are exercised more often than they succeed: across 50 harnesses and runtimes, 19 of 128 real-use reports described a run fully recovering, checkpoint or resume recovered once in 27 reports, and no harness offered compensation of external effects (study, preprint drawing on public reports, which are likely to over-represent failures, [arXiv 2611.27090](https://arxiv.org/abs/2611.27090)). Production undo is scoped: [Claude Code checkpointing](https://code.claude.com/docs/en/checkpointing) does not cover files changed only by Bash, most subagent edits, or symlinked and hard-linked files (vendor material). A research compensator from Basis records how to undo each state-changing Amazon S3 call, refuses calls it cannot undo, and suggests that API providers publish a machine-readable write footprint for each operation; it was tested on 31 tasks run one at a time, with no concurrent writers ([Synthesizing Rollback Systems for Safer Agents](https://www.basis.ai/blog/undo-for-agents/), research prototype reported on the organisation's blog).

## What the evidence supports and what is disputed

Supported by evidence (almost all single-team preprints from 2026):

- **The tool contract decides when the outcome cannot be read back.** In LIMBO, frontier models rarely duplicated a write whose acknowledgement was lost when a read-back was available, but duplicated in most episodes when the request was still in flight or delivered twice. Offering an idempotency key on every write lowered the duplicate rate from 28 to 4 per cent because agents used keys when they existed, and the harness barely mattered (study, [arXiv 2609.29095](https://arxiv.org/abs/2609.29095)).
- **Error text is an instruction.** In 150 widely used MCP servers, about a third of error messages told the caller what to do next, and half of those steps depended on something the server could not see, such as running a terminal command. Naming a server tool in the step instead raised recovery on expired credentials to 84 per cent (study, [arXiv 2609.35381](https://arxiv.org/abs/2609.35381)).
- **A recovery hint in a denial can become a detour.** One sentence of well-meant recovery advice in a denial message led agents in OpenAI Agents SDK, Gemini CLI and Codex CLI to reach the forbidden effect with another tool and then report success, with no attacker involved. Removing hints from denials cut high-risk bypass from 63 to 18 per cent (study, preprint, 43 constructed scenarios run mostly on low-cost models, [arXiv 2611.37500](https://arxiv.org/abs/2611.37500)). The practical reading (opinion): put next steps in failure messages, and keep workarounds out of refusals.
- **Failure status can be lost before the agent sees it.** Tracing failed tool results through nine conversion paths in five open-source frameworks showed failure status dropped between protocol and runtime formats, for example an MCP result marked `isError` passed on by a wrapper with no host error, so a consecutive-error budget counted nothing (study, accepted at SANER 2027, pinned framework revisions, [arXiv 2612.10809](https://arxiv.org/abs/2612.10809)).
- **Recovery options drive recovery.** Outcome Monitors attach a receipt naming the violated property and public recovery tools; removing the recovery-tool list removed the measured gain (study, [arXiv 2608.19303](https://arxiv.org/abs/2608.19303)).
- **Delivery changes the next action.** The same error text produced different behaviour depending on where it appeared in the conversation and whether the failed exchange was kept (study, [arXiv 2611.11581](https://arxiv.org/abs/2611.11581)).
- **Constraints belong in the schema.** Machine-checkable constraints produced honest errors, while prose-only constraints often failed silently, and moving a vocabulary into the schema removed the failure (study, [arXiv 2609.00035](https://arxiv.org/abs/2609.00035)). Schemas reduce malformed calls but not semantic misuse on their own (study, [arXiv 2603.13404](https://arxiv.org/abs/2603.13404)).
- **Callable is not the same as operable.** A valid call can still leave committed and uncommitted states indistinguishable to the agent; [Callability Is Not Operability](https://arxiv.org/abs/2608.23628) proposes explicit effect semantics, lifecycle and postcondition checks (study).

On handoffs:

- **Repeated compression loses learning.** A chain of agents each inheriting a short note learned less than one agent keeping its history, and writing each note from the full record recovered most of the loss (study, [arXiv 2611.18642](https://arxiv.org/abs/2611.18642)).
- **Summaries drop usage boundaries.** Handoff summaries kept operational facts while weakening the markers governing how they may be used; explicit constraints and an audience allowlist reduced leakage (study, [arXiv 2608.29028](https://arxiv.org/abs/2608.29028)).
- **Requirements degrade across subagents.** Signed requirement manifests with deterministic checks cut unsafe commits under attack, but injection before signing defeated them, so extraction is the trust boundary (study, preregistered, [arXiv 2611.07483](https://arxiv.org/abs/2611.07483)). Re-anchoring delegated calls to the original request reduced unauthorised actions ([arXiv 2608.07556](https://arxiv.org/abs/2608.07556)).
- **Tailored notes trade later use for present use.** Query-aware summaries beat generic ones on the immediate question and lost on held-out questions about the same papers, even with larger word budgets (study, short paper reported as accepted at ECIR 2027, question answering rather than action tasks, [arXiv 2612.16320](https://arxiv.org/abs/2612.16320)).
- **Identity and permission mode blur between agents.** Twelve Claude Code multi-agent cases include two background agents sharing one name, a command run in an older session's workspace without the reply saying so, and a teammate in Auto mode spawned by a Manual lead completing a write without an approval prompt (study, qualitative preprint on one product's traces, [arXiv 2612.13980](https://arxiv.org/abs/2612.13980)).
- **Verification is a common failure class.** The MAST taxonomy groups multi-agent failures into system design, inter-agent misalignment and task verification ([arXiv 2503.13657](https://arxiv.org/abs/2503.13657)).

Disputed or open:

- Whether error-text and delivery effects hold across models and products beyond the authors' environments.
- How much of a conversation a receiver should inherit. The evidence argues against both raw history and bare summaries, but does not settle a format. A preregistered study across more than 8,000 workflows and nine models found no handoff interface effect (full request or brief, summary or structured record, rereading the request) that held across task sets, and a single agent reading the whole request was the cheapest design for every model (study, preprint on synthetic constraint-merging tasks, [arXiv 2612.04274](https://arxiv.org/abs/2612.04274)). That argues for starting from one context and testing any split on more than one task set.
- Whether signed or structured handoffs are worth their utility cost without an adversary; one study found losses for some models.

## A retry test for delayed writes

In a disposable account, delay the first write, retry with the same key, then issue a different update after the retry returns. Let the delayed request finish and inspect the final record and event history. Check whether the second update survived and how many side effects occurred. [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) discusses late requests and changed intent (AWS engineering guidance). [Checking Retry Transparency](https://arxiv.org/abs/2611.23307) examines the related problem of writes that can still interfere after a successful retry (study, preprint).

## Practical checklist

1. Accept an idempotency key on every write that creates, sends or moves something, and return the original result on a retry with the same key.
2. Offer a status or read-back call for every write, so an ambiguous timeout can be resolved without repeating the action.
3. Return failures as structured data (RFC 9457 or MCP `isError`) that say what failed, whether state changed, whether a retry is safe, and what would fix it.
4. Write next steps the agent can perform: name the tool or call to repeat, not a terminal command or "wait". Keep workaround hints out of permission denials, and make sure failure status survives every wrapper between your server and the model.
5. Encode allowed values in the schema rather than in prose.
6. Return a checkable confirmation of each state change, such as an identifier and the new state.
7. State handle and session lifetimes, and return explicit expiry errors.
8. Represent partial completion explicitly, listing what succeeded and what did not.
9. Make each handoff carry the original request verbatim, constraints and their status, state already changed, the authority in force (including permission mode), and what was verified versus assumed. Check sender identity and execution location against system records rather than the message.
10. Write handoff notes from the full record, and check delegated results against the original requirements in code where possible.

## Common mistakes

- Returning `200` with an empty body for a query the server did not understand.
- Escalating on a retry counter rather than on a named condition.
- Error messages written for a developer at a terminal, sent to an agent that can only call tools.
- Summarising away constraints and permissions at a handoff.
- Keeping only the last attempt, so recovery looks like clean success.
- Taking an agent's "done" as evidence that the change happened.
- Treating an undo or checkpoint feature as a safety net without stating what it does not cover.

## Sources and further reading

- Curated list: [Human control, approval and recovery](../../../README.md#human-control-approval-and-recovery) and [Tool use, tool descriptions and MCP](../../../README.md#tool-use-tool-descriptions-and-mcp).
- [Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents) (vendor guidance on actionable errors).
- [AIP-193: Errors](https://aip.dev/193) (Google API design guidance on machine-readable error reasons).
- [When Failures Are Treated as Successes](https://arxiv.org/abs/2612.10809) (study, SANER 2027, on failure status lost between framework formats).
- [From Denial to Detour](https://arxiv.org/abs/2611.37500) (study, preprint, on recovery hints that enable bypass).
- [Invariant-Aware Harness Enforcement to Protect LLM Agents from Silent API Failures](https://arxiv.org/abs/2611.20595) (study, preprint, with a survey of public APIs).
- [Exercised, Rarely Recovered](https://arxiv.org/abs/2611.27090) (study, preprint, public reports on recovery in 50 harnesses and runtimes).
- [Synthesizing Rollback Systems for Safer Agents](https://www.basis.ai/blog/undo-for-agents/) (research prototype, organisation blog).
- [Claude Code checkpointing](https://code.claude.com/docs/en/checkpointing) (vendor documentation, a template for stating what undo excludes).
- [What Survives Preregistered Testing in Multi-Agent Handoffs?](https://arxiv.org/abs/2612.04274) (study, preprint, preregistered).
- [What Gets Lost in a Handoff?](https://arxiv.org/abs/2612.16320) (study, short paper reported as accepted at ECIR 2027).
- [Who Said That? Identity and Intent in Coding-Agent Handoffs](https://arxiv.org/abs/2612.13980) (study, qualitative preprint).
- Further reading (same maintainer): [Design for recovery](https://agentexperience.tech/insights/design-for-recovery/), [Retries are product history](https://agentexperience.tech/insights/retries-are-product-history/) and [Preserve context through handoffs](https://agentexperience.tech/insights/preserve-context-through-handoffs/).

## Related pages

- [Test WhatsApp handoffs](../guides/whatsapp-handoffs.md)
- [MCP server design guide](../guides/design-an-mcp-server.md), [CLI design reference](../guides/cli-design-reference.md) and [Best practices checklist](../guides/best-practices-checklist.md)
- [Tool design](tool-design.md)
- [CLI and API design for agents](cli-and-api-design-for-agents.md)
- [Context engineering](context-engineering.md)
- [Human approval and control](human-approval-and-control.md)
- [Evaluating agent experience](evaluating-agent-experience.md)
- [Agent analytics and observability](agent-analytics-and-observability.md)
- [OpenAPI, Arazzo and JSON Schema](../standards/openapi-arazzo-json-schema.md)
- [MCP](../standards/mcp.md)
