import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { env } from "@/config/env";
import { AuthenticationError } from "@/errors";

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

export class JwtService {
  private static readonly accessSecret: Secret = env.JWT_SECRET;
  private static readonly refreshSecret: Secret = env.JWT_REFRESH_SECRET;
  private static readonly accessExpiresIn = "1d";
  private static readonly refreshExpiresIn = "7d";

  public static generateAccessToken(payload: JwtTokenPayload): string {
    const options: SignOptions = { expiresIn: this.accessExpiresIn };
    return jwt.sign(payload, this.accessSecret, options);
  }

  public static generateRefreshToken(payload: JwtTokenPayload): string {
    const options: SignOptions = { expiresIn: this.refreshExpiresIn };
    return jwt.sign(payload, this.refreshSecret, options);
  }

  public static generateTokenPair(payload: JwtTokenPayload): GeneratedTokens {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  public static verifyAccessToken(token: string): JwtTokenPayload {
    try {
      return jwt.verify(token, this.accessSecret) as JwtTokenPayload;
    } catch (error: any) {
      if (error.name === "TokenExpiredError") {
        throw new AuthenticationError("Access token expired");
      }
      throw new AuthenticationError("Invalid access token");
    }
  }

  public static verifyRefreshToken(token: string): JwtTokenPayload {
    try {
      return jwt.verify(token, this.refreshSecret) as JwtTokenPayload;
    } catch (error: any) {
      if (error.name === "TokenExpiredError") {
        throw new AuthenticationError("Refresh token expired");
      }
      throw new AuthenticationError("Invalid refresh token");
    }
  }

  public static decodeToken(token: string): JwtTokenPayload | null {
    return jwt.decode(token) as JwtTokenPayload | null;
  }

  public static rotateTokenPair(refreshToken: string): GeneratedTokens {
    const payload = this.verifyRefreshToken(refreshToken);
    const { iat, exp, ...cleanPayload } = payload;
    return this.generateTokenPair(cleanPayload);
  }
}
