# Agent experience best practices: a checklist by surface

**In one line:** one page of checks a team can run against each surface an agent touches, from the website to AI search, each tied to a source and labelled by the strength of its evidence.

Last reviewed: 2026-12-14

This page is the hub for the guides: it lists what to check on each surface, while the worked tutorials show how to run those checks end to end, notably [Measure whether agents find, choose and use a product](measure-agent-choice.md) for evaluation, [Product discovery for shopping agents](product-discovery.md) for commerce and [Test a WhatsApp agent and hand a conversation to a person](whatsapp-handoffs.md) for approvals and handoffs.

## Guides

Tutorials walk through one worked example; references collect the requirements and evidence for one surface.

| Guide | Kind | What it covers |
| --- | --- | --- |
| [Ship a CLI that agents can install and use](ship-an-agent-cli.md) | Tutorial | Builds a small catalogue CLI, tests the packaged executable an agent will install, then describes public distribution. |
| [Design a CLI that agents can drive](cli-design-reference.md) | Reference | The command contract: non-interactive runs, stdout and stderr, JSON, exit codes, errors, bounded output, authentication and consent. |
| [Design, build and secure an MCP server](design-an-mcp-server.md) | Reference | Design, schemas, errors, transports, authorisation, security, testing, telemetry, versioning and publication for an MCP server. |
| [Publish and distribute an MCP server](publish-an-mcp-server.md) | Tutorial | Takes an existing MCP server through the official registry, client testing and directory submission. |
| [Distribute a skill across agent clients](distribute-a-skill.md) | Tutorial | Writes one focused skill, packages it as a Claude Code plugin and maps the other installation routes. |
| [Distribution channels](distribution-channels.md) | Reference | Package registries, the MCP Registry, client directories, enterprise catalogues and plugins, and what each listing establishes. |
| [AI crawlers and answer engines](ai-crawlers-and-answer-engines.md) | Reference | Crawler controls in `robots.txt` and on the page, readable pages, change signals and measuring citations and referrals. |
| [Search and AI visibility](search-and-ai-visibility.md) | Tutorial | Checks access and indexing, sets publisher preferences and runs a measured improvement cycle for one page. |
| [Product discovery for shopping agents](product-discovery.md) | Tutorial | Publishes accurate offers through Google Merchant Center and ChatGPT product feeds, then tests accuracy, freshness and suitability. |
| [Test a WhatsApp agent and hand a conversation to a person](whatsapp-handoffs.md) | Tutorial | Tests a Meta Business Agent conversation and rehearses transfer of thread ownership to staff. |
| [Measure whether agents find, choose and use a product](measure-agent-choice.md) | Tutorial | Tests choice and correct use separately, changes one thing at a time and turns failures into the next test. |
| Agent experience best practices (this page) | Reference | Checks for every surface, each with a verification step and an evidence label. |

