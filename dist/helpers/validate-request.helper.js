"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRequest = validateRequest;
const errors_1 = require("../utils/errors");
async function validateRequest(schema, data) {
    const result = await schema.safeParseAsync(data);
    if (!result.success) {
        throw new errors_1.ValidationError("Validation error", result.error.flatten().fieldErrors);
    }
    return result.data;
}
//# sourceMappingURL=validate-request.helper.js.map