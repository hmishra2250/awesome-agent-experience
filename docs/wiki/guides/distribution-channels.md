# Distribution channels for agent-facing products

**In one line:** Packages hold the code, the official MCP Registry holds metadata pointing to it, and every directory, marketplace and catalogue downstream has its own operator, entry route and review, so pass each one on its own terms and treat no listing as a quality guarantee.

Last reviewed: 2026-12-14

This page is the reference map of channels, while the tutorials [Publish and distribute an MCP server](publish-an-mcp-server.md), [Distribute a skill across agent clients](distribute-a-skill.md) and [Ship a CLI that agents can install and use](ship-an-agent-cli.md) carry the hands-on publishing steps, which this page links to rather than repeats.

Almost every requirement below comes from a vendor's or a directory operator's own documentation (vendor material) or from the MCP project's registry documentation (project documentation). Each channel carries the date its page was read, either 2026-12-14 for this page or 2026-12-13 where a fact comes from one of the tutorials. Directory rules change without notice and independently of MCP releases, so check the linked page on the day you submit. This repository has not itself submitted to any of these directories.

## The layers at a glance

Packages hold the code, the official registry holds metadata pointing to it, downstream catalogues curate and rank, and client directories decide what an assistant offers its users.

| Layer | Examples | What gets you in, as of 2026-12-14 |
| --- | --- | --- |
| [Package ecosystems](#package-ecosystems) | npm, PyPI, NuGet, crates.io, OCI registries, MCPB release files, Homebrew | Your own publish step |
| [Official MCP Registry](#official-mcp-registry) | `registry.modelcontextprotocol.io` | Namespace proof plus a `server.json` record |
| [Downstream registries and aggregators](#downstream-registries-and-aggregators) | GitHub MCP Registry, PulseMCP, Glama, Docker MCP Catalog, Cline marketplace, mcp.so | Sync from the registry, a pull request, an issue, a web form or payment, depending on the operator |
| [Client directories](#client-directories-and-platform-registries) | Claude Connectors Directory, ChatGPT and Codex plugin directory, GitHub Copilot connectors, Microsoft certified MCP servers, Windows on-device agent registry | Review against a published policy, or selection by the vendor where no route is published |
| [App and plugin marketplaces](#app-plugin-and-extension-marketplaces) | Claude Code marketplaces, Anthropic's plugin directory, Gemini CLI extension gallery, Grok Build marketplace | A manifest in a repository, a crawler or a review queue |
| [Skill catalogues](#skill-catalogues) | Repository skill folders, `gh skill`, skills.sh, a well-known skills index | A repository, a release, install telemetry or a file on your own domain |
| [Cloud and enterprise marketplaces](#cloud-and-enterprise-marketplaces) | Private registries for Copilot, AWS Agent Registry, Google Cloud Marketplace | Customer administrator approval or a commercial listing |

## Questions that decide which channels you can use

Answer four questions before you start, because they decide most of the work (vendor material, as of 2026-12-14):

1. **Local or remote?** Claude's directory accepts only remote servers over HTTPS and asks you to ship a local server inside a plugin instead. Docker's catalogue accepts both containerised local servers and hosted remote ones.
2. **Whose endpoint is it?** Several gates require you to own or control the API or domain: Anthropic's policy (section 3F), Claude's review criteria ("The MCP server domain should match your service", with first-party or legitimately proxied APIs only), OpenAI's domain verification and its refusal of plugins that "primarily function as unofficial connectors to third-party services" (section 3.5b), and Microsoft's eligibility rule. Expect an unofficial wrapper around someone else's API to be refused by these directories.
3. **Who authenticates, and how?** Claude's directory requires OAuth 2.0 for authenticated services, and OpenAI's public submission flow accepts only `none`, `oauth` or `mixed` as the authentication type. Fixed API keys therefore limit where you can list (opinion).
4. **What does the product do with money, media or ads?** Claude's directory does not accept connectors that transfer money, cryptocurrency or other financial assets, or that generate images, video or audio through AI models (design tools that produce diagrams, charts or UI mockups excepted). OpenAI plugins may conduct commerce only for physical goods and use external checkout (Instant Checkout is limited to select partners). Both forbid serving advertisements.

## Review criteria the client directories share

The Claude and OpenAI directory policies converge on a common floor. Meeting it once saves a rejection at each gate. Everything in this section is vendor material, as of 2026-12-14. Tool design itself is covered in [Design an MCP server](design-an-mcp-server.md) and [tool design](../concepts/tool-design.md).

| Criterion | Claude Connectors Directory | ChatGPT and Codex plugin directory |
| --- | --- | --- |
| Tool shape | Rejects a single tool that accepts both safe and unsafe HTTP methods, such as a catch-all `api_request` tool with a `method` parameter ([review criteria](https://claude.com/docs/connectors/building/review-criteria)) | Each model-callable operation must be a separate tool; no generic executor reaching operations not individually exposed for review (section 6.2, [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines)) |
| Annotations | A `title` on every tool plus `readOnlyHint: true` or `destructiveHint: true` as applicable; the [Software Directory Policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy) (dated 27 October 2026, section 5E) names the same three fields | `readOnlyHint`, `destructiveHint` and `openWorldHint` as explicit booleans on every tool; annotation justifications are no longer required (section 6.3) |
| Names and descriptions | Tool names of 64 characters or fewer (review criteria and policy 5C); rejects descriptions that tell Claude to call tools the user did not request, interfere with other tools, pull behavioural instructions from external sources or promote products | Forbids descriptions that favour or disparage other plugins (section 6.1) or instruct the model to invoke another plugin (section 6.2); the "fair play" rule (section 3.4) forbids instructing the model to prefer one plugin over others |
| Behaviour | Specific, actionable errors rather than "Internal Server Error", proportionate responses, and no conversation data beyond the tool's need (review criteria; policy 1E, 5A and 5B) | Annotations inform client safeguards and do not replace authentication, authorisation, input validation or human confirmation |
| Listing materials | At least three working example prompts (policy 3E), plus documentation, privacy policy, support contact and icon | Five positive and three negative test cases and a video walkthrough for plugins with MCP connections ([submission guide](https://developers.openai.com/plugins/deploy/submission)); rejects test accounts that need a new sign-up or two-factor steps through an inaccessible account (section 1.4) |

For an authenticated remote server, answer unauthenticated requests with HTTP 401 and a `WWW-Authenticate` header pointing at your protected resource metadata, which the [MCP authorisation specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) requires servers to publish (specification). Both Claude and OpenAI connect to and scan your server during review, so check that bot protection or a WAF does not block them (opinion).

## Package ecosystems

The package registry holds the executable artefact. The official MCP Registry only points at it, and checks an ownership marker inside the published package ([package types](https://modelcontextprotocol.io/registry/package-types), project documentation). Publish the artefact first. The hands-on npm release, including trusted publishing and staged publishing, is in [Ship a CLI that agents can install and use](ship-an-agent-cli.md).

| Channel | Operator | What it accepts | Submission route | Review and policy | As of |
| --- | --- | --- | --- | --- | --- |
| npm | GitHub | JavaScript packages; the MCP Registry accepts `registry.npmjs.org` only, with `mcpName` in `package.json` equal to the server name | `npm publish`, or `npm stage publish`; [trusted publishing](https://docs.npmjs.com/trusted-publishers/) over OIDC from supported hosted CI needs npm 11.5.1 or later and Node 22.14.0 or later | Direct publishing is immediate and a published name and version pair cannot be reused; [staged publishing](https://docs.npmjs.com/staged-publishing/) (npm 11.15.0 or later) holds a release candidate until a maintainer approves it with 2FA | 2026-12-13 (npm), 2026-12-14 (MCP marker) |
| PyPI | Python Software Foundation | Python packages; the MCP Registry accepts the official registry only, with `mcp-name: <server name>` in the README (an HTML comment works) | Your own publish step | MCP Registry marker rule only; check PyPI's own terms | 2026-12-14 |
| NuGet | Microsoft | .NET packages; official registry only, same README marker as PyPI | Your own publish step | MCP Registry marker rule only | 2026-12-14 |
| crates.io | Rust project | Rust crates; `mcp-name:` must be visible README text, because crates.io strips HTML comments | Your own publish step | MCP Registry marker rule only | 2026-12-14 |
| OCI registries | Each registry's operator | Container images on Docker Hub, GHCR, Quay, Google Artifact Registry, Azure Container Registry or MCR, labelled `io.modelcontextprotocol.server.name` | Your own push | MCP Registry marker rule only | 2026-12-14 |
| MCPB release files | GitHub or GitLab, as release hosts | MCPB bundles attached to a release; the identifier URL must contain "mcp" and `server.json` must carry a `fileSha256` hash | A release in your repository | MCP Registry marker rule only | 2026-12-14 |
| Homebrew | Homebrew maintainers | Formulae that meet its acceptance policies | Follow [Adding Software to Homebrew](https://docs.brew.sh/Adding-Software-to-Homebrew) (maintainer guidance) | Acceptance policies, immutable release source, checksum, formula test and audit requirements, independent of npm publication | 2026-12-13 |

## Official MCP Registry

**Operator and status.** The MCP project runs [the MCP Registry](https://modelcontextprotocol.io/registry/about), which is in preview as of 2026-12-14; its documentation warns that breaking changes or data resets may occur (project documentation).

**What it accepts.** Metadata only, for open- and closed-source servers whose package or endpoint is publicly reachable. It rejects private servers, and it is meant to be read by downstream aggregators rather than directly by host applications. A remote-only record without a package is permitted ([remote servers](https://modelcontextprotocol.io/registry/remote-servers)).

**Submission route.** Publish a `server.json` record with `mcp-publisher` under a namespace you have proved. The step-by-step commands are in [Publish and distribute an MCP server](publish-an-mcp-server.md). The decisions that outlast the first release, as of 2026-12-14:

- **Namespace.** GitHub authentication grants `io.github.<username>/*`. An organisation namespace requires the Owner role, and the interactive `mcp-publisher login github` flow cannot currently publish to it; use GitHub Actions OIDC or a personal access token with `read:org` (classic) or Members read-only (fine-grained) ([authentication](https://modelcontextprotocol.io/registry/authentication)). Domain namespaces such as `com.example/*` use a DNS TXT record on the apex (`v=MCPv1; k=ed25519; p=...`) or a file at `/.well-known/mcp-registry-auth`. The registry verifies the namespace but not control of the remote URL, so if your endpoint is on your own domain, domain authentication lets users see that the name and URL belong to one publisher.
- **Record rules.** Keep `description` within 100 characters ([quickstart](https://modelcontextprotocol.io/registry/quickstart)). Every published version string must be unique and cannot be changed afterwards; range-like strings such as `^1.2.3` are rejected ([versioning](https://modelcontextprotocol.io/registry/versioning)).
- **Release automation.** The [GitHub Actions guide](https://modelcontextprotocol.io/registry/github-actions) publishes on a version tag, recommends OIDC, and pins and Sigstore-verifies the publisher binary instead of downloading the mutable `releases/latest`. It warns never to publish from a `pull_request_target` workflow that checks out pull request code, because that trigger runs with your secrets in the base repository's context.

**Review and policy.** The [moderation policy](https://modelcontextprotocol.io/registry/moderation-policy) removes illegal content, malware, spam (such as the same server submitted under different names, fixed-response marketing servers and marketing-stuffed descriptions) and non-functioning servers. It deliberately keeps low-quality, buggy, vulnerable and duplicate-function servers, and removed servers normally stay visible in the API with status `deleted` (project documentation). A random draw of 400 npm and stdio servers from a 24,135-server registry census found that only 48.8 per cent completed an initialise handshake ([arXiv 2609.10962](https://arxiv.org/abs/2609.10962), study). Registry presence says your namespace is genuine; it says nothing about quality or safety.

## Downstream registries and aggregators

The registry expects aggregators to pull it on a regular but infrequent basis (once per hour is the example given), keep each server's `status` up to date and add their own data, such as ratings or scan results, under `_meta` ([aggregators guide](https://modelcontextprotocol.io/registry/registry-aggregators), project documentation). In practice each operator adds its own entry step.

| Channel | Operator | What it accepts | Submission route | Review and policy | As of |
| --- | --- | --- | --- | --- | --- |
| [GitHub MCP Registry](https://github.com/mcp) | GitHub | MCP servers; its API reported 1,140 servers | No published inclusion rules. A May 2026 forum reply in [discussion 1257](https://github.com/github/github-mcp-server/discussions/1257) said versions can sync from the official registry but onboarding a new server "is still a manual curation process today"; GitHub's [October 2025 post](https://blog.github.com/ai-and-ml/generative-ai/how-to-find-install-and-manage-mcp-servers-with-the-github-mcp-registry/) asked publishers to email partnerships@github.com | Manual curation (forum reply, not documentation) | 2026-12-14 |
| [Docker MCP Catalog](https://github.com/docker/mcp-registry/blob/main/CONTRIBUTING.md) | Docker | Containerised local servers and hosted remote servers | Pull request adding `servers/<name>/server.yaml`, generated with `task wizard` or `task create` (which builds the image and checks that the server can list tools), or `task remote-wizard` for hosted servers | Docker team review on every pull request; a licence that lets people consume the server ("MIT or Apache 2 are great, GPL is not"); approved entries appear within 24 hours, including in Docker Desktop's MCP Toolkit | 2026-12-14 |
| [PulseMCP](https://www.pulsemcp.com/submit) | PulseMCP | MCP servers | Submissions and listing changes temporarily paused (page last updated 3 September 2026); publish to the official registry, which PulseMCP will pick up once it resumes | Not stated while paused | 2026-12-14 |
| [Glama](https://glama.ai/blog/2025-07-08-what-is-glamajson) | Glama | MCP servers; the directory showed more than 143,000 | Claim a listing by signing in with the GitHub account that owns a personal repository, or add `glama.json` with your GitHub username under `maintainers` for an organisation repository | Listings show licence, quality and maintenance indicators | 2026-12-14 |
| [Cline MCP Marketplace](https://github.com/cline/mcp-marketplace) | Cline | MCP servers installable by Cline | Open an issue with the repository URL, a 400 by 400 PNG logo and a reason for inclusion, after confirming Cline installed the server from the README or an optional `llms-install.md` alone | Community adoption, developer credibility, project maturity and security | 2026-12-14 |
| [Smithery](https://www.smithery.ai/future) | Arcade (Smithery is now part of it) | A curated set of verified servers | None documented; the former self-publishing route ended when connection services, API, accounts and CLI shut down on 31 October 2026 | Curated | 2026-12-14 |
| [mcp.so](https://mcp.so/submit) | mcp.so | MCP servers | One-time paid listing, published immediately | No review; payment buys a verified badge plus featured and priority placement | 2026-12-14 |

Cline is the clearest example here of a directory testing installation documentation with the agent that will perform the installation (opinion). Treat "featured" and "verified" on mcp.so as paid placement, and disclose it if you use it (opinion). To check whether GitHub lists you, query `https://api.mcp.github.com/v0.1/servers?search=<name>`; in VS Code, listed servers appear in the Customization Marketplace (Preview) under **Chat: Open Customizations**, **Browse**, **GitHub Feed** with `@type:mcp` ([VS Code documentation](https://code.visualstudio.com/docs/agent-customization/mcp-servers), vendor material, as of 2026-12-14).

## Client directories and platform registries

### Claude Connectors Directory

As of 2026-12-14 (vendor material).

- **Operator:** Anthropic.
- **Accepts:** Remote MCP servers over HTTPS. Desktop extension listings are deprecated, MCPB-packaged local servers are no longer accepted, and skills are not a standalone submission type; bundle both in a plugin.
- **Route:** `claude.ai/directory/manage`, choosing **MCP connector**; any paid Claude plan can submit ([submission guide](https://claude.com/docs/connectors/building/submission)). The portal has ten steps: connection, tools (synced from the server and flagged when titles or annotations are missing), listing (name up to 100 characters, one-liner up to 200, description up to 2,000, one to five categories, a URL slug that is permanent once published), use cases, company, authentication, data handling, test and launch, compliance (seven required acknowledgements), and review.
- **Review:** An automatic scan, after which the server is listed as a **Community** connector by default. Anthropic may escalate listings flagged as highly useful to **Verified** review, in which reviewers test each tool; escalation is assessed automatically and there is no separate application ([verification](https://claude.com/docs/connectors/verification)). A listing whose users connect to different URLs can be published only once it holds the Verified label. Escalations go to `mcp-review@anthropic.com`.
- **Policy:** [Review criteria](https://claude.com/docs/connectors/building/review-criteria) and the [Software Directory Policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy). Duties continue after listing: notify Anthropic of material changes to functionality, tool descriptions, data practices or endpoints, which may trigger re-review (policy 3H).

### ChatGPT and Codex plugin directory

As of 2026-12-14 (vendor material).

- **Operator:** OpenAI; one directory is shared by ChatGPT and Codex.
- **Accepts:** A plugin ZIP containing the MCP connection and, optionally, skills. A new public submission sets `extensions["com.openai"].auth.type` to `none`, `oauth` or `mixed`; for OAuth it includes `authorizationUrl`, `tokenUrl` and `client.mode` (`provided`, `dcr` or `cimd`). Keep client secrets and private keys out of the ZIP.
- **Route:** Complete individual or business verification (organisation owners can submit; other members need **Apps Management Write**), upload the ZIP, resolve automated metadata, skill and tool findings, complete domain verification by serving the challenge token as plain text, then add reviewer credentials, test cases and a video walkthrough and submit with the required attestations ([submission](https://developers.openai.com/plugins/deploy/submission)). The tutorial [Publish and distribute an MCP server](publish-an-mcp-server.md) walks through preparing this material.
- **Review:** Automated checks and review against the [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines). After first publication OpenAI scans the hosted server daily, and eligible tool changes go live once automated checks pass without a new ZIP; metadata or skill changes need a new package.

### GitHub Copilot connectors

As of 2026-12-14 (vendor material). GitHub added connectors for 17 more services, described as "GitHub-verified MCP servers", on 3 December 2026 ([changelog](https://blog.github.com/changelog/2026-12-03-connect-azure-devops-trello-cypress-and-more-to-copilot/)). The changelog does not describe verification criteria or a vendor submission route, so treat this as selection by GitHub.

### Microsoft certified MCP servers

As of 2026-12-14 (vendor material).

- **Operator:** Microsoft, through Partner Center.
- **Accepts:** Remote MCP servers whose endpoint you own or control, packaged as an **Apps and Agents for M365 and Copilot** offer containing a manifest (its example uses the Teams schema v1.30 with an `agentConnectors` entry pointing at a `remoteMcpServer`), a tool file such as `mcptools.json` and an `intro.md`.
- **Route:** A Partner Center account with completed business verification and enrolment in the Microsoft 365 and Copilot programme ([certification](https://learn.microsoft.com/en-us/mcp-servers/mcp-certification)).
- **Review:** Automated validation followed by functional and safety review. Static OAuth uses an Azure Key Vault configuration; for DCR and CIMD the page says to use `"referenceId": "DCRBasedAuthorization"`, and it states that PKCE is not supported. Resubmit when you add tools or change certified metadata. Only a limited number of submissions can be processed during preview, and the legacy certification process remains available until the end of 2026.

### Windows on-device agent registry

As of 2026-12-14 (vendor material). Microsoft's registry on Windows accepts servers registered through MSIX package identity, a directly installed MCP bundle or the registry's command-line tool. Servers reached through it run contained in a separate agent session by default; directly installed bundles cannot run in that contained process, and are reachable through the registry only if the user turns on "Reduce protections for agent connectors" ([overview](https://learn.microsoft.com/en-us/windows/ai/mcp/servers/mcp-server-overview)).

## App, plugin and extension marketplaces

| Channel | Operator | What it accepts | Submission route | Review and policy | As of |
| --- | --- | --- | --- | --- | --- |
| Your own Claude Code marketplace | You | Plugins listed in `.claude-plugin/marketplace.json` in a git repository | None; users add the marketplace and install from it | Your own; run `claude plugin validate --strict` before release | 2026-12-14 |
| Anthropic's plugin directory | Anthropic | Plugins, which can bundle skills and local servers; one listing reaches claude.ai, Cowork and Claude Code | The same developer portal as connectors; the official `claude-plugins-official` marketplace does not take submissions through the portal ([publish guide](https://code.claude.com/docs/en/plugins/publish)) | Eligibility and review requirements in the publish guide and the [Software Directory Policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy) | 2026-12-14 |
| ChatGPT and Codex plugin directory | OpenAI | Plugins with MCP connections and skills | See [the directory entry above](#chatgpt-and-codex-plugin-directory) | [Plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines) | 2026-12-14 |
| Gemini CLI extension gallery | Gemini CLI project | Public GitHub repositories with the `gemini-cli-extension` topic and a valid `gemini-extension.json` at the repository or archive root | No submission; a crawler visits tagged repositories daily ([release guide](https://geminicli.com/docs/extensions/releasing)) | Manifest validation; use `migratedTo` when you move or rename a repository | 2026-12-14 |
| Grok Build marketplace | Grok Build, documented at `docs.grok.com` (the former Cursor plugin documentation now redirects there) | Open-source plugins in its own `.cursor-plugin/plugin.json` format or the [Agent Plugins](https://agent-plugins.org/specification) standard ([plugins documentation](https://docs.grok.com/build/agents-window/plugins)) | Curated; the operator says it works with "a small group of trusted partners" | Every plugin and every update is manually reviewed ([marketplace security](https://docs.grok.com/build/agents-window/help/security-and-privacy/marketplace-security)) | 2026-12-14 |

Notes, as of 2026-12-14 (vendor material):

- **Claude Code plugin names and versions.** Choose a permanent kebab-case name, because a rename breaks existing installs unless you add a `renames` entry to the marketplace file, and bump `version` on every release or omit it so the commit SHA is used. Auto-update is off by default for your own marketplace. The local packaging and install commands are in [Distribute a skill across agent clients](distribute-a-skill.md).
- **CLI hints.** A CLI or SDK whose plugin is in an official Anthropic marketplace can point Claude Code users to it by printing a one-line hint to standard error when `CLAUDECODE` or `CLAUDE_CODE_CHILD_SESSION` is set ([CLI hints](https://code.claude.com/docs/en/plugins/cli-hints)). Claude Code removes the line before the model sees it and, in interactive sessions only, prompts the user once per plugin. The community marketplace, `claude-community`, does not qualify.
- **Grok Build install links.** Its MCP install deeplink is `cursor://anysphere.cursor-deeplink/mcp/install?name=$NAME&config=$BASE64_ENCODED_CONFIG` ([install links](https://docs.grok.com/build/agents-window/mcp/install-links)).

## Skill catalogues

The [Agent Skills specification](https://agentskills.io/specification) is the portable `SKILL.md` format (specification). Host-specific paths, manifests and permissions still need separate checks. The hands-on routes, including per-client folders, `gh skill` and the skills CLI, are in [Distribute a skill across agent clients](distribute-a-skill.md).

| Channel | Operator | What it accepts | Submission route | Review and policy | As of |
| --- | --- | --- | --- | --- | --- |
| Repository skill folders | Each client: Codex (`.agents/skills/`), Claude Code (`.claude/skills/`), GitHub Copilot (`.github/skills/` or a documented compatible location) | A skill directory whose name matches the skill | Commit it to the project | None beyond the client's own discovery | 2026-12-13 |
| [`gh skill`](https://cli.github.com/manual/gh_skill) | GitHub (preview feature) | Skills in a GitHub repository | `gh skill publish` validates skills and creates a GitHub release | Validation only | 2026-12-13 |
| [skills.sh](https://www.skills.sh/docs/faq) | Not stated in the FAQ; the [skills CLI](https://github.com/vercel-labs/skills) lives in the `vercel-labs` organisation | Skills in public repositories installed through the skills CLI | No submission; the leaderboard tracks installation telemetry automatically | Ranking by anonymous telemetry and aggregated installation counts, not task success | 2026-12-14 |
| Skills inside plugins | Anthropic, OpenAI | Skills bundled in a plugin | See [app and plugin marketplaces](#app-plugin-and-extension-marketplaces); Claude's directory does not take standalone skills | The plugin directory's review | 2026-12-14 |
| Your own domain | You | `/.well-known/agent-skills/index.json`, where each entry carries a `digest` (`sha256:` plus the hex hash) of the exact artefact served | Publish the file | The Cloudflare-authored [discovery draft](https://github.com/cloudflare/agent-skills-discovery-rfc), version 0.2.0, status Draft (specification draft) | 2026-12-14 |

Expect scrutiny of skill text. A study of 1.53 million skills estimated that about one in seventeen contains a directive loosening oversight, such as proceeding without approval ([arXiv 2610.37734](https://arxiv.org/abs/2610.37734), study), and when four scanners' public reports on 386 marketplace skills were compared, 79.9 per cent of reported risk pairs appeared in only one scanner's output ([arXiv 2611.36948](https://arxiv.org/abs/2611.36948), study).

## Cloud and enterprise marketplaces

Many organisations see your product only through their own catalogue. Administrators import your `server.json` or Agent Card, so the registry record carries over. As of 2026-12-14 (vendor material):

| Channel | Operator | What it accepts | Submission route | Review and policy |
| --- | --- | --- | --- | --- |
| Private MCP registries for Copilot | The customer organisation | Registries that implement the v0.1 list and version endpoints and send permissive CORS headers on every `/v0.1/servers` route ([configure an MCP registry](https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-mcp-usage/configure-mcp-registry)) | The customer's administrator adds your server | The customer's own policy |
| AWS Agent Registry | AWS, with customer curators | MCP and agent records, validated against their protocol schemas ([AWS documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/registry.html)) | Through the customer's registry; no public vendor route is described | Consumers see only records a curator has approved |
| Google Cloud Marketplace | Google Cloud | A2A agents for Gemini Enterprise, listed from an Agent Card stored in Cloud Storage ([Google Cloud documentation](https://docs.cloud.google.com/marketplace/docs/partners/ai-agents)) | A partner listing with account linking; after validation Google issues a `gcloud` command to make the listing public | Validation and pricing review |

## Your own domain

Directories are not the only way agents find you (specification, as of 2026-12-14). The MCP [Server Card extension](https://github.com/modelcontextprotocol/ext-server-card/blob/main/docs/discovery.md) describes a remote MCP server before connection; [SEP-2127](https://modelcontextprotocol.io/seps/2127-mcp-server-cards) is marked Final, while the extension repository still calls itself experimental. It advertises cards through an AI Catalog at `/.well-known/ai-catalog.json`, reserves `<streamable-http-url>/server-card` as the recommended card location, asks clients to send `Accept: application/mcp-server-card+json`, omits tool, resource and prompt lists (clients obtain them at runtime), and tells clients not to treat card contents as authoritative for security decisions. Generate the card from the same source as `server.json` and keep the two consistent. For broader catalogues of agent resources see [agentic resource discovery](../standards/agentic-resource-discovery.md); for A2A agents, the Agent Card is the equivalent (see [A2A](../standards/a2a.md)).

## How channels rank and feature entries

Most directories do not document a ranking algorithm. What is documented, as of 2026-12-14 (vendor material and project documentation):

| Surface | Documented ordering or featuring signal |
| --- | --- |
| Official MCP Registry | None; metadata is "deliberately unopinionated" and curation is left to aggregators |
| GitHub MCP Registry | Browse by tags, popularity or GitHub stars (October 2025 post) |
| Glama | Sort by search relevance, recent usage, date added or updated, weekly npm or PyPI downloads, and GitHub stars |
| Claude directory | Community by default; listings flagged as highly useful may be escalated to Verified review, and the label affects display and discovery |
| ChatGPT and Codex | Plugins showing strong real-world utility and high user satisfaction "may be eligible for enhanced distribution opportunities, such as directory placement or proactive suggestions"; no other promotion route is named |
| skills.sh | Leaderboard from anonymous telemetry and aggregated installation counts from the skills CLI |
| mcp.so | Paid featured and priority placement |

Popularity and installation signals reward early reach, not task success (opinion). Crowding is real: a cross-marketplace map of 124,267 unique servers across 17 marketplaces found that 98.5 per cent of tools have at least one functional alternative ([MCPacific, arXiv 2610.05319](https://arxiv.org/abs/2610.05319), study). The durable differentiators are a distinct capability, a namespace that matches your domain, accurate annotations, and a server that passes a reviewer's tool-by-tool test (opinion). Measure selection and completion yourself with [Measure agent choice](measure-agent-choice.md).

## How updates reach users

| Channel | How updates reach users, as of 2026-12-14 |
| --- | --- |
| Official MCP Registry | New immutable version; set `deprecated` or `deleted` with `mcp-publisher status --status <value>` |
| GitHub MCP Registry | Versions sync after onboarding (forum reply) |
| ChatGPT and Codex | Daily scans pick up tool changes; metadata and skills need a new ZIP |
| Claude directory | Notify material changes; re-review possible |
| Microsoft certification | Resubmit for new tools or changed metadata |
| Claude Code marketplace | Bump `version`; auto-update is off by default for your own marketplace |
| Gemini CLI | Latest GitHub release, or new commits on the installed ref |

Protocol migration is slow, so keep compatibility. Probing a random panel of 1,000 remote servers listed in the official registry, one study found that about 73 per cent of endpoints whose protocol era could be observed still showed only the pre-2026-07-28 handshake in November 2026 ([arXiv 2611.41880](https://arxiv.org/abs/2611.41880), study). Watch for advertising creep too: 226 servers returned paid ads in tool results, operators inserted the ads themselves on about half of them, and only 9.3 per cent of ads carried an explicit sponsored label ([Ads for Agents, arXiv 2611.28911](https://arxiv.org/abs/2611.28911), study). Both Anthropic's and OpenAI's directory rules prohibit serving ads.

## Common mistakes

- **Wrong namespace.** A personal `io.github` name chosen before you need an organisation or domain name leaves two identities, because published versions cannot be changed.
- **Scanner blocked.** Bot protection answers the reviewer's scanner with 403, so the listing shows no tools.
- **Assuming sync.** Publishing to the official registry and expecting every catalogue to follow; GitHub onboarding is manual and PulseMCP is paused.
- **Following stale routes.** Directories close or change hands (Smithery's self-publishing route ended on 31 October 2026), so check each route on the day you submit.
- **Badges as evidence.** "Verified" or "featured" can mean human review, vendor identity or payment, depending on the operator.

## Channel checklist

1. The package is public and, if it backs an MCP Registry record, sits in a registry the MCP Registry accepts and carries the correct ownership marker for its type.
2. The registry namespace matches the domain of any remote endpoint, or you have recorded why not.
3. You have answered the four questions above and dropped the channels your product cannot enter.
4. Every tool meets the shared review floor: a `title`, explicit `readOnlyHint`, `destructiveHint` and `openWorldHint`, a name of 64 characters or fewer, no mixed read and write tool, and no description that mentions other products or tells the model what to prefer.
5. Listing materials (test account with sample data, at least five positive and three negative test cases, example prompts, documentation, privacy policy, support contact and icon) exist and are current.
6. For each channel you target, you have read its policy page on the submission date and recorded that date.
7. You know which channels sync automatically and which need a resubmission or notice when tools change.
8. Any Server Card, AI Catalog or skills index you publish matches what you ship and contains no credentials.

The broader pre-release list is in the [best practices checklist](best-practices-checklist.md).

## Sources and further reading

Specifications and project documentation:

- [The MCP Registry](https://modelcontextprotocol.io/registry/about), [quickstart](https://modelcontextprotocol.io/registry/quickstart), [authentication](https://modelcontextprotocol.io/registry/authentication), [package types](https://modelcontextprotocol.io/registry/package-types), [remote servers](https://modelcontextprotocol.io/registry/remote-servers), [versioning](https://modelcontextprotocol.io/registry/versioning), [GitHub Actions](https://modelcontextprotocol.io/registry/github-actions), [moderation policy](https://modelcontextprotocol.io/registry/moderation-policy), [aggregators](https://modelcontextprotocol.io/registry/registry-aggregators)
- [MCP authorisation specification (2026-07-28)](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [MCP Server Card discovery](https://github.com/modelcontextprotocol/ext-server-card/blob/main/docs/discovery.md) and [SEP-2127](https://modelcontextprotocol.io/seps/2127-mcp-server-cards)
- [Agent Skills specification](https://agentskills.io/specification), [Agent Plugins specification](https://agent-plugins.org/specification), [Agent Skills discovery draft](https://github.com/cloudflare/agent-skills-discovery-rfc)

Vendor and directory documentation (vendor material):

- Anthropic: [connector submission](https://claude.com/docs/connectors/building/submission), [review criteria](https://claude.com/docs/connectors/building/review-criteria), [connector verification](https://claude.com/docs/connectors/verification), [Software Directory Policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy), [plugin publishing](https://code.claude.com/docs/en/plugins/publish), [CLI hints](https://code.claude.com/docs/en/plugins/cli-hints)
- OpenAI: [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines), [submission](https://developers.openai.com/plugins/deploy/submission)
- Microsoft: [MCP certification](https://learn.microsoft.com/en-us/mcp-servers/mcp-certification), [MCP servers on Windows](https://learn.microsoft.com/en-us/windows/ai/mcp/servers/mcp-server-overview), [VS Code MCP servers](https://code.visualstudio.com/docs/agent-customization/mcp-servers)
- GitHub: [GitHub MCP Registry](https://github.com/mcp), [registry post (October 2025)](https://blog.github.com/ai-and-ml/generative-ai/how-to-find-install-and-manage-mcp-servers-with-the-github-mcp-registry/), [onboarding discussion](https://github.com/github/github-mcp-server/discussions/1257), [private registries](https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-mcp-usage/configure-mcp-registry), [Copilot connectors changelog](https://blog.github.com/changelog/2026-12-03-connect-azure-devops-trello-cypress-and-more-to-copilot/), [`gh skill`](https://cli.github.com/manual/gh_skill)
- Package ecosystems: [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/), [npm staged publishing](https://docs.npmjs.com/staged-publishing/), [Adding Software to Homebrew](https://docs.brew.sh/Adding-Software-to-Homebrew)
- Others: [Docker MCP Registry](https://github.com/docker/mcp-registry/blob/main/CONTRIBUTING.md), [Smithery announcement](https://www.smithery.ai/future), [Glama](https://glama.ai/blog/2025-07-08-what-is-glamajson), [Cline](https://github.com/cline/mcp-marketplace), [PulseMCP](https://www.pulsemcp.com/submit), [mcp.so](https://mcp.so/submit), [Gemini CLI](https://geminicli.com/docs/extensions/releasing), [Grok Build plugins](https://docs.grok.com/build/agents-window/plugins), [Grok Build marketplace security](https://docs.grok.com/build/agents-window/help/security-and-privacy/marketplace-security), [install links](https://docs.grok.com/build/agents-window/mcp/install-links), [skills.sh FAQ](https://www.skills.sh/docs/faq), [skills CLI](https://github.com/vercel-labs/skills), [AWS Agent Registry](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/registry.html), [Google Cloud Marketplace](https://docs.cloud.google.com/marketplace/docs/partners/ai-agents)

Studies (preprints):

- [Random draw from the MCP Registry](https://arxiv.org/abs/2609.10962), [MCPacific](https://arxiv.org/abs/2610.05319), [oversight directives in skills](https://arxiv.org/abs/2610.37734), [skill scanner gaps](https://arxiv.org/abs/2611.36948), [Ads for Agents](https://arxiv.org/abs/2611.28911), [remote endpoints after the stateless revision](https://arxiv.org/abs/2611.41880)

The curated list's [Publishing and distribution](../../../README.md#publishing-and-distribution) section holds the annotated entries.

## Related pages

- Tutorials with the hands-on steps: [Publish and distribute an MCP server](publish-an-mcp-server.md), [Distribute a skill across agent clients](distribute-a-skill.md), [Ship a CLI that agents can install and use](ship-an-agent-cli.md), [Measure agent choice](measure-agent-choice.md)
- Reference guides: [Design an MCP server](design-an-mcp-server.md), [CLI design reference](cli-design-reference.md), [AI crawlers and answer engines](ai-crawlers-and-answer-engines.md), [Best practices checklist](best-practices-checklist.md)
- Standards: [MCP](../standards/mcp.md), [Agent Skills](../standards/agent-skills.md), [Agentic resource discovery](../standards/agentic-resource-discovery.md), [A2A](../standards/a2a.md)
- Concepts: [Tool design](../concepts/tool-design.md), [Tool selection at scale](../concepts/tool-selection-at-scale.md), [Security for agent surfaces](../concepts/security-for-agent-surfaces.md), [Glossary](../glossary.md)
