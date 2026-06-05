"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.messagePreprocessedHandler = void 0;
const project_loader_js_1 = require("./project-loader.js");
const matcher_js_1 = require("./matcher.js");
const new_project_detector_js_1 = require("./new-project-detector.js");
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
const messagePreprocessedHandler = async (ctx, next) => {
    try {
        const registry = (0, project_loader_js_1.getProjectRegistry)(ctx.workspaceRoot);
        if (registry.length > 0) {
            const matched = [];
            for (const entry of registry) {
                if ((0, matcher_js_1.buildMatcher)(entry.name).test(ctx.message)) {
                    matched.push(entry.name);
                }
            }
            // Always write the result (even empty) so the assemble phase can trust
            // that `pce:matched` being present means "hook ran successfully".
            ctx.meta["pce:matched"] = matched;
            // If no known projects matched, check if this might be a new project
            if (matched.length === 0) {
                const suggestion = (0, new_project_detector_js_1.detectNewProject)(ctx.sessionKey ?? "unknown", ctx.message, ctx.workspaceRoot);
                if (suggestion) {
                    ctx.meta["pce:new-project-hint"] = suggestion;
                }
            }
        }
    }
    catch {
        // Intentionally silent — see JSDoc above.
    }
    await next();
};
exports.messagePreprocessedHandler = messagePreprocessedHandler;
//# sourceMappingURL=handler.js.map