import { z } from "zod/v4";
export declare const updateSettingSchema: z.ZodObject<{
    value: z.ZodString;
}, z.core.$strip>;
export declare const backupScheduleSchema: z.ZodObject<{
    frequency: z.ZodEnum<{
        HOURLY: "HOURLY";
        DAILY: "DAILY";
        WEEKLY: "WEEKLY";
        MONTHLY: "MONTHLY";
    }>;
    destination: z.ZodOptional<z.ZodEnum<{
        LOCAL: "LOCAL";
        S3: "S3";
        FTP: "FTP";
    }>>;
    retentionCount: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const updateBackupStatusSchema: z.ZodObject<{
    isEnabled: z.ZodBoolean;
}, z.core.$strip>;
export declare const updateMaintenanceSchema: z.ZodObject<{
    enabled: z.ZodBoolean;
    message: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const featureFlagValueSchema: z.ZodBoolean;
export declare const updateFeatureFlagsSchema: z.ZodRecord<z.ZodString, z.ZodBoolean>;
//# sourceMappingURL=infrastructure.validation.d.ts.map