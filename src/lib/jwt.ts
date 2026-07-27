import { env } from "@/config/env";

export const jwtConfig = {
  secret: env.JWT_SECRET,
  refreshSecret: env.JWT_REFRESH_SECRET,
  expiresIn: "1d",
  refreshExpiresIn: "7d",
};

// Placeholders for future JWT payload and token utilities
export interface JwtPayload {
  sub: string;
  role: string;
  [key: string]: any;
}
