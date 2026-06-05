"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildMatcher = buildMatcher;
/**
 * Shared project-name matching utility.
 *
 * Builds a word-boundary regex that:
 * - Is case-insensitive
 * - Treats hyphens and underscores as interchangeable (e.g. "my-app" matches "my_app")
 * - Uses negative lookbehind/lookahead so "payments" doesn't match "pay"
 *
 * Safety note: special regex chars in `name` are escaped before compilation,
 * and the resulting pattern is a simple literal match with fixed-width
 * lookarounds — no backtracking, no ReDoS risk.
 */
function buildMatcher(name) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Allow hyphen or underscore interchangeably in project name separators.
    const flexible = escaped.replace(/[-_]/g, "[-_]");
    // ES2018+ negative lookbehind — safe because tsconfig targets ES2022.
    return new RegExp(`(?<![\\w-])${flexible}(?![\\w-])`, "i");
}
//# sourceMappingURL=matcher.js.map