# builderlexicon

Command-line client for [BuilderLexicon](https://builderlexicon.com): precise data, AI and builder vocabulary with implementation notes and the anti-patterns agents fall into. Search terms, pull full term records, match a request to candidate terms, and audit a draft spec for missing concepts.

Zero runtime dependencies. Node.js 18 or newer.

## Run

```sh
npx builderlexicon search "fanout join"
```

or install it globally:

```sh
npm install -g builderlexicon
builderlexicon get scd-type-2
```

A global install also adds `blexi`, a short alias for the same CLI:

```sh
npm i -g builderlexicon
blexi get scd-type-2
```

The `blexi` alias is only available after installing the `builderlexicon` package. For zero-install use, run `npx builderlexicon ...`.

## Commands

| Command | What it does |
| --- | --- |
| `search <keywords> [--domain <id>] [--voice <id>] [--limit <n>] [--offset <n>]` | Search terms, ranked by relevance |
| `get <slug>` | Full term record: definition, typical values, implementation notes, agent anti-patterns, related terms |
| `domains` | List domains with their ids |
| `ground "<request>" [--concepts "<c1, c2>"] [--max <n>]` | Match a request to candidate terms, with a prompt scaffold (alias: `reframe`) |
| `audit <file \| -> [--domain <id>] [--max <n>]` | Audit a draft spec or plan for missing critical terms and anti-patterns (`-` reads stdin; alias: `sharpen`) |

`ground` compares wording, not meaning, so its results are candidates. Keep the terms whose definition fits and ignore the rest.

Examples:

```sh
npx builderlexicon ground "numbers doubled after joining orders"
npx builderlexicon audit plan.md --json
cat spec.md | npx builderlexicon audit -
npx builderlexicon search retention --domain product-behavior-analytics --limit 5
```

## Flags

| Flag | Meaning |
| --- | --- |
| `--json` | Print the raw JSON response (every command) |
| `--origin <url>` | API origin to query (default `https://builderlexicon.com`) |
| `-h`, `--help` | Show usage |
| `-v`, `--version` | Show the version |

`--json` and `--origin` work with every command; the other flags only with the commands listed above. Value flags also accept `--flag=value`, and `--` ends option parsing. Unknown flags, and flags a command does not take (for example `search --max 3`), are errors rather than being ignored.

The `BUILDERLEXICON_ORIGIN` environment variable sets the origin too; `--origin` wins when both are set.

## Exit codes

- `0`: success
- `1`: error (unknown command or option, missing or invalid argument, term not found, network failure). The message goes to stderr.

## Also available

- Website: https://builderlexicon.com
- Remote MCP server (Streamable HTTP) for AI agents: `https://builderlexicon.com/mcp`
- REST API: `https://builderlexicon.com/api/terms.json`, `https://builderlexicon.com/api/domains.json`

## Development

`bin/builderlexicon.mjs` is generated from `src/lib/cliSource.ts` in the [repository](https://github.com/davekim917/builderlexicon). Do not edit it by hand: run `npm run cli:sync` at the repo root; CI fails if the committed file drifts.

## License

MIT

Built by Dave Kim · https://davekim.dev
