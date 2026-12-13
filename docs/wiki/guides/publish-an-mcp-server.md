# Publish and distribute an MCP server

Use this guide to take an existing MCP server through registry publication, client testing and directory submission.

Last reviewed: 2026-12-13

The commands below are an illustrative workflow. Replace the account, service URL and version with your own values. They have been checked against the linked documentation. This repository has not published a server or submitted a directory listing to exercise them.

## Choose the distribution surface

As of 2026-12-13, the official MCP Registry remains in preview. It holds public server metadata, points to packages or remote endpoints, and supplies downstream registries and marketplaces. Package registries hold executable artefacts. A client directory adds its own review and installation experience. Maintain the metadata appropriate to each surface you use. The registry documentation does not establish a path to a particular directory rank. (Specification and maintainer documentation.) [MCP Registry overview](https://modelcontextprotocol.io/registry/about).

| Reader need | Publish or configure |
| --- | --- |
| Run the server locally | A public package or supported bundle, plus installation instructions |
| Connect without a local runtime | A reachable hosted endpoint and authentication setup |
| Advertise installation metadata | A versioned MCP Registry record |
| Test with a particular assistant | Its custom connector or development installation |
| Reach users in a client directory | That directory's separate submission |

## Prepare a remote server

Start with a small, useful workflow and a running server. The example here exposes public documentation search at a URL such as `https://docs.example.com/mcp`. The service implementation, deployment and domain belong to the publisher.

The registry's remote-server guide recommends Streamable HTTP. It permits a remote-only record without a package. Check the endpoint from outside your own network. Namespace verification establishes control of the registry name, and does not establish ownership of the endpoint URL. If the URL is on your own domain, domain-based namespace authentication makes the relationship clearer to a reader. (Maintainer documentation.) [Publishing remote servers](https://modelcontextprotocol.io/registry/remote-servers).

Test the protocol and a real tool call before publishing. The Inspector supports browser and command-line clients. For example, use its browser interface to connect to your running endpoint, inspect schemas, then exercise successful and failing calls. Record the Inspector and server versions used. (Maintainer documentation.) [MCP Inspector](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector).

```sh
npx @modelcontextprotocol/inspector --server-url https://docs.example.com/mcp --transport http
```

For repeatable checks, pin a reviewed Inspector package version in your own test environment. Separately test the server in the intended assistant. Claude documents custom-connector testing against its actual runtime, with feature differences for file transfer and some MCP App behaviour. Confirm both the request received by the server and the result shown to the user. (Vendor material.) [Test your connector](https://claude.com/docs/connectors/building/testing).

## Create the registry record

Install the publisher from the official instructions. Homebrew is one documented option. Generate the metadata in the server project, then replace detected values and placeholders. The quickstart limits the description to 100 characters. (Maintainer documentation.) [Registry publishing quickstart](https://modelcontextprotocol.io/registry/quickstart).

```sh
brew install mcp-publisher
mcp-publisher --help
mcp-publisher init
```

For this remote-only example, replace the generated package configuration with the following JSON. `my-account` means the GitHub account you will authenticate as. `example.com` is a placeholder, so this record is not ready to publish unchanged.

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

For a packaged local server, publish the executable artefact first and use a `packages` entry instead. The npm verification marker is `mcpName` in the published `package.json`, matching the registry name. PyPI and NuGet use an `mcp-name` marker in the published README. Cargo requires that marker to remain visible after README rendering. Check the rules for your package type. (Maintainer documentation.) [Supported package types](https://modelcontextprotocol.io/registry/package-types).

## Authenticate, publish and verify

A personal GitHub namespace is a straightforward first publication path. The current authentication guide warns that interactive GitHub login does not grant organisation namespaces. Organisation publication needs the documented OIDC or token route. DNS and HTTP verification support domain namespaces. Read the current guide before choosing the identity that will own your listing. (Maintainer documentation.) [Publishing authentication](https://modelcontextprotocol.io/registry/authentication).

The following commands validate the file, authenticate the publisher and publish publicly. Run the final command when the metadata and endpoint are ready. The CLI also documents lifecycle status changes for retiring releases. (Maintainer documentation.) [Publisher command reference](https://github.com/modelcontextprotocol/registry/blob/65e2b110e69586b738fb4836a4efc801faea1193/docs/reference/cli/commands.md#commands).

```sh
mcp-publisher validate server.json
mcp-publisher login github
mcp-publisher publish server.json
curl --fail --get 'https://registry.modelcontextprotocol.io/v0.1/servers' \
  --data-urlencode 'search=io.github.my-account/docs-search'
```

Check the returned name, version and endpoint. Registry search verifies the metadata result. Use a separate client call to verify that the server works.

Published version metadata is immutable. Use a new unique version for corrections and keep package and server versions understandable to users. Semantic versions are recommended, while non-semantic versions have different ordering behaviour. (Maintainer documentation.) [Versioning published servers](https://modelcontextprotocol.io/registry/versioning).

## Submit to a client directory

Directory requirements below were checked on 2026-12-13. They can change independently of MCP and registry releases.

**Claude.** Submit a remote connector through `claude.ai/directory/manage`. The current guide permits submission from paid Claude plans. Prepare setup documentation, privacy information, support details and an icon. Standalone local MCPB directory submissions are deprecated in favour of packaging local servers within plugins. (Vendor material.) [Submit a connector](https://claude.com/docs/connectors/building/submission).

Read the review checklist before designing a generic API wrapper. It requires separate read and write tools, accurate descriptions and applicable annotations. It also rejects descriptions that try to redirect the assistant's behaviour or promote unrelated services. Test each tool in Inspector and Claude. (Vendor material.) [Connector review criteria](https://claude.com/docs/connectors/building/review-criteria).

**ChatGPT and Codex.** The current OpenAI documentation describes a plugin ZIP containing the MCP connection. Upload it under a verified publishing identity, complete endpoint-domain verification and resolve connection and scan findings. Its current public remote submission flow supports anonymous and OAuth access, with explicit configuration for the chosen mode. Fixed API keys and bearer tokens are unsupported in that flow. (Vendor material.) [Upload and submit your plugin](https://developers.openai.com/plugins/deploy/submission).

Prepare the current review materials, including exactly five positive and three negative cases, a demonstration recording and reviewer access when OAuth is used. Every tool needs explicit `readOnlyHint`, `openWorldHint` and `destructiveHint` values and justifications. Upload validation and final submission have different checks, so inspect the final result. (Vendor material.) [Plugin submission errors and requirements](https://developers.openai.com/plugins/deploy/submission-errors).

## Measure whether distribution helps

Keep a small evaluation set tied to your product. Record discovery, successful installation, completed authentication, correct tool selection, verified task completion and recovery from a failed call. Compare runs using the same client, model, tool definitions and tasks. These are suggested product checks, not measured ranking factors.

Common mistakes include publishing placeholders, treating registry acceptance as a completed installation test, changing a hosted tool before client compatibility is checked, and using promotional descriptions that obscure the operation. Keep release notes and support instructions next to the installation path.

Continue with [MCP](../standards/mcp.md), [tool design](../concepts/tool-design.md), [agent identity and authorisation](../concepts/agent-identity-and-authorization.md) and [evaluating agent experience](../concepts/evaluating-agent-experience.md). For tool design, security, testing and versioning before you publish, see [Design, build and secure an MCP server](design-an-mcp-server.md).
