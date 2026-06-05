import type { ProjectEntry } from "./types.js";
/**
 * Expected markdown table format (at least these two columns, in any order):
 *
 * | Project | File                        |
 * |---------|------------------------------|
 * | my-app  | projects/my-app/PROJECT.md  |
 *
 * Column headers are matched case-insensitively.
 * "Progetto" is accepted as an alias for "Project" (legacy support).
 * Extra columns are ignored.
 */
export declare function parseMemoryMd(content: string): ProjectEntry[];
/**
 * Read MEMORY.md from the workspace root.
 * Returns `null` silently if the file does not exist or cannot be read.
 */
export declare function readMemoryMd(workspaceRoot: string): string | null;
/**
 * Load a PROJECT.md file at a workspace-relative `filePath`.
 * Absolute paths and path-traversal attempts are silently rejected.
 * Returns `null` if the file cannot be read for any reason.
 */
export declare function loadProjectMd(filePath: string, workspaceRoot: string): string | null;
/**
 * Return the list of ProjectEntry for a workspace.
 * Parses MEMORY.md at most once per TTL window.
 * Evicts the oldest entry when the cache exceeds REGISTRY_MAX_ENTRIES.
 */
export declare function getProjectRegistry(workspaceRoot: string): ProjectEntry[];
/** Exposed for testing only — clears the registry cache. */
export declare function _clearRegistryCache(): void;
//# sourceMappingURL=project-loader.d.ts.map