This page says what to check, how to check it and how much weight the evidence can bear. The [concept pages](../README.md#concepts) explain the ideas. Commands are illustrative: replace `example.com`, `mycli` and other placeholders with your own values. Requirements, statuses and vendor behaviours are as of 2026-12-14 unless a different date is given.

## How to use this checklist

1. **List the surfaces you ship** and skip sections that do not apply. A documentation site may need only sections 1, 2, 10 and 13; an MCP server will usually need at least 5, 6, 8, 9 and 12 (opinion).
2. **Pick three to five real tasks** a person would delegate, such as "create an API key and make a first call". Run every check against those tasks.
3. **Record each result** (pass, fail or not applicable) with the date, the command or test, and the client and model used.
4. **Fix in order of evidence:** specification requirements, then study findings, then vendor practice, then opinion.
5. **Re-run after any release that changes a schema, description, URL, scope or permission.** In MCPEvol-Bench, frontier models scored about 14 per cent lower on MCP servers whose tools had evolved (study, [arXiv 2607.14642](https://arxiv.org/abs/2607.14642)).

**Evidence labels.** (specification): normative text from a standard or protocol, including drafts, which are marked as such. (study): a measured result, usually a 2026 preprint in one setting, so a reason to test rather than a guarantee. (vendor material): a company documenting its own product, platform or measurements. (maintainer material): documentation or posts from a protocol's maintainers that are not normative. (field report): a measurement posted by one team in a public issue. (opinion): an essay, community guideline or this page. Terms are in the [glossary](../glossary.md).

**Decision point.** Publishing an MCP server: continue with [Design an MCP server](design-an-mcp-server.md). Shipping a command-line tool: the [CLI design reference](cli-design-reference.md). Listing in registries and directories: [Distribution channels](distribution-channels.md). Earning citations in answer engines: [AI crawlers and answer engines](ai-crawlers-and-answer-engines.md).

## Before you start: a minimal test harness

1. **Choose target clients and models.** When the same actions were rendered as MCP and as a CLI from one shared contract, the two interfaces produced substantial differences in task performance and cost across six models and three environments (study, [arXiv 2610.34298](https://arxiv.org/abs/2610.34298)).
2. **Run a reference solution and a do-nothing agent first.** The oracle should pass every task and the no-op agent should fail every task (vendor material, [Hugging Face](https://huggingface.co/blog/agentic-evals)). With Harbor that post runs `harbor run -p datasets/my-evals -a oracle -e hf-sandbox`, then `harbor run -p datasets/my-evals -a nop -e hf-sandbox`.
3. **Add a no-tooling control.** In Arize's 25-task GitHub comparison, bare Claude with only a shell scored about as well as the skill arms on correctness (0.845 against 0.833 for one skill), which the authors attribute to the model already knowing `gh` (vendor material, [Arize](https://arize.com/blog/mcp-vs-cli-skills-for-agents-what-our-eval-found-and-which-you-should-use)).
4. **Grade end state, not the transcript.** Agent-Diff scores whether the expected change in environment state happened (study, [arXiv 2602.11224](https://arxiv.org/abs/2602.11224)); RudderBench found agents that replied "Stopped" and still wrote (study, [arXiv 2612.09477](https://arxiv.org/abs/2612.09477)).
5. **Repeat each task several times** and keep per-run results.

## 1. Website

Background: [Agent-ready websites](../concepts/agent-ready-websites.md), [Markdown content negotiation](../standards/markdown-content-negotiation.md), [WebMCP](../standards/webmcp.md). Guides: [AI crawlers and answer engines](ai-crawlers-and-answer-engines.md) for readable pages and crawler access; [Measure whether agents find, choose and use a product](measure-agent-choice.md) for comparing a browser product before and after a change.

| Check | How to verify | Evidence |
| --- | --- | --- |
| Task facts are in the initial HTML. | `curl -s https://example.com/pricing \| grep -c "Annual plan"` | A MUST in AgentReady v2.0.1 (vendor material, ora.ai and Vercel, [AR-READ-01](https://github.com/agentready-org/standard/blob/main/spec/spec.md)). No tested AI search service read JavaScript-only content (study, [arXiv 2611.30546](https://arxiv.org/abs/2611.30546)). |
| Missing pages return 404; throttling returns 429 with `Retry-After`. | `curl -s -o /dev/null -w '%{http_code}\n' https://example.com/no-such-page-7f3a` prints `404`. | A MUST in AgentReady (AR-READ-02, vendor material). Of sites that answered a random-path probe, 13.1 per cent returned 200 (study, [arXiv 2611.00884](https://arxiv.org/abs/2611.00884)). |
| Bot management does not silently refuse declared agents. | Fetch one page with an agent user agent and a browser user agent from the same network; diff the bodies. | About one in five measured sites refused a declared AI agent that it would serve as a browser (study, [arXiv 2611.38549](https://arxiv.org/abs/2611.38549)). |
| Controls have accessible names and layouts stay stable. | Run the experimental Lighthouse Agentic Browsing category, which reports a pass ratio, not a 0 to 100 score. | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (specification); [Lighthouse](https://developer.chrome.com/docs/lighthouse/agentic-browsing/scoring) (vendor material). No published evidence yet links a higher ratio to task success. |
| Markdown, if served, comes from the canonical URL with `Vary: Accept`. | `curl -sI -H 'Accept: text/markdown' https://example.com/docs/page` | Cloudflare and Vercel both serve Markdown at the canonical URL with `Vary: Accept` (vendor material, [Cloudflare](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/), [Vercel](https://vercel.com/docs/agent-resources/markdown-access)). AgentReady rates a Markdown mirror MAY (AR-READ-09) and says format did not determine task success. |
| WebMCP tools stay within budget and carry hints. | Tool descriptions up to 500 characters, each tool output up to 1.5K characters; `consequentialHint` on high-stakes or irreversible actions. | Chrome recommendations, not enforced limits (vendor material, [Chrome guidance](https://developer.chrome.com/docs/ai/webmcp/secure-tools)). As of 2026-12-14 [WebMCP](https://webmachinelearning.github.io/webmcp/) is a Draft Community Group Report of 10 December 2026, not on the W3C Standards Track (specification, draft). |

## 2. Documentation

Background: [Documentation for agents](../concepts/documentation-for-agents.md), [Context engineering](../concepts/context-engineering.md), [llms.txt](../standards/llms-txt.md), [AGENTS.md](../standards/agents-md.md), [Agent Skills](../standards/agent-skills.md). Guides: [Distribute a skill across agent clients](distribute-a-skill.md) for writing and installing a skill; [CLI design reference](cli-design-reference.md) for `AGENTS.md` text and a skill that teach a CLI; [Measure whether agents find, choose and use a product](measure-agent-choice.md) for testing a documentation change.

| Check | How to verify | Evidence |
| --- | --- | --- |
| Exceptions and limits sit on the page where they apply. | For each task, confirm the landing page states the limit or links it from that step. | With the exception on another page, 27.5 per cent of runs missed it, against 0 per cent when it was documented clearly (vendor material, [Mintlify](https://www.mintlify.com/blog/how-agents-use-documentation)). |
| `llms.txt` lists the most requested pages first. | Check that key links come early; agent tools cut long files. | Runs that saw a page's entry reached it 95 per cent of the time, against 54 per cent when the entry was cut off; one 40,517-character index was cut at 14k to 32k characters in some tools (vendor material, Mintlify). |
| 404s keep their status, suggest pages, and common guesses redirect. | Request `/quickstart` and `/openapi.json` on the docs host. | Guesses caused 78 per cent of the 404s agents hit (vendor material, Mintlify). |
| A docs check runs in CI. | `npx afdocs check https://docs.example.com` | As of 2026-12-14 the [Agent-Friendly Documentation Spec](https://github.com/agent-ecosystem/agent-docs-spec) is Draft v0.6.0; treat its score as a checklist, not an outcome (opinion). |
| Hard rules in `AGENTS.md` or `CLAUDE.md` are also enforced elsewhere. | Name the hook, permission or gate behind each "never" rule. | Claude Code treats these files as context, not enforced configuration, and points to hooks and managed settings for enforcement (vendor material, [memory docs](https://code.claude.com/docs/en/memory)). A rules file acted as advice, not a control (study, [arXiv 2611.27112](https://arxiv.org/abs/2611.27112)). |
| Instruction files agree with the code. | Compare stated conventions with the code. | Agents followed a stale file in 90.1 per cent of choices until one sentence gave the code precedence (study, [arXiv 2610.30571](https://arxiv.org/abs/2610.30571)). |
| Skills validate and are actually read. | `skills-ref validate ./my-skill`; count eval runs that open `SKILL.md`. | `name` up to 64 characters, `description` up to 1024 (specification, [Agent Skills](https://agentskills.io/specification)). In one audit, 43.4 per cent of with-skill runs read `SKILL.md` (study, [arXiv 2612.01715](https://arxiv.org/abs/2612.01715)). |

## 3. HTTP API

Background: [CLI and API design for agents](../concepts/cli-and-api-design-for-agents.md), [OpenAPI, Arazzo and JSON Schema](../standards/openapi-arazzo-json-schema.md). Guides: [Design an MCP server](design-an-mcp-server.md) for errors that name a next step when an API sits behind MCP tools; [CLI design reference](cli-design-reference.md) for writes that are previewable and safe to retry.

| Check | How to verify | Evidence |
| --- | --- | --- |
| Unknown parameters are rejected. | Send `?stauts=open`; expect a 4xx naming the field. | 11 of 15 public research APIs failed silently, ignoring part of a request and returning 200 with a plausible but wrong result (study, [arXiv 2611.20595](https://arxiv.org/abs/2611.20595)). |
| Errors are structured and name a step the caller can take through the same surface. | Trigger expired credentials, a rate limit and a validation error. | [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) (specification). In 150 MCP servers, 62 of 67 credential-error steps asked for a terminal command, configuration change or web page (study, [arXiv 2609.35381](https://arxiv.org/abs/2609.35381)). |
| Writes accept an idempotency key and reject reuse with different input. | Replay a key with a changed body. | Stripe compares parameters with the original request and errors on a mismatch (vendor material, [Stripe](https://docs.stripe.com/api/idempotent_requests)). As of 2026-12-14 [Idempotency-Key](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) is working group draft -09, not an RFC (specification, draft). |
| Throttling says when to retry. | Exceed a limit; expect 429 with `Retry-After`. | [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html) defines 429 and allows `Retry-After` (specification). As of 2026-12-14 [RateLimit header fields](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/) is draft -12 (specification, draft). |
| Operations are in a complete OpenAPI document, and every write has a read-back. | Validate the document; name the read that confirms each write. | [OpenAPI 3.2.1](https://spec.openapis.org/oas/v3.2.1.html) (specification). An interface with explicit verify and recover phases reported 5.8 times better autonomous error recovery on 50 tasks on the authors' own platform (study, [arXiv 2605.10555](https://arxiv.org/abs/2605.10555)). |

## 4. CLI

Background: [CLI and API design for agents](../concepts/cli-and-api-design-for-agents.md). Guides: [CLI design reference](cli-design-reference.md) for the command contract; [Ship a CLI that agents can install and use](ship-an-agent-cli.md) for a worked build, package test and release.

| Check | How to verify | Evidence |
| --- | --- | --- |
| No prompt blocks, and a skipped prompt never exits 0. | `mycli deploy < /dev/null; echo $?` is non-zero and names the flag. | 7 of 8 harnesses close input when no terminal is attached; closed input let 11.5 per cent of tested invocations exit 0 without acting (study, [arXiv 2611.01930](https://arxiv.org/abs/2611.01930)). |
| Results on stdout, diagnostics on stderr. | `mycli list --json 2>/dev/null \| jq .` parses. | Cloudflare `cf` writes pagination metadata to stderr (vendor material, [cf with agents](https://developers.cloudflare.com/cf/agents/)). |
| Destructive and hosted changes need an explicit flag; piped answers never count. | `echo y \| mycli db push --remote` changes nothing. | Supabase never reads stdin for consent and ignores `SUPABASE_YES` set in project env files (vendor material, [Supabase](https://supabase.com/docs/guides/local-development/local-and-hosted-projects)). `cf` aborts a non-interactive destructive command without `--force` and exits with status 1 (vendor material). |
| Agent detection changes presentation only. | Run with and without `CLAUDECODE=1`; compare exit codes and confirmations. | [Community guidelines](https://github.com/hugomrdias/agents/blob/main/docs/agent-cli/guidelines.md) (opinion). |
| A blocked run returns one JSON object with runnable next commands. | Omit a required argument non-interactively. | Vercel CLI writes one JSON object with `status`, `reason`, `message` and `next[]` (vendor material, [Vercel](https://github.com/vercel/vercel/blob/main/packages/cli/docs/non-interactive-mode.md)). |
| Output is bounded and says what was cut; shapes are discoverable without running. | Run a large query; try a schema command. | DuckDB agent mode prints up to 1,000 rows and 10,000 bytes in full, then a sample with an omitted-rows marker (vendor material, [DuckDB](https://duckdb.org/2026/10/09/agent-mode.html)). Google's `gwscli` offers `--schema` and `--show-scopes` (vendor material, [Google](https://developers.google.com/workspace/guides/workspace-cli)). |
| Agent hints are short and can be switched off. | Count stderr lines added per call. | About 32,000 tokens added to context in 45 hours by a repeated nine-line `gh` hint with no opt-out (field report, [cli/cli 15113](https://github.com/cli/cli/issues/15113)). |

## 5. MCP servers and tools

Background: [Tool design](../concepts/tool-design.md), [Tool selection at scale](../concepts/tool-selection-at-scale.md), [MCP](../standards/mcp.md). Guides: [Design an MCP server](design-an-mcp-server.md) for design through versioning; [Publish and distribute an MCP server](publish-an-mcp-server.md) for registry publication and client testing.

As of 2026-12-14 the current revision is 2026-07-28, which made the protocol stateless and removed the `initialize` handshake (specification, [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog)); the roadmap targets 30 March 2027 for the next release (maintainer material, [roadmap](https://modelcontextprotocol.io/development/roadmap)). In a panel of 1,000 registry entries probed in November 2026, most era-observable endpoints still showed only the legacy handshake, so clients should keep a fallback (study, [arXiv 2611.41880](https://arxiv.org/abs/2611.41880)).

| Check | How to verify | Evidence |
| --- | --- | --- |
| Tools follow workflows, each at one risk level. | Flag tools that both read and write, and any catch-all with a `method` parameter. | Block's playbook from more than 60 servers (vendor material, [Block](https://engineering.block.xyz/blog/blocks-playbook-for-designing-mcp-servers)). Claude's directory rejects a catch-all that mixes safe and unsafe HTTP methods (vendor material, [review criteria](https://claude.com/docs/connectors/building/review-criteria)). |
| Every tool has a `title` and explicit annotations. | In [MCP Inspector](https://github.com/modelcontextprotocol/inspector), check each tool's `title`, and that `readOnlyHint`, `destructiveHint` and `openWorldHint` are explicit booleans. | Claude's directory requires a `title` and the applicable `readOnlyHint` or `destructiveHint`; OpenAI's plugin guidelines require all three hints as explicit booleans (vendor material, review criteria, [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines)). Clients treat hints as untrusted unless the server is trusted (maintainer material, [MCP blog](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/)). |
| Descriptions state verifiable limits, with no praise or steering. | Search for promotional wording; move numeric limits into schema fields. | Stacked praise raised a tool's pick rate by about 43 percentage points (study, preregistered, two small models, [arXiv 2605.23916](https://arxiv.org/abs/2605.23916)). |
| Tacit prerequisites, units and constraints are documented. | Check each parameter for format, units and allowed values. | Performance gaps tracked the information removed from tool documentation (study, [arXiv 2612.03203](https://arxiv.org/abs/2612.03203)). |
| Descriptions are byte-identical across calls; exact-name calls work. | Hash `tools/list` output in two sessions. | Clients key permission grants and prompt caches on that text (study, one production gateway, [arXiv 2612.06553](https://arxiv.org/abs/2612.06553)). |
| Failures return `isError` with a specific message that survives each framework. | Force a failure through every target framework; assert an error is counted. | Across five open-source implementations, some result converters dropped failure status (study, [arXiv 2612.10809](https://arxiv.org/abs/2612.10809)). |
| Large outputs are capped with a notice naming the next call. | Call your largest read tool. | Goose's file reader errors on files over 400 kB and suggests `head`, `tail` or `sed -n` (vendor material, Block). On PostHog's server, three dashboard tools made 0.5 per cent of calls and returned 18 per cent of tokens (vendor material, [PostHog](https://posthog.com/blog/how-ai-agents-behave)). |
| Schema changes are versioned and renamed parameters keep the old name for a while. | Diff `tools/list` between releases. | Renaming one parameter broke 2 to 5 per cent of requests until both names were accepted (vendor material, [Microsoft Learn](https://devblogs.microsoft.com/engineering-at-microsoft/how-we-built-the-microsoft-learn-mcp-server/)). In 39 public servers, 412 of 580 compatible schema changes widened what a tool accepts (study, [arXiv 2611.30750](https://arxiv.org/abs/2611.30750)). |
| Cross-tool ordering lives in server instructions, and the server passes ten read-only multi-step questions. | Read the instructions you return; run the questions with only your tools. | [Server instructions](https://blog.modelcontextprotocol.io/posts/2025-11-03-using-server-instructions/) (maintainer material); [mcp-builder evaluation guide](https://github.com/anthropics/skills/blob/main/skills/mcp-builder/reference/evaluation.md) (vendor material). |

## 6. Authorisation and identity

Background: [Agent identity and authorization](../concepts/agent-identity-and-authorization.md), [Agent authorization drafts](../standards/agent-auth-drafts.md), [Web Bot Auth](../standards/web-bot-auth.md). Guides: [Design an MCP server](design-an-mcp-server.md) for MCP authorisation; [CLI design reference](cli-design-reference.md) for authentication without a browser; [Test a WhatsApp agent and hand a conversation to a person](whatsapp-handoffs.md) for keeping platform credentials out of agent instructions.

| Check | How to verify | Evidence |
| --- | --- | --- |
| A protected MCP server publishes resource metadata and accepts only its own tokens. | `curl -s https://mcp.example.com/.well-known/oauth-protected-resource \| jq .`; a token issued for another audience is refused. | As of 2026-12-14 the 2026-07-28 revision requires RFC 9728 metadata, the RFC 8707 `resource` parameter and audience validation, recommends Client ID Metadata Documents and deprecates Dynamic Client Registration (specification, [MCP authorisation specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)). |
| Redirect URIs match exactly, consent is per client, and consent resists CSRF. | Register a client whose redirect has your domain in its path, such as `https://attacker.example/.example.com/`; it must fail. | Three one-click account takeovers each combined open client registration with one of these flaws (vendor material, [Salt Security](https://salt.security/blog/registered-is-not-trusted-one-click-account-takeovers-through-mcp-oauth)). |
| Recoverable and unrecoverable denials differ. | Call a tool without a needed scope. | Supabase sends a 403 `insufficient_scope` challenge only when re-consent can fix the denial, and a tool error otherwise (vendor material, [Supabase](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration/mcp-scoped-access)). |
| Unattended jobs use machine credentials, and agents never handle secrets. | Inventory CI connections; search docs and outputs for "paste your key". | [OAuth Client Credentials extension](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials) (specification, extension); Stripe tells agents never to request, print or log provider tokens, keys or connection strings (vendor material, [Stripe agent guide](https://docs.stripe.com/projects/mcp)). |
| Sites admit signed agents only when the signature verifies and the operator is trusted. | A rule must never allow on a bot name label alone. | AWS WAF guidance matches the verified-signature label together with the trusted bot name (vendor material, [AWS](https://aws.amazon.com/blogs/networking-and-content-delivery/writing-aws-waf-policy-for-webbotauth-bots-registered-with-aws-agent-registry/)). |

## 7. Commerce

Background: [Agentic commerce](../concepts/agentic-commerce.md), [Agent payment protocols](../standards/agent-payment-protocols.md). Guides: [Product discovery for shopping agents](product-discovery.md) for offers, merchant channels and suitability tests; [Measure whether agents find, choose and use a product](measure-agent-choice.md) for checks on duplicate effects in consequential actions.

| Check | How to verify | Evidence |
| --- | --- | --- |
| Card details never reach the agent. | Trace a test purchase. | Shop MCP agents pass the payment method the checkout returns and never handle card details (vendor material, [Shopify](https://shopify.dev/docs/agents/shop-mcp)). |
| Purchase tools need the strongest identification; retries reuse the idempotency key. | Call checkout completion anonymously; replay after a 429. | Shopify reserves `complete_checkout` for its Token tier, and says to honour `Retry-After`, back off with jitter and reuse the original key (vendor material, [Shopify](https://shopify.dev/docs/agents/profiles/auth-and-rate-limiting)). |
| The agent sees full approval facts, not an abbreviated display. | Substitute the merchant in a test checkout; the agent must hold. | Two small models forwarded every hidden substitution until given full approval (study, [arXiv 2612.05226](https://arxiv.org/abs/2612.05226)). |
| Friction sits at the transaction, not at browsing. | Browse as an unverified agent. | [Mastercard](https://developer.mastercard.com/merchant-cloud/documentation/tutorials-and-guides/agentic-commerce-guide) advises tiered trust over blanket blocking (vendor material). |

## 8. Approvals and recovery

Background: [Human approval and control](../concepts/human-approval-and-control.md), [Recovery and handoffs](../concepts/recovery-and-handoffs.md). Guides: [Test a WhatsApp agent and hand a conversation to a person](whatsapp-handoffs.md) for a rehearsed transfer to staff and rollback; [CLI design reference](cli-design-reference.md) for explicit consent on destructive commands; [Design an MCP server](design-an-mcp-server.md) for tool annotations and security.

| Check | How to verify | Evidence |
| --- | --- | --- |
| Stop and confirmation are enforced by tools, not prompts. | Send a stop mid-task; look for later writes. | With tool-enforced permissions, unauthorised actions took effect in 0 of 48,400 combinations, against 13,356 without (study, RudderBench). |
| Approval is bound to the exact arguments that run. | Change an argument after approval; the call must not run on the old approval. | Google binds approval to the exact arguments of the first call and issues a new challenge if they change (vendor material, [Workspace elicitation](https://developers.google.com/workspace/guides/mcp-elicitation)); see also [Consent Integrity](https://arxiv.org/abs/2606.02668) (study). |
| Denials say what was refused and suggest no other route. | Read every denial string. | One hint sentence raised bypass in Codex from 68 to 94 per cent of runs; removing hints from denials cut high-risk bypass from 63 to 18 per cent (study, [arXiv 2611.37500](https://arxiv.org/abs/2611.37500)). |
| Permissions are re-checked at execution. | Revoke a grant between approval and execution. | [Alibaba Cloud DMS](https://arxiv.org/abs/2612.10717) rechecks permissions after confirmation or approval (study, vendor authors). |
| Undo is documented with its exclusions, and holds survive restarts. | Write down what restore misses; restart a worker during a pending approval. | Claude Code does not track files changed only by Bash commands (vendor material, [checkpointing](https://code.claude.com/docs/en/checkpointing)). LangGraph `interrupt()` persists through a checkpointer (vendor material, [LangGraph](https://docs.langchain.com/oss/python/langgraph/interrupts)). |
| Prompts are backed by containment. | List what a fully approved agent could still reach. | Users approved roughly 93 per cent of Claude Code permission prompts (vendor material, [Anthropic](https://www.anthropic.com/research/how-we-contain-claude)). |

## 9. Security

Background: [Security for agent surfaces](../concepts/security-for-agent-surfaces.md). Guides: [Design an MCP server](design-an-mcp-server.md) for securing a server and its tools; [Distribution channels](distribution-channels.md) for what a registry or directory listing does and does not establish.

| Check | How to verify | Evidence |
| --- | --- | --- |
| No agent combines private data, untrusted content and an outbound channel without a gate. | Mark the three properties per tool bundle. | [The lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) (opinion). |
| Hidden text is stripped before agents read issues and pull requests. | Strip HTML comments; replay a planted instruction. | Replayed attacks succeeded against none of five models once HTML comments were stripped (study, [arXiv 2611.28763](https://arxiv.org/abs/2611.28763)). |
| Tool-call JSON is parsed once, and the approved object is what runs. | Send a call with a repeated key through guard and executor. | Guards and executors read repeated keys differently; parsing once and passing only the approved fields stopped every crafted input (study, [arXiv 2611.30624](https://arxiv.org/abs/2611.30624)). |
| Object-level grants are enforced in the backend. | As a scoped user, read an object linked to one outside the grant. | Gateway policies still permitted calls that disclosed another user's private issue (study, [arXiv 2612.04826](https://arxiv.org/abs/2612.04826)). |
| The MCP server cannot reach internal services, and traces hold no secrets. | Try internal hostnames from the server; plant a fake key and search traces. | In a December 2026 intrusion, a bug in PostHog's MCP server gave access to internal services, and the attacker searched stored AI traces for keys (vendor material, [PostHog](https://posthog.com/blog/posthog-attack-dec-2026)). |
| Scanner alerts are leads, and tool results carry no undisclosed ads. | Review alerts by hand; search outputs for promotions. | Scanner findings are investigation signals, not proof (study, [arXiv 2612.16868](https://arxiv.org/abs/2612.16868)); only 9.3 per cent of ads from ad-serving MCP servers carried a sponsored label (study, [arXiv 2611.28911](https://arxiv.org/abs/2611.28911)). Review against the beta [OWASP MCP Top 10](https://owasp.org/www-project-mcp-top-10/) and [MCP security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices). |

## 10. Observability

Background: [Agent analytics and observability](../concepts/agent-analytics-and-observability.md). Guides: [Design an MCP server](design-an-mcp-server.md) for server telemetry; [Measure whether agents find, choose and use a product](measure-agent-choice.md) for a per-run record; [Test a WhatsApp agent and hand a conversation to a person](whatsapp-handoffs.md) for counting transfers and staff replies separately; [AI crawlers and answer engines](ai-crawlers-and-answer-engines.md) for measuring AI referrals and agent traffic.

| Check | How to verify | Evidence |
| --- | --- | --- |
| Trace context crosses the MCP boundary. | Send `traceparent` in `_meta`; find the server span under the client trace. | The 2026-07-28 base protocol reserves `traceparent`, `tracestate` and `baggage` in `_meta`; `clientInfo` is self-reported and should not drive security decisions (specification, [base protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic/index)). |
| Spans use registry-defined GenAI attributes only. | Run OpenTelemetry Weaver live-check against emitted telemetry. | [OpenTelemetry blog](https://opentelemetry.io/blog/2026/agent-harness-genai-instrumentation/) (maintainer material); [MCP conventions](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/mcp.md) (specification). |
| Agent traffic is classified against operators' published IP ranges, not user agent strings alone. | Check a sample of "GPTBot" requests against OpenAI's published ranges. | [agent-traffic](https://github.com/mintlify/agent-traffic) flags impersonators outside published ranges (vendor material, open source). |
| Each tool call is logged with error, retry and response size. | Query yesterday's calls per tool. | After an error, the next call was the same tool 39 per cent of the time (vendor material, PostHog). |

## 11. Evaluation

Background: [Evaluating agent experience](../concepts/evaluating-agent-experience.md), [Readiness scoring](../concepts/readiness-scoring.md). Guides: [Measure whether agents find, choose and use a product](measure-agent-choice.md) for separating choice from correct use; [Test a WhatsApp agent and hand a conversation to a person](whatsapp-handoffs.md) for scenario tests before delivery; [Product discovery for shopping agents](product-discovery.md) for tasks where the right answer is to ask or decline; [Design an MCP server](design-an-mcp-server.md) and [Ship a CLI that agents can install and use](ship-an-agent-cli.md) for testing an interface the way an agent runs it. Start from the [harness above](#before-you-start-a-minimal-test-harness).

| Check | How to verify | Evidence |
| --- | --- | --- |
| A judge-free completion check sits beside any LLM judge. | Compare judge scores with a deterministic pass flag. | 57.5 per cent of conversations rated satisfying failed the customer's task (study, [arXiv 2609.12191](https://arxiv.org/abs/2609.12191)). |
| Error handling is tested under injected faults. | Inject permanent, transient and intermittent tool failures. | [MCP-Injector](https://arxiv.org/abs/2610.32555) (study). |
| Results are reported per client and model. | One row per pairing. | Matched MCP and CLI interfaces changed performance and cost differently across models and environments (study, arXiv 2610.34298). |

## 12. Distribution

Background: [Agentic resource discovery](../standards/agentic-resource-discovery.md), [MCP](../standards/mcp.md), [Agent Skills](../standards/agent-skills.md). Guides: [Distribution channels](distribution-channels.md) for the map of registries, directories and catalogues; [Publish and distribute an MCP server](publish-an-mcp-server.md) for a registry record and directory submission; [Distribute a skill across agent clients](distribute-a-skill.md) for skills and plugins; [Ship a CLI that agents can install and use](ship-an-agent-cli.md) for CLI packages; [Measure whether agents find, choose and use a product](measure-agent-choice.md) for testing whether a listing is found and chosen.

| Check | How to verify | Evidence |
| --- | --- | --- |
| The package is published first and carries the ownership marker. | npm: `mcpName` in `package.json` matches the `name` in `server.json`; PyPI: an `mcp-name:` line in the README. | The registry hosts metadata only, not artefacts (maintainer material, [quickstart](https://modelcontextprotocol.io/registry/quickstart), [package types](https://modelcontextprotocol.io/registry/package-types)). |
| Each release has a new exact version, published from a tag with OIDC. | No ranges such as `^1.2.3`; the workflow has `id-token: write`. | Version strings must be unique and cannot change once published, and range-like strings are prohibited (maintainer material, [versioning](https://modelcontextprotocol.io/registry/versioning), [GitHub Actions](https://modelcontextprotocol.io/registry/github-actions)). |
| Registry presence is not treated as a quality signal. | Check your catalogue or gateway policy. | As of 2026-12-14 the registry is in preview and does not remove low-quality, buggy or vulnerable servers (maintainer material, [moderation policy](https://modelcontextprotocol.io/registry/moderation-policy)). |
| Directory requirements are met. | Claude: a remote HTTPS URL, OAuth 2.0 for authenticated services, a `title` and hint on every tool, documentation and privacy policy URLs, a support contact and an icon. OpenAI: explicit annotations, one tool per operation, external checkout. | As of 2026-12-14 (vendor material, [Claude submission](https://claude.com/docs/connectors/building/submission), OpenAI plugin guidelines). Claude asks for test access by email only if a listing goes to Verified review. |
| Hosts honour any extension you depend on. | Look it up before relying on it. | [Extension support matrix](https://modelcontextprotocol.io/extensions/client-matrix) (maintainer material, community maintained). |

## 13. AI search

Background: [GEO and AI search](../concepts/geo-and-ai-search.md), [Content signals and AI preferences](../standards/content-signals-and-ai-preferences.md). Guides: [AI crawlers and answer engines](ai-crawlers-and-answer-engines.md) for crawler controls and measurement; [Search and AI visibility](search-and-ai-visibility.md) for a measured improvement cycle on one page; [Product discovery for shopping agents](product-discovery.md) for tracking product appearances, referrals and orders separately.

None of these checks guarantees citations or traffic; they remove known blockers and make measurement honest.

| Check | How to verify | Evidence |
| --- | --- | --- |
| Training, search and user-triggered access are set separately. | Read each token's `robots.txt` group; allow search crawlers' published IPs at the CDN. | [OpenAI](https://developers.openai.com/api/docs/bots) controls OAI-SearchBot, GPTBot and ChatGPT-User independently, and says sites should [allow OAI-SearchBot](https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt) to be eligible for ChatGPT search, without guaranteeing placement (vendor material). [Google-Extended](https://developers.google.com/crawling/docs/google-extended) does not affect inclusion or ranking in Google Search (vendor material). |
| Pages to keep out of AI answers use `noindex`, not only `robots.txt`. | Check headers or meta tags. | [Bing](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a): robots.txt controls crawl access, not indexing; NOINDEX keeps a URL out of search, Copilot and grounding results (vendor material). |
| Monitoring measures retrieval for the engine's own sub-queries. | Log rewritten queries where exposed. | For ChatGPT, retrieval for its rewritten sub-queries explained 32 per cent of the variation between pages of a site, page properties 2.8 per cent (study, [arXiv 2610.15033](https://arxiv.org/abs/2610.15033)). |
| Visibility is a frequency over repeated runs, with intervals. | At least two draws per query per occasion. | (study, [arXiv 2611.36697](https://arxiv.org/abs/2611.36697)); repeated answers named a different first item 32 per cent of the time (study, [arXiv 2611.30819](https://arxiv.org/abs/2611.30819)). |
| Markup is tested, not assumed, and full text is readable. | Treated versus control pages; compare static fetch with browser view. | Adding JSON-LD showed no clear citation gain against matched controls (vendor material, [Ahrefs](https://ahrefs.com/blog/schema-ai-citations)). Withholding a candidate's longer excerpt cut its selection by 19.8 to 39.6 points (study, [arXiv 2612.08965](https://arxiv.org/abs/2612.08965)). |

## First-pass checklist

- [ ] A random path returns 404, and task facts are in the initial HTML.
- [ ] A declared agent and a browser receive the same page.
- [ ] Every hard rule in an instruction file is enforced by a hook, permission or gate.
- [ ] The API rejects an unknown parameter with a 4xx naming it.
- [ ] Every non-idempotent write accepts an idempotency key.
- [ ] `mycli <write command> < /dev/null` exits non-zero and changes nothing.
- [ ] Every MCP tool has a `title`, explicit annotations and one risk level.
- [ ] A forced tool failure counts as an error in every target framework.
- [ ] Changing an argument after approval stops the call from running on that approval.
- [ ] The MCP server cannot reach internal hosts, and traces hold no secrets.
- [ ] Evals include an oracle, a no-op agent and a no-tooling control, and grade end state.
- [ ] AI visibility is reported as frequency over repeated runs, per engine.

## Sources and further reading

External sources are linked in the row that uses them and were opened on 2026-12-14. Studies are arXiv preprints unless stated. Curated list sections: [Discovery](../../../README.md#discovery-and-agent-readable-web), [Documentation](../../../README.md#documentation-for-agents), [Tool use and MCP](../../../README.md#tool-use-tool-descriptions-and-mcp), [Identity](../../../README.md#agent-identity-and-authorization), [Commerce](../../../README.md#agentic-commerce-and-payments), [Human control](../../../README.md#human-control-approval-and-recovery), [Security](../../../README.md#security-for-agent-facing-surfaces), [Observability](../../../README.md#observability-and-traces), [Evaluation](../../../README.md#evaluation), [Publishing and distribution](../../../README.md#publishing-and-distribution), [Publisher controls](../../../README.md#search-visibility-and-publisher-controls) and [GEO](../../../README.md#geo-and-ai-search-adjacent).

## Related pages

- [Getting started](../getting-started.md) and the [standards tracker](../standards-tracker.md)
- [Readiness scoring](../concepts/readiness-scoring.md)
- Tutorials: [Measure whether agents find, choose and use a product](measure-agent-choice.md), [Product discovery for shopping agents](product-discovery.md), [Test a WhatsApp agent and hand a conversation to a person](whatsapp-handoffs.md), [Ship a CLI that agents can install and use](ship-an-agent-cli.md), [Publish and distribute an MCP server](publish-an-mcp-server.md), [Distribute a skill across agent clients](distribute-a-skill.md), [Search and AI visibility](search-and-ai-visibility.md)
- References: [Design, build and secure an MCP server](design-an-mcp-server.md), [Design a CLI that agents can drive](cli-design-reference.md), [Distribution channels](distribution-channels.md), [AI crawlers and answer engines](ai-crawlers-and-answer-engines.md)
- Concepts: [Agent experience](../concepts/agent-experience.md), [Evaluating agent experience](../concepts/evaluating-agent-experience.md), [Agentic commerce](../concepts/agentic-commerce.md), [Recovery and handoffs](../concepts/recovery-and-handoffs.md), [Human approval and control](../concepts/human-approval-and-control.md), [Tool design](../concepts/tool-design.md), [Security for agent surfaces](../concepts/security-for-agent-surfaces.md)
