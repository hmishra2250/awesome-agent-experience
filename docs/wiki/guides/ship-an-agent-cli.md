# Ship a CLI that agents can install and use

**In one line:** build a small CLI that returns JSON on standard output, structured errors on standard error and an honest exit status, test the packed tarball as an agent would install it, then choose a reviewed release channel.

Last reviewed: 2026-12-14

An agent should be able to install a documented version, discover a command, retrieve a bounded result and recognise failure from the process status. This worked example builds a small local catalogue CLI, tests its packaged executable, then describes public distribution. Prerequisites: Node.js 22 or newer, npm and a POSIX shell. Nothing in the first three sections publishes anything.

The command names, records and output schema below are an original teaching example. They are a starting point for your own product contract. The existing [CLI and API concept page](../concepts/cli-and-api-design-for-agents.md) covers the research and trade-offs.

## Define the command contract

Start with a real task, such as finding an entry and reading its details. Write the successful invocation and the failure response before adding flags. Following the [Command Line Interface Guidelines](https://clig.dev/) (practitioner guidance), send primary output to standard output, send log messages and errors to standard error, display help for `-h` and `--help`, and return zero on success and non-zero on failure. The same guidelines say to prompt only when standard input is an interactive terminal and always to accept the same input through flags or arguments.

For this example, `list` returns ten entries by default, accepts limits from 1 to 100 and supplies a cursor when more results exist. `get` requires an exact identifier. Success returns one JSON object with `schemaVersion: 1`. Failure writes a JSON error to standard error and leaves standard output empty. Exit 2 means invalid input, 3 means a missing entry and 1 means an unexpected failure. These codes are this example's documented choices.

## Build a local executable

Use Node.js 22 or newer and npm. In an empty working directory, create `package.json` with the following contents. Replace the package name with an available name or a scope you control before publishing it publicly.

```json
{
  "name": "ax-catalogue-example",
  "version": "0.1.0",
  "description": "A small catalogue CLI for learning agent interface design",
  "type": "module",
  "bin": { "ax-catalogue": "bin/catalogue.mjs" },
  "files": ["bin", "data"],
  "engines": { "node": ">=22" },
  "license": "MIT"
}
```

The [`bin` mapping](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/) (vendor material) tells npm which executable to install. Add your actual licence file and a README before release. Make directories named `bin` and `data`, then put this small fixture in `data/catalogue.json`.

```json
[
  { "id": "cli", "title": "Command-line interfaces" },
  { "id": "mcp", "title": "Model Context Protocol" },
  { "id": "search", "title": "Search visibility" }
]
```

Save the executable below as `bin/catalogue.mjs`. Its first line is required for npm's Node executable mapping.

```js
#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const help = `ax-catalogue 0.1.0
Usage
  ax-catalogue list [--limit N] [--cursor N]
  ax-catalogue get ID
  ax-catalogue --help (or -h)
  ax-catalogue --version
Results are JSON on stdout. Errors are JSON on stderr.
Exit codes are 0 success, 2 usage, 3 missing entry, 1 unexpected failure.
Cursors are non-negative offsets into this version's fixed catalogue.
`;

function fail(code, type, detail) {
  const error = Object.assign(new Error(detail), { exitCode: code, type });
  throw error;
}

function integer(value, name, minimum, maximum) {
  if (!/^\d+$/.test(value)) fail(2, 'invalid_argument', `${name} must be an integer`);
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < minimum || number > maximum) {
    fail(2, 'invalid_argument', `${name} must be between ${minimum} and ${maximum}`);
  }
  return number;
}

try {
  let args;
  try {
    args = parseArgs({
      allowPositionals: true,
      options: {
        help: { type: 'boolean', short: 'h' },
        version: { type: 'boolean' },
        limit: { type: 'string' },
        cursor: { type: 'string' }
      }
    });
  } catch {
    fail(2, 'invalid_argument', 'Check flags with ax-catalogue --help');
  }
  const { values, positionals } = args;
  if (values.help) process.stdout.write(help);
  else if (values.version) process.stdout.write('0.1.0\n');
  else {
    const records = JSON.parse(await readFile(new URL('../data/catalogue.json', import.meta.url), 'utf8'));
    const [command, id] = positionals;
    let result;
    if (command === 'list' && positionals.length === 1) {
      const limit = integer(values.limit ?? '10', 'limit', 1, 100);
      const offset = integer(values.cursor ?? '0', 'cursor', 0, records.length);
      const end = Math.min(offset + limit, records.length);
      result = { items: records.slice(offset, end), nextCursor: end < records.length ? String(end) : null };
    } else if (command === 'get' && positionals.length === 2 && values.limit === undefined && values.cursor === undefined) {
      const item = records.find(record => record.id === id);
      if (!item) fail(3, 'not_found', `No entry for ${id}. Use ax-catalogue list to find an ID`);
      result = { item };
    } else fail(2, 'invalid_argument', 'Use ax-catalogue list or ax-catalogue get ID. See --help');
    process.stdout.write(`${JSON.stringify({ schemaVersion: 1, ...result })}\n`);
  }
} catch (error) {
  process.stderr.write(`${JSON.stringify({
    schemaVersion: 1,
    error: { type: error.type ?? 'internal_error', detail: error.type ? error.message : 'Catalogue unavailable' }
  })}\n`);
  process.exitCode = error.exitCode ?? 1;
}
```

Try the commands locally in a POSIX shell.

```sh
chmod +x bin/catalogue.mjs
node bin/catalogue.mjs --help
node bin/catalogue.mjs list --limit 1 < /dev/null
node bin/catalogue.mjs list --limit 1 --cursor 1 < /dev/null
node bin/catalogue.mjs get mcp < /dev/null
```

For a changing remote dataset, use a server cursor bound to a consistent ordering or snapshot. This fixture's numeric offsets apply only to its fixed, versioned file.

## Test the package an agent will install

[`npm pack`](https://docs.npmjs.com/cli/v11/commands/npm-pack/) (vendor material) lets you inspect and build the actual installation tarball. Run these commands from the example project directory. They create a local test installation without publishing anything. The npm page documents `--dry-run` and `--json` but not the structure of the JSON output; the `filename` field read below was observed with npm 11.17.0, so check it against your own npm version. The script stops at the first failed `test` or assertion, which is the failure case to look for: a non-zero exit, output on standard output for a missing entry, or an error type other than `not_found`.

```sh
npm pack --dry-run --json
AX_TARBALL="$(npm pack --json | node -p 'JSON.parse(require("node:fs").readFileSync(0, "utf8"))[0].filename')"
AX_INSTALL_DIR="$(mktemp -d)"
npm install --prefix "$AX_INSTALL_DIR" --ignore-scripts \
  "$PWD/$AX_TARBALL"
AX_CATALOGUE_BIN="$AX_INSTALL_DIR/node_modules/.bin/ax-catalogue"
"$AX_CATALOGUE_BIN" list --limit 1 < /dev/null > "$AX_INSTALL_DIR/result.json"
node --input-type=module -e '
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const result = JSON.parse(readFileSync(process.argv[1], "utf8"));
assert.equal(result.schemaVersion, 1);
assert.equal(result.items.length, 1);
assert.equal(result.nextCursor, "1");
' "$AX_INSTALL_DIR/result.json"
if "$AX_CATALOGUE_BIN" get missing < /dev/null \
  > "$AX_INSTALL_DIR/stdout" 2> "$AX_INSTALL_DIR/stderr"; then
  AX_EXIT_CODE=0
else
  AX_EXIT_CODE=$?
fi
test "$AX_EXIT_CODE" -eq 3
test ! -s "$AX_INSTALL_DIR/stdout"
node --input-type=module -e '
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
assert.equal(JSON.parse(readFileSync(process.argv[1], "utf8")).error.type, "not_found");
' "$AX_INSTALL_DIR/stderr"
```

To use the installed example with the [catalogue skill](distribute-a-skill.md), run `export PATH="$AX_INSTALL_DIR/node_modules/.bin:$PATH"` in the same shell before launching the client. Confirm that `ax-catalogue --version` reports `0.1.0`.

Also test unknown flags, missing identifiers, zero and oversized limits, empty results, cursors at the end, and a missing data file. Put a process timeout around automated invocations so a new prompt cannot hang CI. Test installation on every operating system you claim to support, including Windows executable shims. These POSIX examples were designed for macOS and Linux shells.

## Add remote operations deliberately

The example needs no credentials because it reads local public data. For a service CLI, document which account, project and environment every command targets, how unattended credentials are supplied and revoked, and which operations require additional authority. A diagnostic command can report credential availability and scope while omitting secrets.

For writes, publish the retry contract, operation identifier and read-back command. A timeout may leave the outcome unknown. Use the service's supported idempotency contract and check state before retrying. A preview should identify the proposed change and target. If approval matters, enforce it in the service and bind it to the approved arguments. The [recovery guide](../concepts/recovery-and-handoffs.md) and [human control guide](../concepts/human-approval-and-control.md) explain these boundaries.

Two official interfaces provide useful concrete patterns (vendor material). [GitHub CLI formatting](https://cli.github.com/manual/gh_help_formatting) lets callers choose JSON fields and filter them with `--jq`. Its [environment documentation](https://cli.github.com/manual/gh_help_environment) documents `GH_PROMPT_DISABLED` for unattended use. [Vercel's API command](https://vercel.com/docs/cli/api) offers explicit endpoints, JSON file input with `--input` and pagination with `--paginate`, while a bare invocation opens an interactive endpoint picker. It asks for confirmation before every DELETE request and, when it cannot prompt, such as in CI, fails unless the caller passes an explicit skip flag. Document those distinctions in your own CLI examples.

## Publish and make installation discoverable

Before public release, choose your real package name, repository URL, licence and support policy. Review the tarball file list for accidental credentials or internal files. Publish an installation command with a version, supported runtimes, output contract and a task example beside the package README and product documentation. Keep those examples tested against the shipped archive.

As of 2026-12-14, [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) supports OIDC publication from GitHub Actions on GitHub-hosted runners, GitLab CI/CD on GitLab.com shared runners and CircleCI cloud; self-hosted runners are not supported (vendor material). It requires npm CLI 11.5.1 or later and Node 22.14.0 or later. Each trusted publisher names the exact repository or project and workflow. On GitHub Actions the job needs the `id-token: write` permission. Each publisher always allows `npm stage publish`, and direct `npm publish` is a separate permission you choose to grant or withhold.

As of 2026-12-14, [npm staged publishing](https://docs.npmjs.com/staged-publishing/) requires npm CLI 11.15.0 or later, Node 22.14.0 or later, publish access to the package and 2FA on the maintainer account (vendor material). A release job can run the following after your own tests pass.

```sh
npm stage publish
```

This submits the package to a staging area. A maintainer inspects it with `npm stage list`, `npm stage view` or `npm stage download`, then approves it with `npm stage approve`, which prompts for 2FA, before the version becomes publicly installable. Staging a package that does not yet exist publishes a public placeholder version, `0.0.0-stage`. The trusted publishing page suggests stage-only permissions so that every CI release goes through that review. Where direct publishing is permitted, [`npm publish --access public`](https://docs.npmjs.com/cli/v11/commands/npm-publish/) publishes immediately, and a published name and version combination can never be reused, even after `npm unpublish`. These are alternative release policies to choose explicitly.

For Homebrew distribution, follow [Adding Software to Homebrew](https://docs.brew.sh/Adding-Software-to-Homebrew) (maintainer guidance). It points to the acceptance policy, asks for an immutable release source, SHA-256 verification when the download URL is versioned and a meaningful test, and lists `brew audit --strict --new --online` for a new formula. These requirements apply independently of npm publication. Describe your supported installation channels clearly and keep their versions aligned.

Package availability gives readers an installation route. Product docs and a tested, task-specific skill can then explain when to use the CLI and how to verify its result. Measure discovery, successful installation and verified task completion separately. Record agent version, command version, environment and failure transcripts before claiming an improvement.

## Related pages

- [Documentation for agents](../concepts/documentation-for-agents.md)
- [Tool design](../concepts/tool-design.md)
- [Evaluating agent experience](../concepts/evaluating-agent-experience.md)
- [Agent Skills](../standards/agent-skills.md)
- [Design a CLI that agents can drive: a reference](cli-design-reference.md): design principles, vendor evidence, the CLI or MCP trade-off and a checklist behind this tutorial
