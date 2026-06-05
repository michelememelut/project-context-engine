import type { HookHandler } from "./types.js";
import { getProjectRegistry } from "./project-loader.js";
import { buildMatcher } from "./matcher.js";
import { detectNewProject } from "./new-project-detector.js";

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
export const messagePreprocessedHandler: HookHandler = async (ctx, next) => {
  try {
    const registry = getProjectRegistry(ctx.workspaceRoot);

    if (registry.length > 0) {
      const matched: string[] = [];

      for (const entry of registry) {
        if (buildMatcher(entry.name).test(ctx.message)) {
          matched.push(entry.name);
        }
      }

      // Always write the result (even empty) so the assemble phase can trust
      // that `pce:matched` being present means "hook ran successfully".
      (ctx.meta as Record<string, unknown>)["pce:matched"] = matched;

      // If no known projects matched, check if this might be a new project
      if (matched.length === 0) {
        const suggestion = detectNewProject(
          ctx.sessionKey ?? "unknown",
          ctx.message,
          ctx.workspaceRoot
        );
        if (suggestion) {
          (ctx.meta as Record<string, unknown>)["pce:new-project-hint"] = suggestion;
        }
      }
    }
  } catch {
    // Intentionally silent — see JSDoc above.
  }

  await next();
};
