import { z } from 'zod';

export const createDealSchema = z.object({
  body: z.object({
    companyName: z.string().min(1),
    industry: z.string().min(1),
    investmentRequired: z.number().positive(),
    expectedROI: z.number().positive(),
    riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
    description: z.string().min(10),
    minInvestment: z.number().positive(),
    maxInvestment: z.number().positive(),
    targetAmount: z.number().positive(),
    closingDate: z.string().transform((str) => new Date(str)),
    tags: z.array(z.string()),
  }).refine(data => data.minInvestment <= data.maxInvestment, {
    message: "Min investment cannot be greater than max investment",
    path: ['body', 'minInvestment']
  })
});

export const updateDealSchema = z.object({
  body: z.object({
    companyName: z.string().min(1).optional(),
    industry: z.string().min(1).optional(),
    investmentRequired: z.number().positive().optional(),
    expectedROI: z.number().positive().optional(),
    riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    description: z.string().min(10).optional(),
    minInvestment: z.number().positive().optional(),
    maxInvestment: z.number().positive().optional(),
    targetAmount: z.number().positive().optional(),
    closingDate: z.string().transform((str) => new Date(str)).optional(),
    tags: z.array(z.string()).optional(),
  })
});

export const expressInterestSchema = z.object({
  body: z.object({
    amount: z.number().positive(),
  })
});
