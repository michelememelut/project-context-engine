/**
 * project-context-engine — OpenClaw plugin entry point.
 *
 * Dynamically injects PROJECT.md context for any project mentioned in the
 * user's message, using a 5-minute TTL cache to avoid redundant file reads.
 */

export type {
  ProjectEntry,
  CacheEntry,
  HookContext,
  AssembleContext,
  PluginSDK,
} from "./types.js";

export { parseMemoryMd, getProjectRegistry } from "./project-loader.js";
export { buildMatcher } from "./matcher.js";
export { assembleProjectContext } from "./context-engine.js";
export { messagePreprocessedHandler } from "./handler.js";

// ---------------------------------------------------------------------------
// Plugin registration
// ---------------------------------------------------------------------------

import type { PluginSDK } from "./types.js";
import { messagePreprocessedHandler } from "./handler.js";
import { assembleProjectContext } from "./context-engine.js";

/**
 * `install` is the standard OpenClaw plugin entry-point convention.
 * The runtime calls `install(sdk)` when loading the plugin.
 */
export function install(sdk: PluginSDK): void {
  sdk.hook("message:preprocessed", messagePreprocessedHandler);

  sdk.registerContextEngine({
    id: "project-context",
    assemble: assembleProjectContext,
  });
}

export default { install };
