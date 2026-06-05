"use strict";
/**
 * project-context-engine — OpenClaw plugin entry point.
 *
 * Dynamically injects PROJECT.md context for any project mentioned in the
 * user's message, using a 5-minute TTL cache to avoid redundant file reads.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.messagePreprocessedHandler = exports.assembleProjectContext = exports.buildMatcher = exports.getProjectRegistry = exports.parseMemoryMd = void 0;
exports.install = install;
var project_loader_js_1 = require("./project-loader.js");
Object.defineProperty(exports, "parseMemoryMd", { enumerable: true, get: function () { return project_loader_js_1.parseMemoryMd; } });
Object.defineProperty(exports, "getProjectRegistry", { enumerable: true, get: function () { return project_loader_js_1.getProjectRegistry; } });
var matcher_js_1 = require("./matcher.js");
Object.defineProperty(exports, "buildMatcher", { enumerable: true, get: function () { return matcher_js_1.buildMatcher; } });
var context_engine_js_1 = require("./context-engine.js");
Object.defineProperty(exports, "assembleProjectContext", { enumerable: true, get: function () { return context_engine_js_1.assembleProjectContext; } });
var handler_js_1 = require("./handler.js");
Object.defineProperty(exports, "messagePreprocessedHandler", { enumerable: true, get: function () { return handler_js_1.messagePreprocessedHandler; } });
const handler_js_2 = require("./handler.js");
const context_engine_js_2 = require("./context-engine.js");
/**
 * `install` is the standard OpenClaw plugin entry-point convention.
 * The runtime calls `install(sdk)` when loading the plugin.
 */
function install(sdk) {
    sdk.hook("message:preprocessed", handler_js_2.messagePreprocessedHandler);
    sdk.registerContextEngine({
        id: "project-context",
        assemble: context_engine_js_2.assembleProjectContext,
    });
}
exports.default = { install };
//# sourceMappingURL=index.js.map