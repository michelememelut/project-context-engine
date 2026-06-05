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
export declare function buildMatcher(name: string): RegExp;
//# sourceMappingURL=matcher.d.ts.map