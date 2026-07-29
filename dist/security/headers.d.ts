import { Response } from "express";
export declare function getSecurityHeaders(): {
    "Content-Security-Policy": string;
    "Strict-Transport-Security": string;
    "X-Frame-Options": string;
    "X-Content-Type-Options": string;
    "Referrer-Policy": string;
    "Permissions-Policy": string;
    "X-XSS-Protection": string;
};
export declare function applySecurityHeaders(res: Response): Response;
//# sourceMappingURL=headers.d.ts.map