# Publish and distribute an MCP server

**In one line:** test a remote MCP server from outside your network, publish a versioned `server.json` under a namespace you can prove you control, confirm the record through the registry API, then make each client directory submission separately.

Last reviewed: 2026-12-14

Use this guide to take an existing MCP server through registry publication, client testing and directory submission. Prerequisites: a running remote server at a public HTTPS URL, Node.js for the Inspector, a GitHub account for registry login and, for the directory steps, the account each directory requires.

The commands below are an illustrative workflow. Replace the account, service URL and version with your own values. They have been checked against the linked documentation. This repository has not published a server or submitted a directory listing to exercise them.

## Choose the distribution surface

As of 2026-12-14, the official MCP Registry remains in preview, and its documentation warns that breaking changes or data resets may occur before general availability. It holds public server metadata, points to packages or remote endpoints, and is intended to be consumed primarily by downstream aggregators such as marketplaces rather than directly by host applications. Package registries hold executable artefacts. A client directory adds its own review and installation experience. Maintain the metadata appropriate to each surface you use. The registry describes its metadata as deliberately unopinionated and leaves curation and ratings to aggregators. (Maintainer documentation.) [MCP Registry overview](https://modelcontextprotocol.io/registry/about).

| Reader need | Publish or configure |
| --- | --- |
| Run the server locally | A public package or supported bundle, plus installation instructions |
| Connect without a local runtime | A reachable hosted endpoint and authentication setup |
| Advertise installation metadata | A versioned MCP Registry record |
| Test with a particular assistant | Its custom connector or development installation |
| Reach users in a client directory | That directory's separate submission |

## Prepare a remote server

Start with a small, useful workflow and a running server. The example here exposes public documentation search at a URL such as `https://docs.example.com/mcp`. The service implementation, deployment and domain belong to the publisher.

The registry's remote-server guide says remote servers should use Streamable HTTP and describes SSE as deprecated. It requires the URL to be publicly accessible and permits a remote-only record without a package. Check the endpoint from outside your own network. Namespace verification establishes control of the registry name, and does not establish ownership of the endpoint URL. If the URL is on your own domain, the guide suggests DNS or HTTP authentication so the server name reflects that domain. (Maintainer documentation.) [Publishing remote servers](https://modelcontextprotocol.io/registry/remote-servers).

Test the protocol and a real tool call before publishing. As of 2026-12-14, the Inspector ships web, command-line and terminal clients in one package and requires Node.js 22.23.4 or later, 24.22.1 or later, or 26.12.1 or later. Use the web client to connect to your running endpoint, inspect schemas, then exercise successful and failing calls. The command-line client gives a scriptable check: the second command below should list every tool the server advertises. Record the Inspector and server versions used. (Maintainer documentation.) [MCP Inspector](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector).

```sh
npx @modelcontextprotocol/inspector --server-url https://docs.example.com/mcp --transport http
npx @modelcontextprotocol/inspector --cli https://docs.example.com/mcp --transport http --method tools/list
```

For repeatable checks, pin a reviewed Inspector package version in your own test environment. Separately test the server in the intended assistant. Claude documents custom-connector testing against the same runtime as directory connectors, with exceptions for MCP Apps and file transfers, which a custom connector does not perform. Confirm both the request received by the server and the result shown to the user. (Vendor material.) [Test your connector](https://claude.com/docs/connectors/building/testing).

## Create the registry record

Install the publisher from the official instructions, which offer a pre-built binary or Homebrew. Generate the metadata in the server project, then replace detected values and placeholders. As of 2026-12-14, the quickstart limits `description` to 100 characters, and longer descriptions fail validation. (Maintainer documentation.) [Registry publishing quickstart](https://modelcontextprotocol.io/registry/quickstart).

```sh
brew install mcp-publisher
mcp-publisher --help
mcp-publisher init
```

`mcp-publisher init` still generates a `packages` entry for a remote-only server, so for this example replace the generated file with the following JSON. `my-account` means the GitHub account you will authenticate as. `example.com` is a placeholder, so this record is not ready to publish unchanged.

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.my-account/docs-search",
  "title": "Documentation Search",
  "description": "Search the public documentation for a software product.",
  "version": "1.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://docs.example.com/mcp"
    }
  ]
}
```

The schema date identifies the registry metadata format. Record the server's supported MCP protocol revision separately in your compatibility notes.

For a packaged local server, publish the executable artefact first and use a `packages` entry instead. The npm verification marker is `mcpName` in the published `package.json`, matching the registry name. PyPI and NuGet use an `mcp-name: SERVER_NAME` marker in the published README, which may sit inside an HTML comment. crates.io strips HTML comments, so a Cargo README must show the marker as visible text. Docker and OCI images use an `io.modelcontextprotocol.server.name` annotation. Check the rules for your package type. (Maintainer documentation.) [Supported package types](https://modelcontextprotocol.io/registry/package-types).

## Authenticate, publish and verify

A personal GitHub namespace, `io.github.USERNAME/`, is a straightforward first publication path. As of 2026-12-14, the authentication guide requires you to be an Owner of a GitHub organisation to publish under its namespace, and warns that interactive `mcp-publisher login github` cannot currently grant organisation namespaces. Organisation publication needs GitHub Actions OIDC or a personal access token that can read organisation membership. DNS and HTTP verification support domain namespaces. Read the current guide before choosing the identity that will own your listing. (Maintainer documentation.) [Publishing authentication](https://modelcontextprotocol.io/registry/authentication).

The following commands validate the file, authenticate the publisher and publish publicly. Run the final command when the metadata and endpoint are ready. The CLI also documents lifecycle status changes for retiring releases. (Maintainer documentation.) [Publisher command reference](https://github.com/modelcontextprotocol/registry/blob/65e2b110e69586b738fb4836a4efc801faea1193/docs/reference/cli/commands.md#commands).

```sh
mcp-publisher validate server.json
mcp-publisher login github
mcp-publisher publish server.json
curl --fail --get 'https://registry.modelcontextprotocol.io/v0.1/servers' \
  --data-urlencode 'search=io.github.my-account/docs-search'
