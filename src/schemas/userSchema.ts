import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    firstName: z.string().min(2, 'First name is required'),
    lastName: z.string().min(2, 'Last name is required'),
    role: z.enum(['INVESTOR', 'CORPORATE', 'ADMIN']).default('INVESTOR'),
    // Investor specific fields
    riskAppetite: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    preferredIndustries: z.array(z.string()).optional(),
    budgetMin: z.number().positive('Budget minimum must be positive').optional(),
    budgetMax: z.number().positive('Budget maximum must be positive').optional(),
  }).refine(
    (data) => !data.budgetMin || !data.budgetMax || data.budgetMin <= data.budgetMax,
    {
      message: 'Budget minimum must be less than or equal to maximum',
      path: ['budgetMax'],
    }
  )
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    riskAppetite: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    preferredIndustries: z.array(z.string()).optional(),
    budgetMin: z.number().positive().optional(),
    budgetMax: z.number().positive().optional(),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),
});
