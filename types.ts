/**
 * OpenClaw Plugin SDK — minimal interface types for project-context-engine.
 *
 * These mirror the public surface of `openclaw/plugin-sdk/core` so the plugin
 * compiles without the full SDK installed (e.g. in CI or review environments).
 * When the real SDK is present, its declarations take precedence.
 */

// ---------------------------------------------------------------------------
// Hook lifecycle
// ---------------------------------------------------------------------------

export interface HookContext {
  /** Raw message text as received from the user. */
  readonly message: string;
  /** Mutable bag for passing data between hooks in the same pipeline. */
  readonly meta: Record<string, unknown>;
  /** Workspace root — absolute path, no trailing slash. */
  readonly workspaceRoot: string;
  /** Session key for the current conversation. */
  readonly sessionKey?: string;
}

export interface AssembleContext {
  /** Same message that triggered the pipeline. */
  readonly message: string;
  readonly meta: Record<string, unknown>;
  readonly workspaceRoot: string;
}

/** Call `next()` to advance to the next hook in the chain. */
export type NextFn = () => Promise<void>;

export type HookHandler = (ctx: HookContext, next: NextFn) => Promise<void>;

// ---------------------------------------------------------------------------
// Context engine
// ---------------------------------------------------------------------------

export interface ContextEngineOptions {
  /** Unique engine identifier, used for deduplication in the assemble phase. */
  id: string;
  /**
   * Called during the assemble phase.  Return the string to prepend to the
   * system prompt, or `null` / `undefined` to inject nothing.
   */
  assemble(ctx: AssembleContext): Promise<string | null | undefined>;
}

// ---------------------------------------------------------------------------
// Plugin SDK surface
// ---------------------------------------------------------------------------

export interface PluginSDK {
  /** Register a handler for a named lifecycle hook. */
  hook(event: "message:preprocessed", handler: HookHandler): void;
  /** Register a context engine that runs during the assemble phase. */
  registerContextEngine(options: ContextEngineOptions): void;
}

// ---------------------------------------------------------------------------
// Internal cache entry
// ---------------------------------------------------------------------------

export interface CacheEntry {
  content: string;
  expiresAt: number;
}

// ---------------------------------------------------------------------------
// MEMORY.md parsed row
// ---------------------------------------------------------------------------

export interface ProjectEntry {
  /** Display name used for pattern matching (e.g. "my-app"). */
  name: string;
  /** Absolute or workspace-relative path to the PROJECT.md file. */
  filePath: string;
}
