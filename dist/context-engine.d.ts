import type { AssembleContext } from "./types.js";
/** Exposed for testing only — clears the content cache. */
export declare function _clearContentCache(): void;
/**
 * Called during the assemble phase.
 *
 * 1. Reads `ctx.meta["pce:matched"]` written by the message:preprocessed hook.
 *    If the key is absent (hook was bypassed), falls back to re-matching.
 * 2. If matched names is an empty array, returns `null` immediately (no I/O).
 * 3. For each matched project, loads (and caches) its PROJECT.md.
 * 4. Returns a compact markdown block for the system prompt, or `null`.
 */
export declare function assembleProjectContext(ctx: AssembleContext): Promise<string | null>;
//# sourceMappingURL=context-engine.d.ts.map