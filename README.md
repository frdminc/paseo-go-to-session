# paseo-go-to-session

A Paseo plugin that jumps to a live Paseo agent session. It works in two ways:

1. **Ask an agent.** The plugin adds a `go_to_session` tool to interactive Claude and Codex agent sessions. An agent uses it to queue a jump to a session (for example, "go to the paseo lead"). The tool only queues the jump: it never starts or messages a session. The user finishes the jump by opening the Command Center (`Ctrl+K`) and choosing **Go to requested session**.
2. **Search.** The Command Center item **Go to session…** opens a search screen that lists non-archived agents from every online host. Typing filters by agent name, ID, host label, or working directory. Once all hosts finish loading, pressing Enter opens the first match, and clicking a row opens that session on its host.

Requires Paseo `>=0.14.0` (see `paseo-plugin.json`).

## How it works

1. `index.server.ts` registers the `go_to_session` agent tool and answers the `go.pending` RPC. The pending request is kept in memory, one per host (`server/state.ts`). A new request replaces any previous pending request. Otherwise, it is removed only when the client acknowledges it with that request's own ID, so a late acknowledgement cannot clear a newer request.
2. `index.client.tsx` adds the **Go to session** screen and the two Command Center items, **Go to requested session** and **Go to session…**.
3. `client/go-screen.tsx` is the screen. It opens a requested or directly named agent, or lists and filters sessions from the online hosts.
4. `shared/rows.ts` pages through each host's agent list (skipping archived agents) and ranks matches: exact title or ID first, then title prefix, then alphabetical order.

## Layout

| Path | Contents |
| --- | --- |
| `paseo-plugin.json` | Plugin manifest: ID `go-to-session`, name, description, Paseo version requirement |
| `index.server.ts` | Server entry: `go_to_session` tool and pending-request RPC |
| `index.client.tsx` | Client entry: screen and Command Center items |
| `client/go-screen.tsx` | Search and jump screen (React Native) |
| `server/state.ts` | In-memory pending jump request |
| `shared/contracts.ts` | `go.pending` RPC contract |
| `shared/rows.ts` | Agent listing, pagination, and search matching |
| `rows.test.mjs` | Node tests for listing, matching, cancellation, and acknowledgements |
| `.github/workflows/verify.yml` | CI: type check and tests on Node 24 |

## Development

```sh
npm ci --ignore-scripts
npm run typecheck        # tsc --noEmit
node --test rows.test.mjs
```

The same checks run in GitHub Actions on every push and pull request.

## License

No license file is included in this repository.
