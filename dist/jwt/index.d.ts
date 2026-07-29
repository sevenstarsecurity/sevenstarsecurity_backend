export interface JwtTokenPayload {
    sub: string;
    email?: string;
    role: string;
    [key: string]: any;
}
export interface GeneratedTokens {
    accessToken: string;
    refreshToken: string;
}
export declare class JwtService {
    private static readonly accessSecret;
    private static readonly refreshSecret;
    private static readonly accessExpiresIn;
    private static readonly refreshExpiresIn;
    static generateAccessToken(payload: JwtTokenPayload): string;
    static generateRefreshToken(payload: JwtTokenPayload): string;
    static generateTokenPair(payload: JwtTokenPayload): GeneratedTokens;
    static verifyAccessToken(token: string): JwtTokenPayload;
    static verifyRefreshToken(token: string): JwtTokenPayload;
    static decodeToken(token: string): JwtTokenPayload | null;
    static rotateTokenPair(refreshToken: string): GeneratedTokens;
}
//# sourceMappingURL=index.d.ts.map