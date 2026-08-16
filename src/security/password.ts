import bcrypt from "bcryptjs";
import { ValidationError } from "@/errors";

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
}

const BCRYPT_ROUNDS = 12;

export class PasswordService {
  public static async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  public static async verifyPassword(hash: string, plainText: string): Promise<boolean> {
    try {
      return await bcrypt.compare(plainText, hash);
    } catch {
      return false;
    }
  }

  public static validatePasswordStrength(password: string): PasswordValidationResult {
    const errors: string[] = [];

    if (password.length < 12) {
      errors.push("Password must be at least 12 characters long.");
    }
    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter.");
    }
    if (!/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter.");
    }
    if (!/[0-9]/.test(password)) {
      errors.push("Password must contain at least one number.");
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push("Password must contain at least one special character.");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  public static enforcePasswordPolicy(password: string): void {
    const validation = this.validatePasswordStrength(password);
    if (!validation.isValid) {
      throw new ValidationError("Password does not meet enterprise complexity rules", validation.errors);
    }
  }
}
