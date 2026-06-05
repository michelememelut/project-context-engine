# Hook: message:preprocessed

## Identity

| Field   | Value                   |
|---------|-------------------------|
| Plugin  | project-context-engine  |
| Hook    | `message:preprocessed`  |
| Phase   | pre-assemble            |
| Priority | 50 (default)           |

## Purpose

Scans the incoming message for project-name mentions defined in `MEMORY.md`
and writes the list of matched project names to `ctx.meta["pce:matched"]`.

The context engine (`project-context`) then reads that metadata during the
assemble phase to load and inject the relevant `PROJECT.md` files — without
re-scanning the message a second time.

## Inputs

| Source              | Key / Path              | Type     | Description                              |
|---------------------|-------------------------|----------|------------------------------------------|
| `ctx.message`       | —                       | `string` | Raw user message text                    |
| `ctx.workspaceRoot` | —                       | `string` | Absolute path to the workspace root      |
| `MEMORY.md`         | Workspace root          | file     | Project registry (parsed + TTL-cached)   |

## Outputs

| Target         | Key               | Type       | Description                                 |
|----------------|-------------------|------------|---------------------------------------------|
| `ctx.meta`     | `pce:matched`     | `string[]` | Names of matched projects (may be empty)    |

## Failure Behavior

All errors are swallowed silently.  The hook always calls `next()` so it
never blocks the message pipeline, regardless of file-system state.

## Cache

- **Registry cache** (`MEMORY.md` → `ProjectEntry[]`): 5-minute TTL, keyed by `workspaceRoot`.
- **Content cache** (`PROJECT.md` text): 5-minute TTL, keyed by `workspaceRoot + ":" + filePath`.

## Context Engine: `project-context`

Registered by the same plugin.  Runs during the assemble phase and:

1. Reads `ctx.meta["pce:matched"]` (set by this hook).
2. If empty or absent, returns `null` — no tokens added.
3. For each matched project, loads (and caches) the `PROJECT.md` file.
4. Returns a formatted markdown block prepended to the system prompt.

### System Prompt Injection Format

```
## Project Context

### <project-name>

<contents of PROJECT.md>

---

### <other-project>

<contents of PROJECT.md>
```
