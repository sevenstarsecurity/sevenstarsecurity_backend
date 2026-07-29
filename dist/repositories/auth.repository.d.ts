import { Admin } from "@prisma/client";
export declare class AuthRepository {
    static findByEmail(email: string): Promise<Admin | null>;
    static findById(id: string): Promise<Admin | null>;
    static findByResetToken(token: string): Promise<Admin | null>;
    static updateLastLogin(id: string): Promise<void>;
    static storeRefreshToken(id: string, hashedToken: string): Promise<void>;
    static clearRefreshToken(id: string): Promise<void>;
    static updatePassword(id: string, passwordHash: string): Promise<void>;
    static storeResetToken(id: string, hashedToken: string, expiresAt: Date): Promise<void>;
    static clearResetToken(id: string): Promise<void>;
    static writeActivityLog(data: {
        adminId?: string;
        action: string;
        entity: string;
        entityId?: string;
        ipAddress: string;
        userAgent: string;
        requestMethod: string;
        requestUrl: string;
        oldData?: any;
        newData?: any;
    }): Promise<void>;
}
//# sourceMappingURL=auth.repository.d.ts.map