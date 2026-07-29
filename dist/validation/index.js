"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = validateBody;
exports.validateParams = validateParams;
exports.validateQuery = validateQuery;
const errors_1 = require("../errors");
async function validateBody(req, schema) {
    try {
        const body = req.body;
        if (body === undefined || body === null) {
            throw new errors_1.ValidationError("Request body is required");
        }
        const result = await schema.safeParseAsync(body);
        if (!result.success) {
            throw new errors_1.ValidationError("Validation Failed", result.error.flatten().fieldErrors);
        }
        return result.data;
    }
    catch (error) {
        if (error instanceof errors_1.ValidationError)
            throw error;
        throw new errors_1.ValidationError("Invalid request payload");
    }
}
async function validateParams(params, schema) {
    const result = await schema.safeParseAsync(params);
    if (!result.success) {
        throw new errors_1.ValidationError("Validation Failed", result.error.flatten().fieldErrors);
    }
    return result.data;
}
async function validateQuery(req, schema) {
    const result = await schema.safeParseAsync(req.query);
    if (!result.success) {
        throw new errors_1.ValidationError("Validation Failed", result.error.flatten().fieldErrors);
    }
    return result.data;
}
//# sourceMappingURL=index.js.map