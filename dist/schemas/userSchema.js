"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshTokenSchema = exports.updateProfileSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email address'),
        password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
        firstName: zod_1.z.string().min(2, 'First name is required'),
        lastName: zod_1.z.string().min(2, 'Last name is required'),
        role: zod_1.z.enum(['INVESTOR', 'CORPORATE', 'ADMIN']).default('INVESTOR'),
        // Investor specific fields
        riskAppetite: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
        preferredIndustries: zod_1.z.array(zod_1.z.string()).optional(),
        budgetMin: zod_1.z.number().positive('Budget minimum must be positive').optional(),
        budgetMax: zod_1.z.number().positive('Budget maximum must be positive').optional(),
    }).refine((data) => !data.budgetMin || !data.budgetMax || data.budgetMin <= data.budgetMax, {
        message: 'Budget minimum must be less than or equal to maximum',
        path: ['budgetMax'],
    })
});
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email('Invalid email address'),
        password: zod_1.z.string().min(1, 'Password is required'),
    }),
});
exports.updateProfileSchema = zod_1.z.object({
    body: zod_1.z.object({
        riskAppetite: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
        preferredIndustries: zod_1.z.array(zod_1.z.string()).optional(),
        budgetMin: zod_1.z.number().positive().optional(),
        budgetMax: zod_1.z.number().positive().optional(),
    }),
});
exports.refreshTokenSchema = zod_1.z.object({
    body: zod_1.z.object({
        refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
    }),
});
//# sourceMappingURL=userSchema.js.map