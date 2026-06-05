"use strict";
/**
 * New Project Detector
 *
 * Detects when the user is brainstorming a new project that doesn't yet
 * have a PROJECT.md. When the threshold is met, injects a suggestion into
 * the system prompt addition so the model can propose creating the file.
 *
 * Detection logic:
 * - Explicit keywords: "nuovo progetto", "new project", "ho un'idea", "voglio fare", etc.
 * - Unknown topic repeated 2+ times in the same session without a matching PROJECT.md
 *
 * No personal data is stored — only session-scoped counters in memory.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.BRAINSTORM_KEYWORDS = void 0;
exports.detectNewProject = detectNewProject;
const project_loader_js_1 = require("./project-loader.js");
const matcher_js_1 = require("./matcher.js");
// ---------------------------------------------------------------------------
// Keyword triggers
// ---------------------------------------------------------------------------
const BRAINSTORM_KEYWORDS = [
    /nuovo progetto/i,
    /new project/i,
    /ho un'idea/i,
    /voglio fare/i,
    /stiamo pensando di/i,
    /brainstorm/i,
    /idea per/i,
    /potremmo fare/i,
    /cosa ne pensi di/i,
];
exports.BRAINSTORM_KEYWORDS = BRAINSTORM_KEYWORDS;
// ---------------------------------------------------------------------------
// Session-scoped unknown-topic tracker (in-memory, not persisted)
// ---------------------------------------------------------------------------
/** session key → topic → mention count */
const sessionTopicCounts = new Map();
/** session key → set of topics already suggested */
const sessionSuggested = new Map();
const UNKNOWN_TOPIC_THRESHOLD = 2;
// Cleanup sessions older than 2h to prevent unbounded growth.
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const sessionTimestamps = new Map();
function cleanupOldSessions() {
    const now = Date.now();
    for (const [key, ts] of sessionTimestamps) {
        if (now - ts > SESSION_TTL_MS) {
            sessionTopicCounts.delete(key);
            sessionSuggested.delete(key);
            sessionTimestamps.delete(key);
        }
    }
}
// ---------------------------------------------------------------------------
// Main detection logic
// ---------------------------------------------------------------------------
/**
 * Returns a suggestion string if a new project is detected, else null.
 * Called from the message:preprocessed hook after the project registry check.
 */
function detectNewProject(sessionKey, message, workspaceRoot) {
    cleanupOldSessions();
    sessionTimestamps.set(sessionKey, Date.now());
    const registry = (0, project_loader_js_1.getProjectRegistry)(workspaceRoot);
    const suggested = sessionSuggested.get(sessionKey) ?? new Set();
    // 1. Explicit keyword trigger
    const hasKeyword = BRAINSTORM_KEYWORDS.some((re) => re.test(message));
    if (hasKeyword && !suggested.has("__keyword__")) {
        suggested.add("__keyword__");
        sessionSuggested.set(sessionKey, suggested);
        return SUGGESTION_PROMPT;
    }
    // 2. Unknown topic repeated 2+ times
    // Extract candidate topic words (≥4 chars, not already a known project)
    const knownNames = new Set(registry.map((e) => e.name.toLowerCase()));
    const words = message
        .split(/[\s,.:;!?'"()\[\]{}]+/)
        .map((w) => w.toLowerCase())
        .filter((w) => w.length >= 4 && !knownNames.has(w) && !/^\d+$/.test(w));
    const topicMap = sessionTopicCounts.get(sessionKey) ?? new Map();
    for (const word of new Set(words)) {
        // Skip if this is actually a known project (buildMatcher does fuzzy match)
        const isKnown = registry.some((e) => (0, matcher_js_1.buildMatcher)(e.name).test(word));
        if (isKnown)
            continue;
        const count = (topicMap.get(word) ?? 0) + 1;
        topicMap.set(word, count);
        if (count >= UNKNOWN_TOPIC_THRESHOLD && !suggested.has(word)) {
            suggested.add(word);
            sessionSuggested.set(sessionKey, suggested);
            sessionTopicCounts.set(sessionKey, topicMap);
            return SUGGESTION_PROMPT;
        }
    }
    sessionTopicCounts.set(sessionKey, topicMap);
    return null;
}
const SUGGESTION_PROMPT = `
> 💡 **Project tracking note:** The user may be discussing a new project that doesn't have a PROJECT.md yet.
> When the moment feels right (not immediately, let the conversation flow), ask if they'd like you to create a PROJECT.md to capture this idea formally.
> If they say yes, use the _TEMPLATE.md format and pre-fill it with what you've learned from the conversation.
> Then commit it to the master backup repo.
`.trim();
//# sourceMappingURL=new-project-detector.js.map