"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MatchService = void 0;
const db_1 = __importDefault(require("../config/db"));
const errors_1 = require("../utils/errors");
const cache_1 = require("../utils/cache");
/**
 * Match service for intelligent deal-to-investor matching
 * Handles deal recommendations based on investor profile and preferences
 */
class MatchService {
    /**
     * Get recommended deals for an investor
     * Uses weighted scoring algorithm considering:
     * - Risk match (30%)
     * - Industry match (25%)
     * - Budget compatibility (20%)
     * - ROI attractiveness (15%)
     * - Popularity/traction (10%)
     */
    static async getRecommendedDeals(investorId, limit = 20) {
        const cacheKey = cache_1.CacheKey.RECOMMENDED_DEALS + investorId;
        const cached = cache_1.cacheManager.get(cacheKey);
        if (cached)
            return cached;
        const investorProfile = await db_1.default.investorProfile.findUnique({
            where: { userId: investorId },
        });
        if (!investorProfile) {
            throw new errors_1.AppError('Investor profile not found', errors_1.HttpStatus.NOT_FOUND);
        }
        // Get all active deals
        const deals = await db_1.default.deal.findMany({
            where: {
                isDeleted: false,
                status: { not: 'CLOSED' },
                closingDate: { gt: new Date() },
            },
            include: {
                investments: true,
                interests: true,
            },
        });
        // Calculate match scores
        const dealsWithScores = deals.map((deal) => {
            const score = this.calculateMatchScore(deal, investorProfile);
            return { ...deal, matchScore: score };
        });
        // Sort by match score and return top matches
        const recommended = dealsWithScores
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, limit)
            .map((deal) => ({
            ...deal,
            tags: JSON.parse(deal.tags),
        }));
        cache_1.cacheManager.set(cacheKey, recommended);
        return recommended;
    }
    /**
     * Get similar deals based on a given deal
     */
    static async getSimilarDeals(dealId, limit = 10) {
        const baseDeal = await db_1.default.deal.findUnique({
            where: { id: dealId },
        });
        if (!baseDeal) {
            throw new errors_1.AppError('Deal not found', errors_1.HttpStatus.NOT_FOUND);
        }
        // Find deals with similar characteristics
        const similarDeals = await db_1.default.deal.findMany({
            where: {
                id: { not: dealId },
                isDeleted: false,
                industry: baseDeal.industry,
                riskLevel: baseDeal.riskLevel,
            },
            take: limit,
        });
        return similarDeals.map((deal) => ({
            ...deal,
            tags: JSON.parse(deal.tags),
        }));
    }
    /**
     * Calculate compatibility score between investor and deal
     */
    static calculateMatchScore(deal, investorProfile) {
        let score = 0;
        // 1. Risk Match (30%)
        const riskMatch = this.calculateRiskMatch(deal.riskLevel, investorProfile.riskAppetite);
        score += riskMatch * 0.3;
        // 2. Industry Match (25%)
        const preferredIndustries = JSON.parse(investorProfile.preferredIndustries || '[]');
        const industryMatch = preferredIndustries.length > 0 && preferredIndustries.includes(deal.industry) ? 100 : 40;
        score += industryMatch * 0.25;
        // 3. Budget Compatibility (20%)
        const budgetMatch = deal.minInvestment >= investorProfile.budgetMin && deal.minInvestment <= investorProfile.budgetMax ? 100 : 50;
        score += budgetMatch * 0.2;
        // 4. ROI Attractiveness (15%)
        const roiScore = Math.min(deal.expectedROI * 2, 100); // Normalize to 100
        score += roiScore * 0.15;
        // 5. Popularity (10%) - deals with more funding traction
        const populationRatio = (deal.currentRaisedAmount / deal.targetAmount) * 100;
        const popularityScore = Math.min(populationRatio, 100);
        score += popularityScore * 0.1;
        return Math.round(score);
    }
    /**
     * Calculate risk match score
     */
    static calculateRiskMatch(dealRisk, investorAppetite) {
        const riskLevels = { LOW: 1, MEDIUM: 2, HIGH: 3 };
        const dealRiskValue = riskLevels[dealRisk] || 2;
        const investorRiskValue = riskLevels[investorAppetite] || 2;
        // Perfect match gets 100, slight difference gets 80, large difference gets 40
        const diff = Math.abs(dealRiskValue - investorRiskValue);
        if (diff === 0)
            return 100;
        if (diff === 1)
            return 80;
        return 40;
    }
    /**
     * Get investor recommendations based on their investment history
     */
    static async getPersonalizedRecommendations(investorId, limit = 20) {
        // Get investor's past investments
        const pastInvestments = await db_1.default.investment.findMany({
            where: { investorId },
            include: { deal: true },
        });
        if (pastInvestments.length === 0) {
            // If no history, return deals based on investor profile
            return this.getRecommendedDeals(investorId, limit);
        }
        // Analyze past investments to find patterns
        const investorProfile = await db_1.default.investorProfile.findUnique({
            where: { userId: investorId },
        });
        if (!investorProfile) {
            throw new errors_1.AppError('Investor profile not found', errors_1.HttpStatus.NOT_FOUND);
        }
        // Get industries from past investments
        const investedIndustries = new Set(pastInvestments.map((inv) => inv.deal.industry));
        const avgROI = pastInvestments.reduce((sum, inv) => sum + inv.deal.expectedROI, 0) / pastInvestments.length;
        // Find deals similar to past investments
        const allDeals = await db_1.default.deal.findMany({
            where: {
                isDeleted: false,
                status: { not: 'CLOSED' },
                closingDate: { gt: new Date() },
            },
        });
        const recommendations = allDeals
            .filter((deal) => !pastInvestments.find((inv) => inv.dealId === deal.id)) // Exclude already invested deals
            .map((deal) => {
            let score = 0;
            // Bonus if in same industry as past investments
            if (investedIndustries.has(deal.industry))
                score += 20;
            // Bonus if ROI is similar to average ROI
            const roiDiff = Math.abs(deal.expectedROI - avgROI);
            score += Math.max(0, 20 - roiDiff);
            // Add base match score
            score += this.calculateMatchScore(deal, investorProfile);
            return { ...deal, matchScore: score };
        })
            .sort((a, b) => b.matchScore - a.matchScore)
            .slice(0, limit);
        return recommendations.map((deal) => ({
            ...deal,
            tags: JSON.parse(deal.tags),
        }));
    }
    /**
     * Get portfolio diversification recommendations
     */
    static async getDiversificationRecommendations(investorId, limit = 10) {
        // Get investor's current portfolio
        const investments = await db_1.default.investment.findMany({
            where: { investorId },
            include: { deal: true },
        });
        if (investments.length === 0) {
            return this.getRecommendedDeals(investorId, limit);
        }
        // Analyze industry distribution
        const industryDistribution = {};
        investments.forEach((inv) => {
            industryDistribution[inv.deal.industry] = (industryDistribution[inv.deal.industry] || 0) + 1;
        });
        // Find underrepresented industries
        const allDeals = await db_1.default.deal.findMany({
            where: {
                isDeleted: false,
                status: { not: 'CLOSED' },
                closingDate: { gt: new Date() },
            },
        });
        const investedIndustries = new Set(investments.map((inv) => inv.deal.industry));
        const underrepresentedDeals = allDeals.filter((deal) => !investedIndustries.has(deal.industry));
        return underrepresentedDeals.slice(0, limit).map((deal) => ({
            ...deal,
            tags: JSON.parse(deal.tags),
            diversificationBonus: 'Invest in a new industry',
        }));
    }
}
exports.MatchService = MatchService;
//# sourceMappingURL=matchService.js.map