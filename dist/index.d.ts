/**
 * project-context-engine — OpenClaw plugin entry point.
 *
 * Dynamically injects PROJECT.md context for any project mentioned in the
 * user's message, using a 5-minute TTL cache to avoid redundant file reads.
 */
export type { ProjectEntry, CacheEntry, HookContext, AssembleContext, PluginSDK, } from "./types.js";
export { parseMemoryMd, getProjectRegistry } from "./project-loader.js";
export { buildMatcher } from "./matcher.js";
export { assembleProjectContext } from "./context-engine.js";
export { messagePreprocessedHandler } from "./handler.js";
import type { PluginSDK } from "./types.js";
/**
 * `install` is the standard OpenClaw plugin entry-point convention.
 * The runtime calls `install(sdk)` when loading the plugin.
 */
export declare function install(sdk: PluginSDK): void;
declare const _default: {
    install: typeof install;
};
export default _default;
//# sourceMappingURL=index.d.ts.map