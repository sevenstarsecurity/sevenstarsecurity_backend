import { Request } from "express";
export interface AdminProfile {
    id: string;
    email: string;
    name: string;
    isActive: boolean;
    lastLoginAt: Date | null;
    createdAt: Date;
}
export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}
export interface LoginResult {
    admin: AdminProfile;
    accessToken: string;
    refreshToken: string;
}
export declare class AuthService {
    static login(email: string, password: string, req: Request): Promise<LoginResult>;
    static logout(adminId: string, req: Request): Promise<void>;
    static getMe(adminId: string): Promise<AdminProfile>;
    static refreshTokens(incomingRefreshToken: string, req: Request): Promise<AuthTokens>;
    static changePassword(adminId: string, currentPassword: string, newPassword: string, req: Request): Promise<void>;
    static forgotPassword(email: string): Promise<{
        rawToken: string;
    }>;
    static resetPassword(rawToken: string, newPassword: string): Promise<void>;
}
//# sourceMappingURL=auth.service.d.ts.map