```

Check the returned name, version and endpoint. Registry search verifies the metadata result. Use a separate client call to verify that the server works.

Failure case: if publication fails with "You do not have permission to publish this server", the authentication method does not match the namespace in `name`, for example a GitHub login with a name that does not start with `io.github.` and your username. For a packaged server, "Registry validation failed for package" means the ownership marker is missing or does not match. (Maintainer documentation.) [Registry quickstart troubleshooting](https://modelcontextprotocol.io/registry/quickstart#troubleshooting).

Each publication needs a unique version string, and published version metadata cannot be changed. Use a new version for corrections and align the server version with the package or remote API version. Semantic versions are recommended; a version that does not parse as semantic is always marked as latest, whatever its order. (Maintainer documentation.) [Versioning published servers](https://modelcontextprotocol.io/registry/versioning).

## Submit to a client directory

Directory requirements below were checked on 2026-12-14. They can change independently of MCP and registry releases.

**Claude.** Submit a remote connector through the developer portal at `claude.ai/directory/manage`. The current guide permits submission from any paid Claude plan. Prepare a documentation URL, a privacy policy URL, a support contact and an icon. The directory no longer accepts local servers packaged as MCP Bundles; a local server has to be included in a plugin instead. (Vendor material.) [Submit a connector](https://claude.com/docs/connectors/building/submission).

Read the review checklist before designing a generic API wrapper. It rejects a single tool that accepts both safe and unsafe HTTP methods, and requires accurate descriptions and, for every tool, a `title` with the applicable `readOnlyHint` or `destructiveHint`. It also rejects descriptions that try to redirect the assistant's behaviour or promote unrelated services. Test each tool in Inspector and Claude. (Vendor material.) [Connector review criteria](https://claude.com/docs/connectors/building/review-criteria).

**ChatGPT and Codex.** The current OpenAI documentation describes a plugin ZIP containing the MCP connection. Upload it under a verified publishing identity, complete endpoint-domain verification and resolve connection and scan findings. Its current public remote submission flow supports no authentication, OAuth, or both, set explicitly with `auth.type`. API keys, fixed bearer tokens and nonempty server headers are unsupported in that flow. (Vendor material.) [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission).

Prepare the current review materials, including exactly five positive and three negative cases, a demonstration recording and reviewer access when OAuth is used. Every tool needs explicit `readOnlyHint`, `openWorldHint` and `destructiveHint` values and justifications. Upload validation and final submission have different checks, so inspect the final result. (Vendor material.) [Plugin submission errors and requirements](https://developers.openai.com/plugins/deploy/submission-errors).

## Measure whether distribution helps

Keep a small evaluation set tied to your product. Record discovery, successful installation, completed authentication, correct tool selection, verified task completion and recovery from a failed call. Compare runs using the same client, model, tool definitions and tasks. These are suggested product checks, not measured ranking factors.

Common mistakes include publishing placeholders, treating registry acceptance as a completed installation test, changing a hosted tool before client compatibility is checked, and using promotional descriptions that obscure the operation. Keep release notes and support instructions next to the installation path.

## Related pages

- [MCP](../standards/mcp.md)
- [Tool design](../concepts/tool-design.md)
- [Agent identity and authorisation](../concepts/agent-identity-and-authorization.md)
- [Evaluating agent experience](../concepts/evaluating-agent-experience.md)
- [Design, build and secure an MCP server](design-an-mcp-server.md): tool design, security, testing and versioning before you publish
