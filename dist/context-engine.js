"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports._clearContentCache = _clearContentCache;
exports.assembleProjectContext = assembleProjectContext;
const project_loader_js_1 = require("./project-loader.js");
const matcher_js_1 = require("./matcher.js");
// ---------------------------------------------------------------------------
// Content cache (PROJECT.md files)
// ---------------------------------------------------------------------------
const CONTENT_TTL_MS = 5 * 60 * 1000;
/** Maximum number of PROJECT.md files to hold in memory simultaneously. */
const CONTENT_MAX_ENTRIES = 100;
/**
 * Cache key format: `workspaceRoot + ":" + filePath`.
 * Scoped per workspace so different roots never share entries.
 */
const contentCache = new Map();
function cacheKey(workspaceRoot, filePath) {
    return `${workspaceRoot}:${filePath}`;
}
function getCached(workspaceRoot, filePath) {
    const key = cacheKey(workspaceRoot, filePath);
    const entry = contentCache.get(key);
    if (!entry)
        return null;
    if (Date.now() >= entry.expiresAt) {
        contentCache.delete(key);
        return null;
    }
    return entry.content;
}
function setCached(workspaceRoot, filePath, content) {
    // Evict oldest entry to keep map bounded.
    if (!contentCache.has(cacheKey(workspaceRoot, filePath)) && contentCache.size >= CONTENT_MAX_ENTRIES) {
        const oldestKey = contentCache.keys().next().value;
        if (oldestKey !== undefined)
            contentCache.delete(oldestKey);
    }
    contentCache.set(cacheKey(workspaceRoot, filePath), {
        content,
        expiresAt: Date.now() + CONTENT_TTL_MS,
    });
}
/** Exposed for testing only — clears the content cache. */
function _clearContentCache() {
    contentCache.clear();
}
// ---------------------------------------------------------------------------
// Core assemble function
// ---------------------------------------------------------------------------
const SYSTEM_HEADER = "## Project Context\n\n";
const PROJECT_DIVIDER = "\n\n---\n\n";
/**
 * Called during the assemble phase.
 *
 * 1. Reads `ctx.meta["pce:matched"]` written by the message:preprocessed hook.
 *    If the key is absent (hook was bypassed), falls back to re-matching.
 * 2. If matched names is an empty array, returns `null` immediately (no I/O).
 * 3. For each matched project, loads (and caches) its PROJECT.md.
 * 4. Returns a compact markdown block for the system prompt, or `null`.
 */
async function assembleProjectContext(ctx) {
    const { message, meta, workspaceRoot } = ctx;
    // Fast path: hook ran and found no matches — skip all I/O.
    const matchedNames = meta["pce:matched"];
    if (matchedNames !== undefined && matchedNames.length === 0)
        return null;
    const registry = (0, project_loader_js_1.getProjectRegistry)(workspaceRoot);
    if (registry.length === 0)
        return null;
    // Use hook metadata when available; re-match as a safety fallback.
    const toLoad = matchedNames !== undefined
        ? registry.filter((e) => matchedNames.includes(e.name))
        : registry.filter((e) => (0, matcher_js_1.buildMatcher)(e.name).test(message));
    if (toLoad.length === 0)
        return null;
    const sections = [];
    for (const entry of toLoad) {
        let content = getCached(workspaceRoot, entry.filePath);
        if (content === null) {
            content = (0, project_loader_js_1.loadProjectMd)(entry.filePath, workspaceRoot);
            if (content === null)
                continue; // file missing or unsafe path — skip silently
            setCached(workspaceRoot, entry.filePath, content);
        }
        sections.push(`### ${entry.name}\n\n${content.trim()}`);
    }
    // Append new-project hint if present
    const newProjectHint = meta["pce:new-project-hint"];
    if (sections.length === 0) {
        return newProjectHint ?? null;
    }
    const body = SYSTEM_HEADER + sections.join(PROJECT_DIVIDER);
    return newProjectHint ? body + "\n\n" + newProjectHint : body;
}
//# sourceMappingURL=context-engine.js.map