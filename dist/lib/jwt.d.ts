export declare const jwtConfig: {
    secret: string;
    refreshSecret: string;
    expiresIn: string;
    refreshExpiresIn: string;
};
export interface JwtPayload {
    sub: string;
    role: string;
    [key: string]: any;
}
//# sourceMappingURL=jwt.d.ts.map