import type { HookHandler } from "./types.js";
/**
 * Hook: message:preprocessed
 *
 * Scans the message for project-name mentions defined in MEMORY.md and writes
 * the matched project names to `ctx.meta["pce:matched"]` (string[]).
 *
 * This runs before the assemble phase so that `assembleProjectContext` can
 * load only the relevant PROJECT.md files without re-scanning the message.
 *
 * If no projects are found in MEMORY.md, the metadata key is not written and
 * the assemble phase short-circuits on its own empty-registry fast-path.
 *
 * All errors are swallowed — this hook must never block the message pipeline.
 */
export declare const messagePreprocessedHandler: HookHandler;
//# sourceMappingURL=handler.d.ts.map