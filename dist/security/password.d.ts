export interface PasswordValidationResult {
    isValid: boolean;
    errors: string[];
}
export declare class PasswordService {
    static hashPassword(password: string): Promise<string>;
    static verifyPassword(hash: string, plainText: string): Promise<boolean>;
    static validatePasswordStrength(password: string): PasswordValidationResult;
    static enforcePasswordPolicy(password: string): void;
}
//# sourceMappingURL=password.d.ts.map