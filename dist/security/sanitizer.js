"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeString = sanitizeString;
exports.sanitizeHTML = sanitizeHTML;
exports.sanitizeObject = sanitizeObject;
const sanitize_html_1 = __importDefault(require("sanitize-html"));
function sanitizeString(input) {
    if (typeof input !== "string")
        return "";
    return input
        .trim()
        .replace(/[<>]/g, "")
        .replace(/javascript:/gi, "");
}
function sanitizeHTML(input) {
    if (typeof input !== "string")
        return "";
    return (0, sanitize_html_1.default)(input, {
        allowedTags: ["b", "i", "em", "strong", "a", "p", "br"],
        allowedAttributes: {
            a: ["href", "target"],
        },
        disallowedTagsMode: "discard",
    });
}
function sanitizeObject(obj) {
    if (obj === null || typeof obj !== "object") {
        if (typeof obj === "string") {
            return sanitizeString(obj);
        }
        return obj;
    }
    if (Array.isArray(obj)) {
        return obj.map((item) => sanitizeObject(item));
    }
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitizeObject(value);
    }
    return sanitized;
}
//# sourceMappingURL=sanitizer.js.map