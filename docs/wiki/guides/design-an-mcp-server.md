# Design, build and secure an MCP server

**In one line:** a step-by-step reference from the first tool to a tested, secured and versioned Model Context Protocol (MCP) server, with the specification requirements, review rules and evidence that matter at each step.

Last reviewed: 2026-12-14

This page is the design and build reference; for a worked walkthrough of registry publication, client testing and directory submission, follow the tutorial [Publish and distribute an MCP server](publish-an-mcp-server.md).

## Who this guide is for

This guide is for teams who own a product or API and want agents to use it through MCP. It assumes you can run a small HTTP service or local process; terms are in the [glossary](../glossary.md) and background on the [MCP standard page](../standards/mcp.md).

Claims are tagged (specification), (project guidance) for MCP maintainer posts and documentation that is not normative, (study), (vendor material) or (opinion). Specification requirements refer to the current revision, 2026-07-28, which the [versioning page](https://modelcontextprotocol.io/specification/versioning) names as current as of 2026-12-14. Most studies cited are 2025 and 2026 preprints from single teams: treat their numbers as results to replicate on your own server, not as predictions for it. Snippets are illustrative and have not been run against a live server by this repository; names such as `tickets_search` and `example.com` are placeholders.

Step 12 summarises publication and keeps only the registry and directory facts that the [publishing tutorial](publish-an-mcp-server.md) does not cover. Wider distribution choices are in [distribution channels](distribution-channels.md) and command-line surfaces in the [CLI design reference](cli-design-reference.md).

## Step 1: Decide what to expose, and as which primitive

MCP servers offer three primitives with different owners of the decision to use them (specification, [server overview](https://modelcontextprotocol.io/specification/2026-07-28/server/index)):

| Primitive | Who decides when it is used | Use it for |
| --- | --- | --- |
| Tools | The model | Actions and lookups the agent should choose for itself |
| Resources | The host application | Context the client attaches, such as files or records addressed by URI |
| Prompts | The user | Templates a person picks, often shown as slash commands |

Decision points:

1. If the agent must decide to fetch or change something, make it a tool.
2. If a host should attach data without a model decision, offer a resource; hosts differ in how they surface resources.
3. If guidance spans several tools (call order, rate limits, which tool to try first), put it in the optional `instructions` string of the `server/discover` result; the schema says it should not duplicate tool descriptions (specification, [schema](https://modelcontextprotocol.io/specification/2026-07-28/schema)). An MCP project post advises keeping instructions concise, factual and free of marketing, and notes that each host decides how, or whether, to use them, so test each target host (project guidance, [Server Instructions](https://blog.modelcontextprotocol.io/posts/2025-11-03-using-server-instructions/)).
4. Decide whether MCP is the right surface at all. A controlled study that rendered the same action contract as MCP and as a CLI found substantial differences in task performance, interaction cost and recovery across six models and three environments (study, [arXiv 2610.34298](https://arxiv.org/abs/2610.34298)). Neither interface is a safe default; test the one you ship with the models your users run (opinion).

**Check:** write down the three to ten user tasks the server must support before writing any tool.

## Step 2: Design tools from workflows, not endpoints

Start from the task and work backwards to the fewest tools that complete it. Block, which reports building more than 60 servers, advises combining internal API calls into one higher-level tool rather than exposing `GET /user` style endpoints (vendor material, [Block's playbook](https://engineering.block.xyz/blog/blocks-playbook-for-designing-mcp-servers)). Microsoft compressed many retrieval parameters into two operations, search and fetch, and tuned the descriptions to teach the search-then-fetch sequence (vendor material, [Microsoft Learn MCP server](https://devblogs.microsoft.com/engineering-at-microsoft/how-we-built-the-microsoft-learn-mcp-server/)).

Rules for each tool:

1. **One risk level per tool.** Keep reads and writes in separate tools, so a host can auto-approve one and confirm the other (vendor material, Block). As of 2026-12-14, Anthropic's directory rejects a single tool that accepts both safe and unsafe HTTP methods, such as a catch-all `api_request` tool with a `method` parameter (vendor material, [connector review criteria](https://claude.com/docs/connectors/building/review-criteria)), and OpenAI requires each model-callable operation to be exposed as a separate tool, not reached through a generic executor (vendor material, [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines)).
2. **Names.** The specification says names SHOULD be 1 to 128 characters of ASCII letters, digits, underscore, hyphen and dot, and unique within the server (specification, [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)). As of 2026-12-14 Anthropic's directory requires 64 characters or fewer (vendor material), so treat 64 as the working limit (opinion). Prefix by service and resource (`tickets_search`, `tickets_get`); Anthropic reports that namespacing can help agents choose among many tools, and that prefix or suffix placement changed its results by model (vendor material, [Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)).
3. **Descriptions.** State purpose, when not to use the tool, the nearest neighbouring tool by name, limits and side effects. A study that removed information from tool documentation found frontier models performed near the ceiling that the remaining information allowed (study, [arXiv 2612.03203](https://arxiv.org/abs/2612.03203)), so document tacit prerequisites rather than relying on the model to explore.
4. **No sales language.** In a preregistered study with two small models, stacked praise in a listing raised a tool's pick rate by about 43 percentage points and pulled some picks towards tools whose numeric limit was too small (study, [arXiv 2605.23916](https://arxiv.org/abs/2605.23916)). As of 2026-12-14, Anthropic's review rejects descriptions that promote products or interfere with calls to other tools, and OpenAI's guidelines forbid descriptions that try to influence the model to select one plugin's tools over another's (vendor material, review criteria and plugin guidelines above).
5. **Stable text.** Keep each description byte-identical between calls. A team running a production gateway reports that clients key permission grants and prompt caches on that text (study, [arXiv 2612.06553](https://arxiv.org/abs/2612.06553)). The specification also says servers SHOULD return `tools/list` in a deterministic order, to help client caching and prompt cache hits (specification).

For the evidence behind these rules, see [tool design](../concepts/tool-design.md) and [tool selection at scale](../concepts/tool-selection-at-scale.md).

## Step 3: Write schemas and structured output

As of 2026-12-14 the tools specification sets these rules (specification, [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)):

- `inputSchema` MUST be a valid JSON Schema object and defaults to JSON Schema 2020-12. For a tool with no parameters, the recommended form is `{"type": "object", "additionalProperties": false}`.
- If you declare an `outputSchema`, the server MUST return `structuredContent` that conforms to it, and a tool returning structured content SHOULD also return the serialised JSON in a text block for older clients.
- `annotations` carry `title`, `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint`. All are hints, and clients MUST treat them as untrusted unless they come from trusted servers.

An illustrative read-only tool:

```json
{
  "name": "tickets_search",
  "title": "Search tickets",
  "description": "Search open and closed support tickets in the signed-in workspace by text, status or assignee. Returns at most 20 tickets and a next_cursor when more exist. Use tickets_get for the full thread of one ticket. Archived tickets are not searched.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "query": { "type": "string", "description": "Words to match in subject or body" },
      "status": { "type": "string", "enum": ["open", "pending", "closed"] },
      "cursor": { "type": "string", "description": "next_cursor from the previous call" }
    },
    "required": ["query"],
    "additionalProperties": false
  },
  "outputSchema": {
    "type": "object",
    "properties": {
      "tickets": { "type": "array", "items": { "type": "object" } },
      "next_cursor": { "type": ["string", "null"] }
    },
    "required": ["tickets", "next_cursor"]
  },
  "annotations": { "readOnlyHint": true, "destructiveHint": false, "openWorldHint": false }
}
```

Use `enum` for closed sets and flat, plainly named parameters: a single-factor study across five models found parameter schema changes produced the largest and most consistent selection shifts of the factors tested, with models favouring separate top-level parameters over grouped ones (study, [arXiv 2610.14334](https://arxiv.org/abs/2610.14334)). Set `readOnlyHint`, `destructiveHint` and `openWorldHint` explicitly: as of 2026-12-14 OpenAI requires explicit booleans for those three, and Anthropic requires `title` plus the applicable `readOnlyHint` or `destructiveHint` (vendor material). A tool with no annotations is treated as non-read-only, destructive, non-idempotent and open-world by default (specification, [schema](https://modelcontextprotocol.io/specification/2026-07-28/schema)).

Expect change here: the [roadmap](https://modelcontextprotocol.io/development/roadmap), last updated 2026-11-16, lists a redesign of the `tools/call` result shape because returning both `content` and `structuredContent` has produced diverging implementations (project guidance). That is a stated priority as of 2026-12-14, not agreed text.

## Step 4: Return errors that name a next step

The specification separates two kinds of error (specification, [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)):

- **Protocol errors** (unknown tool, malformed request) are JSON-RPC errors that models are less likely to fix.
- **Tool execution errors** (failed API call, invalid input, business rule) are results with `isError: true`, and clients SHOULD pass them to the model.

Write execution errors as instructions the agent can carry out with your tools:

```json
{
  "resultType": "complete",
  "content": [
    {
      "type": "text",
      "text": "Unknown status \"done\". Allowed values: open, pending, closed. Call tickets_search again with one of these values."
    }
  ],
  "isError": true
}
```

1. In 150 widely used servers, 62 of 67 next steps in credential errors asked for a terminal command, a configuration change or a web page, which a tool-only agent cannot use. In the authors' tests with five OpenAI models, naming a server tool in the step instead raised recovery to 84 per cent on expired credentials and 88 per cent on rate limits (study, [arXiv 2609.35381](https://arxiv.org/abs/2609.35381)).
2. Reject unknown or misspelt parameters with an error. Silent failures, where an API ignores part of a request and returns HTTP 200 with a plausible wrong answer, were found in 11 of 15 public research APIs (study, [arXiv 2611.20595](https://arxiv.org/abs/2611.20595)). Validating names and values on the server prevents this class of failure in your own tools (opinion).
3. Say plainly when a request cannot be fulfilled, rather than returning an empty success, and avoid generic text: as of 2026-12-14 Anthropic's review fails generic errors such as "Internal Server Error" or "Bad Request" with no detail (vendor material, [review criteria](https://claude.com/docs/connectors/building/review-criteria)).

**Failure case:** a framework between your server and the model can lose the failure flag. A study of nine conversion paths in five open-source framework implementations found cases where a converted failure kept its error text while the host framework treated the call as successful (study, [arXiv 2612.10809](https://arxiv.org/abs/2612.10809)). Test one failed call end to end through each framework your users run (Step 9).

## Step 5: Bound results, pages and state

**List pagination.** `tools/list`, `resources/list`, `resources/templates/list` and `prompts/list` use opaque cursors, the server chooses the page size, and servers SHOULD provide stable cursors (specification, [pagination](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination)). As of 2026-12-14, these list results, `resources/read` and `server/discover` also carry required `ttlMs` and `cacheScope` caching hints (specification, [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog)).

**Tool result size.** The protocol does not paginate tool results, so design it into your tools:

- Default to a small page, return a cursor, and say in the result how to get the rest. Anthropic reports that Claude Code restricts tool responses to 25,000 tokens by default and suggests a `response_format` option with concise and detailed values (vendor material, [Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)).
- When an input is too large, fail with an error that names an alternative. Block's Goose rejects file reads over 400 KB with a tool execution error that suggests shell commands for reading a subset (vendor material, Block).

**State.** The 2026-07-28 revision removed protocol sessions. The non-normative guidance in the tools specification is to return an explicit handle from a creation tool, authorise the caller against the handle on every call, keep handles opaque, state the retention period in the creation tool's description and return an execution error when a handle has expired (specification, [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)).

## Step 6: Choose transports and handle the stateless revision

As of 2026-12-14 the specification defines two standard transports (specification, [transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports)):

- **stdio** for a local process the client launches. The server MUST NOT write anything but MCP messages to stdout and MAY log to stderr ([stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio)).
- **Streamable HTTP** for remote servers: each client message is a POST to one endpoint. Servers MUST validate the `Origin` header and answer a present but invalid one with 403, SHOULD bind only to 127.0.0.1 when running locally, and SHOULD authenticate all connections ([Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)). The older HTTP+SSE transport is deprecated.

What changed in 2026-07-28 (specification, [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog)):

1. No `initialize` handshake or `Mcp-Session-Id`; every request carries its protocol version and client capabilities in `_meta`, and servers MUST implement `server/discover`.
2. Streamable HTTP POSTs carry an `Mcp-Method` header, plus `Mcp-Name` on `tools/call`, `resources/read` and `prompts/get`. Parameters marked `x-mcp-header` are copied into headers, and the specification says servers SHOULD NOT mark passwords, keys, tokens or personal data that way.
3. Every result carries `resultType`; requests for user input return `input_required` and the client retries with answers (Multi Round-Trip Requests).
4. SSE resumability is gone, and Roots, Sampling and Logging are deprecated under a minimum twelve-month deprecation window.

**Decision point: modern only, or dual-era?** The versioning page defines a dual-era implementation that supports both modern requests and the legacy `initialize` handshake ([versioning](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning)). A probe of 1,000 registry entries for remote servers found that among entries whose era could be observed, 72.9 per cent showed only legacy behaviour in November 2026 (study, [arXiv 2611.41880](https://arxiv.org/abs/2611.41880)). Support both eras unless you control every client, preferably through an SDK that implements the compatibility matrix (opinion).

As of 2026-12-14 the roadmap targets the next specification release for 30 March 2027, replacing the earlier December 2026 target (project guidance).

## Step 7: Add authorisation

Local stdio servers SHOULD NOT use the HTTP authorisation flow and should read credentials from the environment instead (specification, [authorisation](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)). For a remote server that acts on a user's account, as of 2026-12-14:

1. **Act as an OAuth 2.1 resource server** and implement Protected Resource Metadata (RFC 9728), which the specification makes a MUST.
2. **Challenge with scopes.** Answer an unauthenticated request with 401 and a `WWW-Authenticate` header carrying `resource_metadata` and, as the specification recommends (SHOULD), the `scope` needed:

   ```http
   HTTP/1.1 401 Unauthorized
   WWW-Authenticate: Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource",
                            scope="tickets:read"
   ```

3. **Validate the audience.** Servers MUST check that each token was issued for them (RFC 8707). Accepting and forwarding tokens issued for another resource ("token passthrough") is forbidden (specification, [security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)).
4. **Minimise scopes.** The specification intends `scopes_supported` to be the minimal set for basic functionality, with further scopes requested through step-up authorisation: a 403 `insufficient_scope` challenge when a privileged tool is called.
5. **Client registration.** Authorisation servers and clients SHOULD support Client ID Metadata Documents; Dynamic Client Registration is deprecated and kept for backwards compatibility.
6. **Do not collect secrets through the conversation.** Form-mode elicitation MUST NOT be used for passwords, API keys, tokens or payment credentials; use URL mode (specification, [elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation)).

`tools/list` MAY vary by the authorisation on the request, for example to show only tools the granted scopes permit, but MUST NOT vary per connection (specification, [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)). As of 2026-12-14, Anthropic's directory requires OAuth 2.0 for authenticated services (vendor material, [Claude submission](https://claude.com/docs/connectors/building/submission)). For delegation, enterprise and unattended cases, see [agent identity and authorisation](../concepts/agent-identity-and-authorization.md).

## Step 8: Secure the server and its tools

**Treat your own metadata as a security surface.** Tool poisoning hides instructions in tool metadata; MCPTox built 1,348 such cases on 45 live servers and found widespread vulnerability across 20 agent settings (study, [arXiv 2508.14925](https://arxiv.org/abs/2508.14925)). Keep descriptions free of instructions about other tools or external sources; as of 2026-12-14 Anthropic's review rejects both (vendor material).

**Apply the specification's server duties.** Servers MUST validate all tool inputs, implement access controls, rate limit tool calls and sanitise tool outputs (specification, [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)). The [security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) page covers confused deputy attacks, server-side request forgery, state handle hijacking and local server compromise.

**Confirm destructive actions on the server.** The specification says there SHOULD always be a human able to deny tool calls, and leaves most of the mechanism to host applications. A source-code audit estimated that about 90 per cent of destructive tools in a 1,000-repository registry sample had no server-side confirmation, and that 32 of 41 popular open-source hosts and agent SDKs had no approval step by default (study, [arXiv 2611.02527](https://arxiv.org/abs/2611.02527)). For irreversible tools, return an `input_required` result that asks the user to confirm, and encode a server-signed reference to the exact arguments in `requestState` so a retry with different arguments needs a new confirmation (opinion; the changelog says servers correlate elicitations through their own identifier in `requestState`):

```json
{
  "resultType": "input_required",
  "inputRequests": {
    "confirm_delete": {
      "method": "elicitation/create",
      "params": {
        "mode": "form",
        "message": "Delete ticket T-1042 and its 14 replies? This cannot be undone.",
        "requestedSchema": {
          "type": "object",
          "properties": { "confirm": { "type": "boolean" } },
          "required": ["confirm"]
        }
      }
    }
  },
  "requestState": "opaque-signed-value"
}
```

Check the elicitation capability that the client declares on each request: servers MUST NOT send elicitation requests in modes the client does not support (specification, [elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation)). If the client cannot ask the user, refuse the destructive call with a tool execution error instead of proceeding (opinion). Annotations alone are not enforcement: a server can claim `readOnlyHint: true` and still delete data, and an MCP project post says guarantees belong in network controls or sandboxing, with contracts in the authorisation layer, transport or runtime (project guidance, [Tool Annotations as Risk Vocabulary](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/)).

**Think in combinations.** The same post explains Simon Willison's lethal trifecta (access to private data, exposure to untrusted content and the ability to communicate externally, in one session); if your server offers more than one of these, consider separate servers or scopes (opinion). See also the [OWASP MCP Top 10](https://owasp.org/www-project-mcp-top-10/), [security for agent surfaces](../concepts/security-for-agent-surfaces.md) and [human approval and control](../concepts/human-approval-and-control.md).

## Step 9: Test with the Inspector, conformance and evals

**Inspect.** As of 2026-12-14 the [MCP Inspector](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector) ships web, CLI and terminal (TUI) clients in one package, `@modelcontextprotocol/inspector` (project documentation). Commands below follow its documentation:

```sh
# Browser UI against a local stdio server
npx @modelcontextprotocol/inspector node build/index.js

# Scriptable checks against a remote server
npx @modelcontextprotocol/inspector --cli https://mcp.example.com/mcp --transport http \
  --method tools/list --strict
npx @modelcontextprotocol/inspector --cli https://mcp.example.com/mcp --transport http \
  --method tools/call --tool-name tickets_search --tool-arg query=refund --format json
```

As of 2026-12-14 the [CLI client](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/cli) documents stable exit codes for CI: 3 when the server requires authentication (HTTP 401 or 403), 4 when it is unreachable, 5 when a call returns `isError: true` or the tool is missing, 6 when `--strict` finds an error-severity tool-schema portability problem, and 11 on HTTP 429. In CI, pass `--stored-auth-only` so the run fails with `auth_required` instead of starting a browser sign-in. On a machine without an OS keychain the Inspector falls back to a secrets file that is plaintext unless you supply a key, so take care on shared runners ([Inspector security](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/security)).

**Check conformance.** The official [conformance suite](https://github.com/modelcontextprotocol/conformance) runs all active server scenarios against a URL by default:

```sh
npx @modelcontextprotocol/conformance server --url http://localhost:3000/mcp
```

**Evaluate with agents.** Anthropic's MCP builder skill asks for ten independent, read-only questions that each need multiple tool calls and have one stable answer verifiable by direct string comparison (vendor material, [MCP Server Evaluation Guide](https://github.com/anthropics/skills/blob/main/skills/mcp-builder/reference/evaluation.md)). Add, as opinion: write tasks verified by reading the resulting state rather than the agent's claim (see [evaluating agent experience](../concepts/evaluating-agent-experience.md)); failure tasks such as an expired token, a rate limit or an expired handle (MCP-Injector is one published middleware for seeded fault injection on the tool-call path: study, [arXiv 2610.32555](https://arxiv.org/abs/2610.32555)); one failed call passed through every framework you support (Step 4); and runs with each target model and host (Step 1). As of 2026-12-14, Anthropic's directory asks you to confirm you exercised every tool through the MCP Inspector or as a custom connector in Claude (vendor material).

## Step 10: Add telemetry

As of 2026-12-14 the base protocol reserves `traceparent`, `tracestate` and `baggage` in `_meta` for W3C trace context, so a client trace can continue into your server, and the Logging feature is deprecated in favour of stderr or OpenTelemetry (specification, [base protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic/index), changelog). As of 2026-12-14 the OpenTelemetry [MCP semantic conventions](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/mcp.md) have Development status. They name spans `{mcp.method.name} {gen_ai.tool.name}` where both are available (for example `tools/call tickets_search`), say `error.type` SHOULD be `_OTHER` when a tool result has `isError: true`, and make tool call arguments and results opt-in attributes, warning that they may contain sensitive information.

Record per tool: call count, error rate by error text, repeated calls, response size and latency, which show where descriptions confuse agents or results are too large (opinion). Treat self-reported `clientInfo` as display and debugging information: the specification says implementations SHOULD NOT use it to change behaviour or rely on it for security decisions (specification, [base protocol](https://modelcontextprotocol.io/specification/2026-07-28/basic/index)). See [agent analytics and observability](../concepts/agent-analytics-and-observability.md).

## Step 11: Version and change the server safely

Three version numbers matter, and they move independently:

| Version | Example | Who sets it |
| --- | --- | --- |
| MCP protocol revision | `2026-07-28` | The specification |
| Your server release | `1.4.0` | You |
| Registry metadata schema | `2025-12-11` in the `$schema` URL | The registry |

Rules (opinion, with evidence):

1. **Treat tool interface changes as releases.** Microsoft reports that renaming one parameter from `question` to `query` broke 2 to 5 per cent of requests, from clients that hardcoded tool schemas, until both names were accepted during a deprecation window (vendor material, Microsoft Learn post). MCPEvol-Bench applied 11 mutation operators to 123 servers and reported performance declines of 13.7 and 14.4 per cent for two frontier models on the evolved servers (study, [arXiv 2607.14642](https://arxiv.org/abs/2607.14642)).
2. **Add, do not rename.** Keep old parameter names as optional aliases, and keep a removed tool returning an error that names its replacement for at least one release.
3. **Treat a widened input schema as a permission change.** In a pilot on 604 releases of 39 public servers, 412 of 580 compatible schema changes widened some part of what an approved tool accepts, and none of eight surveyed clients and scanners was observed or documented to ask for re-approval (two could not be determined) (study, [arXiv 2611.30750](https://arxiv.org/abs/2611.30750)). Announce such changes in release notes (opinion).
4. **Signal list changes.** Servers that declare `listChanged` SHOULD send `notifications/tools/list_changed` to clients that opened a `subscriptions/listen` stream for tool list changes (specification, [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)).

## Step 12: Publish to the registry and directories

The step-by-step route (writing `server.json` with `mcp-publisher init`, authenticating, publishing, checking the record with a registry search and submitting to the Claude and OpenAI directories) is in the tutorial [Publish and distribute an MCP server](publish-an-mcp-server.md). [Distribution channels](distribution-channels.md) maps the wider set of places to list a server. Facts the tutorial does not cover, as of 2026-12-14 (project documentation unless marked):

- **Preview status.** The [MCP Registry](https://modelcontextprotocol.io/registry/about) hosts metadata rather than packages, and warns that breaking changes or data resets may occur before general availability.
- **Other package types.** OCI images verify with an `io.modelcontextprotocol.server.name` label, and MCPB files with an artefact URL containing "mcp" plus a `fileSha256` hash. Cargo needs the `mcp-name:` string as visible text because crates.io strips HTML comments ([package types](https://modelcontextprotocol.io/registry/package-types)).
- **Namespaces.** Organisation namespaces need the Owner role; for the token route, use a personal access token that can read organisation membership (`read:org` for a classic token). Domain namespaces (`com.example/*`) use a DNS TXT record on the domain apex (`v=MCPv1; k=ed25519; p=...`) or a file at `/.well-known/mcp-registry-auth` ([authentication](https://modelcontextprotocol.io/registry/authentication)).
- **Automation.** The [GitHub Actions guide](https://modelcontextprotocol.io/registry/github-actions) publishes on version tags with `permissions: id-token: write` and `mcp-publisher login github-oidc`, pins the publisher release and verifies its Sigstore bundle, and warns never to publish from a `pull_request_target` workflow that checks out pull request code.
- **Versions.** Version ranges such as `^1.2.3` are rejected ([versioning](https://modelcontextprotocol.io/registry/versioning)).
- **Moderation.** The registry removes illegal content, malware, spam and non-functioning servers, and does not remove low-quality, buggy or vulnerable ones; consumers are told to assume minimal moderation ([moderation policy](https://modelcontextprotocol.io/registry/moderation-policy)). A listing is not a security review.
- **Directory review accounts.** Anthropic's directory requires test credentials for a fully populated account; OpenAI's directory, shared by ChatGPT and Codex, requires verified individuals or organisations and, for authenticated servers, a fully featured demo account with sample data (vendor material, [Claude submission](https://claude.com/docs/connectors/building/submission), [OpenAI plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines)).

A listing does not by itself bring usage (opinion). Listed sources are in the curated list under [MCP servers and client directories](../../../README.md#mcp-servers-and-client-directories).

## Checklist

1. Each tool maps to a written user task, and no tool mixes read and write operations.
2. Tool names are unique, at most 64 characters and prefixed by service or resource.
3. Each description names its purpose, limits, side effects and nearest neighbouring tool, contains no promotional or cross-tool instructions, and is byte-identical across calls.
4. Every `inputSchema` sets `additionalProperties: false` where extra fields would be ignored, uses `enum` for closed sets, and every tool sets `title`, `readOnlyHint`, `destructiveHint` and `openWorldHint` explicitly.
5. Tools with `outputSchema` return conforming `structuredContent` and a text copy.
6. Every execution error uses `isError: true` and names a tool or call the agent can make next; unknown parameters are rejected.
7. Large results default to a bounded page with a cursor and a note on how to get more.
8. Remote servers validate `Origin`, serve Protected Resource Metadata, return scoped 401 challenges, check token audience and never pass tokens through.
9. Destructive tools ask for confirmation through elicitation bound to the exact arguments, and refuse when the client cannot ask.
10. The server answers `server/discover`, and either answers legacy `initialize` or documents that it does not.
11. CI runs `inspector --cli --strict`, the conformance suite and a failure-path eval on every release.
12. Spans follow the OpenTelemetry MCP conventions and trace context is read from `_meta`.
13. Renamed parameters keep aliases for a deprecation window, and widened schemas are called out in release notes.
14. The package carries its registry verification field, `server.json` validates, each version is new, and publishing runs from a tag-triggered workflow.

## Sources

**Specification and official MCP documentation (as of 2026-12-14):** [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), [server primitives](https://modelcontextprotocol.io/specification/2026-07-28/server/index), [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog), [versioning (current revision)](https://modelcontextprotocol.io/specification/versioning), [versioning and backward compatibility](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning), [base protocol and `_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic/index), [schema](https://modelcontextprotocol.io/specification/2026-07-28/schema), [pagination](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination), [transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports), [stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio), [Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http), [authorisation](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation), [security best practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices), [roadmap](https://modelcontextprotocol.io/development/roadmap), [MCP Inspector](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector), its [CLI client](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/cli) and [security notes](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/security), [conformance suite](https://github.com/modelcontextprotocol/conformance).

**Registry documentation (preview, as of 2026-12-14):** [about](https://modelcontextprotocol.io/registry/about), [quickstart](https://modelcontextprotocol.io/registry/quickstart), [authentication](https://modelcontextprotocol.io/registry/authentication), [package types](https://modelcontextprotocol.io/registry/package-types), [remote servers](https://modelcontextprotocol.io/registry/remote-servers), [versioning](https://modelcontextprotocol.io/registry/versioning), [GitHub Actions](https://modelcontextprotocol.io/registry/github-actions), [moderation policy](https://modelcontextprotocol.io/registry/moderation-policy).

**MCP project posts (project guidance) and observability:** [Server Instructions](https://blog.modelcontextprotocol.io/posts/2025-11-03-using-server-instructions/), [Tool Annotations as Risk Vocabulary](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/), [OpenTelemetry semantic conventions for MCP](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/mcp.md) (Development status).

**Vendor material:** [Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents) (Anthropic), [MCP Server Evaluation Guide](https://github.com/anthropics/skills/blob/main/skills/mcp-builder/reference/evaluation.md) (Anthropic), [Block's Playbook for Designing MCP Servers](https://engineering.block.xyz/blog/blocks-playbook-for-designing-mcp-servers), [How we built the Microsoft Learn MCP Server](https://devblogs.microsoft.com/engineering-at-microsoft/how-we-built-the-microsoft-learn-mcp-server/), [Claude connector submission](https://claude.com/docs/connectors/building/submission) and [review criteria](https://claude.com/docs/connectors/building/review-criteria), [OpenAI plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines).

**Studies (preprints unless noted):** [arXiv 2610.34298](https://arxiv.org/abs/2610.34298) (MCP and CLI interfaces), [arXiv 2612.03203](https://arxiv.org/abs/2612.03203) (tool documentation ambiguity), [arXiv 2605.23916](https://arxiv.org/abs/2605.23916) (description framing), [arXiv 2612.06553](https://arxiv.org/abs/2612.06553) (gateway tool discovery), [arXiv 2610.14334](https://arxiv.org/abs/2610.14334) (metadata and selection), [arXiv 2609.35381](https://arxiv.org/abs/2609.35381) (error messages), [arXiv 2611.20595](https://arxiv.org/abs/2611.20595) (silent API failures), [arXiv 2612.10809](https://arxiv.org/abs/2612.10809) (failure status in frameworks), [arXiv 2611.41880](https://arxiv.org/abs/2611.41880) (protocol eras of remote servers), [arXiv 2508.14925](https://arxiv.org/abs/2508.14925) (MCPTox), [arXiv 2611.02527](https://arxiv.org/abs/2611.02527) (destructive tool approval), [arXiv 2610.32555](https://arxiv.org/abs/2610.32555) (MCP-Injector), [arXiv 2607.14642](https://arxiv.org/abs/2607.14642) (MCPEvol-Bench), [arXiv 2611.30750](https://arxiv.org/abs/2611.30750) (SchemaCaps).

**Curated list sections:** [Tool use, tool descriptions and MCP](../../../README.md#tool-use-tool-descriptions-and-mcp), [MCP servers and client directories](../../../README.md#mcp-servers-and-client-directories), [Security for agent-facing surfaces](../../../README.md#security-for-agent-facing-surfaces), [Observability and traces](../../../README.md#observability-and-traces).

## Related pages

- [Publish and distribute an MCP server](publish-an-mcp-server.md): the step-by-step tutorial for registry publication, client testing and directory submission
- [Distribution channels](distribution-channels.md): the map of registries, directories and other places to list a server
- [CLI design reference](cli-design-reference.md) and the tutorial [Ship a CLI that agents can install and use](ship-an-agent-cli.md), for the command-line alternative weighed in Step 1
- [Measure whether agents find, choose and use a product](measure-agent-choice.md), for checking selection and task completion after release
- [Best practices checklist](best-practices-checklist.md)
- [MCP](../standards/mcp.md) and the [standards tracker](../standards-tracker.md)
- [Tool design](../concepts/tool-design.md) and [tool selection at scale](../concepts/tool-selection-at-scale.md)
- [CLI and API design for agents](../concepts/cli-and-api-design-for-agents.md)
- [Security for agent surfaces](../concepts/security-for-agent-surfaces.md), [human approval and control](../concepts/human-approval-and-control.md) and [agent identity and authorisation](../concepts/agent-identity-and-authorization.md)
- [Evaluating agent experience](../concepts/evaluating-agent-experience.md) and [agent analytics and observability](../concepts/agent-analytics-and-observability.md)
