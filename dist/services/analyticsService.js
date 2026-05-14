"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const db_1 = __importDefault(require("../config/db"));
const errors_1 = require("../utils/errors");
class AnalyticsService {
    /**
     * Get analytics for a specific deal
     */
    static async getDealAnalytics(dealId) {
        const deal = await db_1.default.deal.findUnique({
            where: { id: dealId },
            include: {
                investments: true,
                interests: true,
            },
        });
        if (!deal) {
            throw new errors_1.AppError('Deal not found', errors_1.HttpStatus.NOT_FOUND);
        }
        const totalInvestors = new Set(deal.investments.map((inv) => inv.investorId)).size;
        const totalRaised = deal.currentRaisedAmount;
        const conversionRate = deal.interestedCount > 0 ? (totalInvestors / deal.interestedCount) * 100 : 0;
        const avgInvestment = totalInvestors > 0 ? totalRaised / totalInvestors : 0;
        const daysActive = Math.floor((new Date().getTime() - new Date(deal.createdAt).getTime()) / (1000 * 60 * 60 * 24));
        return {
            dealId,
            companyName: deal.companyName,
            status: deal.status,
            totalInvestors,
            totalRaised,
            targetAmount: deal.targetAmount,
            fundingPercentage: (totalRaised / deal.targetAmount) * 100,
            conversionRate: Math.round(conversionRate * 100) / 100,
            avgInvestment: Math.round(avgInvestment * 100) / 100,
            interestedCount: deal.interestedCount,
            viewCount: deal.viewCount,
            daysActive,
            createdAt: deal.createdAt,
            closingDate: deal.closingDate,
        };
    }
    /**
     * Get analytics for corporate (all their deals)
     */
    static async getCorporateAnalytics(corporateId) {
        const deals = await db_1.default.deal.findMany({
            where: { corporateId, isDeleted: false },
            include: {
                investments: true,
                interests: true,
            },
        });
        if (deals.length === 0) {
            return {
                corporateId,
                totalDeals: 0,
                activeDeals: 0,
                closedDeals: 0,
                totalFunded: 0,
                totalInvestors: new Set(),
                avgFundingPercentage: 0,
                avgConversionRate: 0,
            };
        }
        let totalFunded = 0;
        let totalInvestors = new Set();
        let avgConversionRate = 0;
        let avgFundingPercentage = 0;
        deals.forEach((deal) => {
            totalFunded += deal.currentRaisedAmount;
            deal.investments.forEach((inv) => totalInvestors.add(inv.investorId));
            const conversionRate = deal.interestedCount > 0 ? (deal.investments.length / deal.interestedCount) * 100 : 0;
            avgConversionRate += conversionRate;
            const fundingPercentage = (deal.currentRaisedAmount / deal.targetAmount) * 100;
            avgFundingPercentage += fundingPercentage;
        });
        return {
            corporateId,
            totalDeals: deals.length,
            activeDeals: deals.filter((d) => d.status !== 'CLOSED' && d.status !== 'EXPIRED').length,
            closedDeals: deals.filter((d) => d.status === 'CLOSED' || d.status === 'EXPIRED').length,
            totalFunded,
            totalInvestors: totalInvestors.size,
            avgFundingPercentage: Math.round((avgFundingPercentage / deals.length) * 100) / 100,
            avgConversionRate: Math.round((avgConversionRate / deals.length) * 100) / 100,
        };
    }
    /**
     * Get investor analytics
     */
    static async getInvestorAnalytics(investorId) {
        const investorProfile = await db_1.default.investorProfile.findUnique({
            where: { userId: investorId },
        });
        if (!investorProfile) {
            throw new errors_1.AppError('Investor profile not found', errors_1.HttpStatus.NOT_FOUND);
        }
        const investments = await db_1.default.investment.findMany({
            where: { investorId },
            include: {
                deal: true,
            },
        });
        const interests = await db_1.default.investmentInterest.findMany({
            where: { investorId },
        });
        const totalInvested = investorProfile.totalInvested;
        const numberOfDeals = investorProfile.dealsCount;
        const conversionRate = interests.length > 0 ? (investments.length / interests.length) * 100 : 0;
        // Get industry breakdown
        const industryBreakdown = {};
        investments.forEach((inv) => {
            industryBreakdown[inv.deal.industry] = (industryBreakdown[inv.deal.industry] || 0) + inv.amount;
        });
        return {
            investorId,
            totalInvested,
            numberOfDeals,
            riskAppetite: investorProfile.riskAppetite,
            conversionRate: Math.round(conversionRate * 100) / 100,
            avgInvestmentPerDeal: numberOfDeals > 0 ? totalInvested / numberOfDeals : 0,
            industryBreakdown,
            recentInvestments: investments.slice(-10),
            interestsPending: interests.filter((i) => i.status === 'PENDING').length,
        };
    }
    /**
     * Get platform-wide analytics
     */
    static async getPlatformAnalytics() {
        const deals = await db_1.default.deal.findMany({
            where: { isDeleted: false },
            include: {
                investments: true,
                interests: true,
            },
        });
        const users = await db_1.default.user.findMany({
            select: { id: true, role: true },
        });
        const totalInvested = deals.reduce((sum, deal) => sum + deal.currentRaisedAmount, 0);
        const allInvestors = new Set(deals.flatMap((d) => d.investments.map((i) => i.investorId)));
        const avgConversionRate = deals.length > 0
            ? deals.reduce((sum, deal) => {
                const rate = deal.interestedCount > 0 ? (deal.investments.length / deal.interestedCount) * 100 : 0;
                return sum + rate;
            }, 0) / deals.length
            : 0;
        return {
            totalDeals: deals.length,
            activeDeals: deals.filter((d) => d.status !== 'CLOSED' && d.status !== 'EXPIRED').length,
            closedDeals: deals.filter((d) => d.status === 'CLOSED' || d.status === 'EXPIRED').length,
            totalInvested,
            totalInvestors: allInvestors.size,
            avgConversionRate: Math.round(avgConversionRate * 100) / 100,
            userBreakdown: {
                investors: users.filter((u) => u.role === 'INVESTOR').length,
                corporates: users.filter((u) => u.role === 'CORPORATE').length,
                admins: users.filter((u) => u.role === 'ADMIN').length,
            },
            topDeals: this.getTopDealsByFunding(deals).slice(0, 5),
            industryBreakdown: this.getIndustryBreakdown(deals),
        };
    }
    /**
     * Get trends over time
     */
    static async getTrendAnalytics(days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const investments = await db_1.default.investment.findMany({
            where: {
                createdAt: { gte: startDate },
            },
            include: {
                deal: true,
            },
        });
        // Group by date
        const dailyData = {};
        investments.forEach((inv) => {
            const date = new Date(inv.createdAt).toISOString().split('T')[0];
            if (!dailyData[date]) {
                dailyData[date] = { count: 0, amount: 0 };
            }
            dailyData[date].count += 1;
            dailyData[date].amount += inv.amount;
        });
        return {
            period: `Last ${days} days`,
            startDate,
            endDate: new Date(),
            dailyData,
            summary: {
                totalInvestments: investments.length,
                totalAmount: investments.reduce((sum, inv) => sum + inv.amount, 0),
                avgInvestmentPerDay: investments.length > 0 ? investments.length / days : 0,
            },
        };
    }
    /**
     * Helper: Get top deals by funding
     */
    static getTopDealsByFunding(deals) {
        return deals
            .map((deal) => ({
            id: deal.id,
            companyName: deal.companyName,
            industry: deal.industry,
            funded: deal.currentRaisedAmount,
            target: deal.targetAmount,
            percentage: (deal.currentRaisedAmount / deal.targetAmount) * 100,
        }))
            .sort((a, b) => b.percentage - a.percentage);
    }
    /**
     * Helper: Get industry breakdown
     */
    static getIndustryBreakdown(deals) {
        const breakdown = {};
        deals.forEach((deal) => {
            if (!breakdown[deal.industry]) {
                breakdown[deal.industry] = { count: 0, funded: 0 };
            }
            breakdown[deal.industry].count += 1;
            breakdown[deal.industry].funded += deal.currentRaisedAmount;
        });
        return breakdown;
    }
}
exports.AnalyticsService = AnalyticsService;
//# sourceMappingURL=analyticsService.js.map