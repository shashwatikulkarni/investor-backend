"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.expressInterestSchema = exports.updateDealSchema = exports.createDealSchema = void 0;
const zod_1 = require("zod");
exports.createDealSchema = zod_1.z.object({
    body: zod_1.z.object({
        companyName: zod_1.z.string().min(1),
        industry: zod_1.z.string().min(1),
        investmentRequired: zod_1.z.number().positive(),
        expectedROI: zod_1.z.number().positive(),
        riskLevel: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH']),
        description: zod_1.z.string().min(10),
        minInvestment: zod_1.z.number().positive(),
        maxInvestment: zod_1.z.number().positive(),
        targetAmount: zod_1.z.number().positive(),
        closingDate: zod_1.z.string().transform((str) => new Date(str)),
        tags: zod_1.z.array(zod_1.z.string()),
    }).refine(data => data.minInvestment <= data.maxInvestment, {
        message: "Min investment cannot be greater than max investment",
        path: ['body', 'minInvestment']
    })
});
exports.updateDealSchema = zod_1.z.object({
    body: zod_1.z.object({
        companyName: zod_1.z.string().min(1).optional(),
        industry: zod_1.z.string().min(1).optional(),
        investmentRequired: zod_1.z.number().positive().optional(),
        expectedROI: zod_1.z.number().positive().optional(),
        riskLevel: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
        description: zod_1.z.string().min(10).optional(),
        minInvestment: zod_1.z.number().positive().optional(),
        maxInvestment: zod_1.z.number().positive().optional(),
        targetAmount: zod_1.z.number().positive().optional(),
        closingDate: zod_1.z.string().transform((str) => new Date(str)).optional(),
        tags: zod_1.z.array(zod_1.z.string()).optional(),
    })
});
exports.expressInterestSchema = zod_1.z.object({
    body: zod_1.z.object({
        amount: zod_1.z.number().positive(),
    })
});
//# sourceMappingURL=dealSchema.js.map