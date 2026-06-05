import { readFileSync, existsSync } from "node:fs";
import { resolve, isAbsolute, normalize } from "node:path";
import type { ProjectEntry } from "./types.js";

// ---------------------------------------------------------------------------
// MEMORY.md table parser
// ---------------------------------------------------------------------------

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
export function parseMemoryMd(content: string): ProjectEntry[] {
  const lines = content.split("\n");

  let headerLineIndex = -1;
  let nameColIndex = -1;
  let fileColIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) continue;

    const cells = splitTableRow(line);
    const lower = cells.map((c) => c.toLowerCase());
    const ni = lower.findIndex((c) => c === "project" || c === "progetto");
    const fi = lower.findIndex((c) => c === "file" || c === "path");

    if (ni !== -1 && fi !== -1) {
      headerLineIndex = i;
      nameColIndex = ni;
      fileColIndex = fi;
      break;
    }
  }

  if (headerLineIndex === -1) return [];

  const entries: ProjectEntry[] = [];

  // Rows start after the header and its separator line.
  for (let i = headerLineIndex + 2; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) break; // end of table

    const cells = splitTableRow(line);
    const name = cells[nameColIndex]?.trim();
    const filePath = cells[fileColIndex]?.trim();

    if (name && filePath && name !== "" && filePath !== "") {
      entries.push({ name, filePath });
    }
  }

  return entries;
}

/** Split a markdown table row into trimmed cell values, excluding empty edge cells. */
function splitTableRow(line: string): string[] {
  return line
    .split("|")
    .map((c) => c.trim())
    .filter((_, i, arr) => i > 0 && i < arr.length - 1);
}

// ---------------------------------------------------------------------------
// Path safety
// ---------------------------------------------------------------------------

/**
 * Resolve `filePath` and verify it is within `workspaceRoot`.
 *
 * Absolute paths in MEMORY.md are rejected to prevent an attacker who can
 * edit MEMORY.md from exfiltrating arbitrary files via path traversal.
 * Relative paths that resolve outside the workspace (e.g. `../../etc/passwd`)
 * are similarly rejected.
 *
 * Returns the normalised absolute path, or `null` if the path is unsafe.
 */
function safeResolvePath(
  filePath: string,
  workspaceRoot: string
): string | null {
  // Reject absolute paths — files must be workspace-relative.
  if (isAbsolute(filePath)) return null;

  const rootNorm = normalize(resolve(workspaceRoot)) + "/";
  const absPath = normalize(resolve(workspaceRoot, filePath));

  // Ensure the resolved path starts with the workspace root.
  if (!absPath.startsWith(rootNorm) && absPath !== rootNorm.slice(0, -1)) {
    return null;
  }

  return absPath;
}

// ---------------------------------------------------------------------------
// File I/O helpers
// ---------------------------------------------------------------------------

/**
 * Read MEMORY.md from the workspace root.
 * Returns `null` silently if the file does not exist or cannot be read.
 */
export function readMemoryMd(workspaceRoot: string): string | null {
  const memPath = resolve(workspaceRoot, "MEMORY.md");
  if (!existsSync(memPath)) return null;
  try {
    return readFileSync(memPath, "utf-8");
  } catch {
    // Silently degrade — permissions errors or race conditions should not
    // block the user's message pipeline.
    return null;
  }
}

/**
 * Load a PROJECT.md file at a workspace-relative `filePath`.
 * Absolute paths and path-traversal attempts are silently rejected.
 * Returns `null` if the file cannot be read for any reason.
 */
export function loadProjectMd(
  filePath: string,
  workspaceRoot: string
): string | null {
  const absPath = safeResolvePath(filePath, workspaceRoot);
  if (absPath === null) return null; // unsafe path — skip silently

  if (!existsSync(absPath)) return null;
  try {
    return readFileSync(absPath, "utf-8");
  } catch {
    // Silently degrade — see note on readMemoryMd.
    return null;
  }
}

// ---------------------------------------------------------------------------
// Project registry (parsed once per workspace root, cached for 5 min)
// ---------------------------------------------------------------------------

interface RegistryEntry {
  entries: ProjectEntry[];
  expiresAt: number;
}

/** Maximum number of distinct workspace roots to cache simultaneously. */
const REGISTRY_MAX_ENTRIES = 20;
const REGISTRY_TTL_MS = 5 * 60 * 1000;

const registryCache = new Map<string, RegistryEntry>();

/**
 * Return the list of ProjectEntry for a workspace.
 * Parses MEMORY.md at most once per TTL window.
 * Evicts the oldest entry when the cache exceeds REGISTRY_MAX_ENTRIES.
 */
export function getProjectRegistry(workspaceRoot: string): ProjectEntry[] {
  const now = Date.now();
  const cached = registryCache.get(workspaceRoot);
  if (cached && now < cached.expiresAt) return cached.entries;

  const raw = readMemoryMd(workspaceRoot);
  const entries = raw ? parseMemoryMd(raw) : [];

  // Evict oldest entry to keep map bounded.
  if (!registryCache.has(workspaceRoot) && registryCache.size >= REGISTRY_MAX_ENTRIES) {
    const oldestKey = registryCache.keys().next().value;
    if (oldestKey !== undefined) registryCache.delete(oldestKey);
  }

  registryCache.set(workspaceRoot, {
    entries,
    expiresAt: now + REGISTRY_TTL_MS,
  });

  return entries;
}

/** Exposed for testing only — clears the registry cache. */
export function _clearRegistryCache(): void {
  registryCache.clear();
}
