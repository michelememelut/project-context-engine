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
declare const BRAINSTORM_KEYWORDS: RegExp[];
/**
 * Returns a suggestion string if a new project is detected, else null.
 * Called from the message:preprocessed hook after the project registry check.
 */
export declare function detectNewProject(sessionKey: string, message: string, workspaceRoot: string): string | null;
export { BRAINSTORM_KEYWORDS };
//# sourceMappingURL=new-project-detector.d.ts.map