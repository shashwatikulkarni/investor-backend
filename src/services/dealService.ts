import prisma from '../config/db';
import { AppError, HttpStatus } from '../utils/errors';
import { cacheManager, CacheKey } from '../utils/cache';

interface CreateDealInput {
  companyName: string;
  industry: string;
  investmentRequired: number;
  expectedROI: number;
  riskLevel: string;
  description: string;
  minInvestment: number;
  maxInvestment: number;
  targetAmount: number;
  closingDate: Date;
  tags: string[];
}

interface DealFilterInput {
  minROI?: number;
  maxRisk?: string;
  industry?: string;
  minSize?: number;
  maxSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export class DealService {
  /**
   * Create a new deal
   */
  static async createDeal(corporateId: number, data: CreateDealInput) {
    // Calculate risk score (0-100)
    const riskScore = this.calculateRiskScore(data.riskLevel, data.expectedROI);

    const deal = await prisma.deal.create({
      data: {
        ...data,
        tags: JSON.stringify(data.tags),
        riskScore,
        corporateId,
      },
    });

    // Invalidate relevant caches
    cacheManager.invalidateDealCache(deal.id);

    return {
      ...deal,
      tags: JSON.parse(deal.tags),
    };
  }

  /**
   * Update deal
   */
  static async updateDeal(
    dealId: number,
    corporateId: number,
    data: Partial<CreateDealInput> & { currentRaisedAmount?: number }
  ) {
    const deal = await prisma.deal.findUnique({ where: { id: dealId } });
    if (!deal) throw new AppError('Deal not found', HttpStatus.NOT_FOUND);
    if (deal.corporateId !== corporateId) {
      throw new AppError('Unauthorized to update this deal', HttpStatus.FORBIDDEN);
    }

    const updateData: any = { ...data };
    if (data.tags) {
      updateData.tags = JSON.stringify(data.tags);
    }
    if (data.riskLevel || data.expectedROI) {
      updateData.riskScore = this.calculateRiskScore(
        data.riskLevel || deal.riskLevel,
        data.expectedROI || deal.expectedROI
      );
    }

    // Update deal status if needed
    if (data.currentRaisedAmount !== undefined) {
      updateData.status = this.calculateDealStatus(data.currentRaisedAmount, deal.targetAmount, deal.closingDate);
    }

    const updatedDeal = await prisma.deal.update({
      where: { id: dealId },
      data: updateData,
    });

    cacheManager.invalidateDealCache(dealId);
    return {
      ...updatedDeal,
      tags: JSON.parse(updatedDeal.tags),
    };
  }

  /**
   * Soft delete deal
   */
  static async softDeleteDeal(dealId: number, corporateId: number) {
    const deal = await prisma.deal.findUnique({ where: { id: dealId } });
    if (!deal) throw new AppError('Deal not found', HttpStatus.NOT_FOUND);
    if (deal.corporateId !== corporateId) {
      throw new AppError('Unauthorized to delete this deal', HttpStatus.FORBIDDEN);
    }

    await prisma.deal.update({
      where: { id: dealId },
      data: { isDeleted: true },
    });

    cacheManager.invalidateDealCache(dealId);
    return { message: 'Deal deleted successfully' };
  }

  /**
   * Get deals with filters and pagination
   */
  static async getDeals(filters: DealFilterInput) {
    const { minROI, maxRisk, industry, minSize, maxSize, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 20 } = filters;

    // Build cache key
    const cacheKey = CacheKey.DEALS_LIST + JSON.stringify(filters);
    const cachedDeals = cacheManager.get(cacheKey);
    if (cachedDeals) return cachedDeals;

    const where: any = { isDeleted: false };

    if (minROI) where.expectedROI = { gte: minROI };
    if (maxRisk) where.riskLevel = maxRisk;
    if (industry) where.industry = industry;
    if (minSize) where.targetAmount = { gte: minSize };
    if (maxSize) where.targetAmount = { lte: maxSize };

    const orderBy: any = {};
    if (sortBy === 'roi') orderBy.expectedROI = sortOrder;
    else if (sortBy === 'popularity') orderBy.currentRaisedAmount = sortOrder;
    else if (sortBy === 'closingDate') orderBy.closingDate = sortOrder;
    else orderBy.createdAt = sortOrder;

    const skip = (page - 1) * limit;

    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          companyName: true,
          industry: true,
          expectedROI: true,
          riskLevel: true,
          status: true,
          targetAmount: true,
          currentRaisedAmount: true,
          closingDate: true,
          tags: true,
          viewCount: true,
          interestedCount: true,
        },
      }),
      prisma.deal.count({ where }),
    ]);

    const result = {
      data: deals.map((deal) => ({
        ...deal,
        tags: JSON.parse(deal.tags),
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };

    cacheManager.set(cacheKey, result);
    return result;
  }

  /**
   * Get deal by ID with incremented view count
   */
  static async getDealById(dealId: number) {
    const cacheKey = CacheKey.DEAL_BY_ID + dealId;
    const cachedDeal = cacheManager.get(cacheKey);
    if (cachedDeal) return cachedDeal;

    const deal = await prisma.deal.findFirst({
      where: { id: dealId, isDeleted: false },
      include: {
        corporate: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        investments: {
          select: { id: true, amount: true, createdAt: true },
        },
        interests: {
          select: { id: true, amount: true, status: true, createdAt: true },
        },
      },
    });

    if (!deal) throw new AppError('Deal not found', HttpStatus.NOT_FOUND);

    // Increment view count
    await prisma.deal.update({
      where: { id: dealId },
      data: { viewCount: { increment: 1 } },
    });

    const result = {
      ...deal,
      tags: JSON.parse(deal.tags),
    };

    cacheManager.set(cacheKey, result);
    return result;
  }

  /**
   * Smart deal matching algorithm
   * Returns deals recommended for an investor based on their profile
   */
  static async getRecommendedDeals(investorId: number, limit: number = 20) {
    const cacheKey = CacheKey.RECOMMENDED_DEALS + investorId;
    const cachedDeals = cacheManager.get(cacheKey);
    if (cachedDeals) return cachedDeals;

    // Get investor profile
    const investorProfile = await prisma.investorProfile.findUnique({
      where: { userId: investorId },
    });

    if (!investorProfile) {
      throw new AppError('Investor profile not found', HttpStatus.NOT_FOUND);
    }

    // Get all active deals
    const deals = await prisma.deal.findMany({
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

    // Sort by match score
    const recommended = dealsWithScores
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit)
      .map((deal) => ({
        ...deal,
        tags: JSON.parse(deal.tags),
      }));

    cacheManager.set(cacheKey, recommended);
    return recommended;
  }

  /**
   * Express interest in a deal
   */
  static async expressInterest(dealId: number, investorId: number, amount: number) {
    return await prisma.$transaction(async (tx) => {
      // Check for existing interest
      const existingInterest = await tx.investmentInterest.findUnique({
        where: {
          dealId_investorId: { dealId, investorId },
        },
      });

      if (existingInterest) {
        throw new AppError('You have already expressed interest in this deal', HttpStatus.CONFLICT);
      }

      const deal = await tx.deal.findUnique({ where: { id: dealId } });
      if (!deal || deal.isDeleted) throw new AppError('Deal not found', HttpStatus.NOT_FOUND);
      if (deal.status === 'CLOSED') throw new AppError('Deal is already closed', HttpStatus.BAD_REQUEST);
      if (new Date() > new Date(deal.closingDate)) {
        throw new AppError('Deal closing date has passed', HttpStatus.BAD_REQUEST);
      }

      if (amount < deal.minInvestment || amount > deal.maxInvestment) {
        throw new AppError(
          `Investment must be between ${deal.minInvestment} and ${deal.maxInvestment}`,
          HttpStatus.BAD_REQUEST
        );
      }

      const remainingSpace = deal.targetAmount - deal.currentRaisedAmount;
      if (amount > remainingSpace) {
        throw new AppError(
          `Investment exceeds remaining space. Only ${remainingSpace} left.`,
          HttpStatus.BAD_REQUEST
        );
      }

      // Create interest record
      const interest = await tx.investmentInterest.create({
        data: { dealId, investorId, amount, status: 'PENDING' },
      });

      // Update deal interested count
      await tx.deal.update({
        where: { id: dealId },
        data: { interestedCount: { increment: 1 } },
      });

      cacheManager.invalidateDealCache(dealId);
      return interest;
    });
  }

  /**
   * Approve investment (corporate action)
   */
  static async approveInvestment(interestId: number, corporateId: number) {
    return await prisma.$transaction(async (tx) => {
      const interest = await tx.investmentInterest.findUnique({
        where: { id: interestId },
        include: { deal: true },
      });

      if (!interest) throw new AppError('Interest not found', HttpStatus.NOT_FOUND);
      if (interest.deal.corporateId !== corporateId) {
        throw new AppError('Unauthorized', HttpStatus.FORBIDDEN);
      }

      // Check if already invested
      const existingInvestment = await tx.investment.findFirst({
        where: { dealId: interest.dealId, investorId: interest.investorId },
      });

      if (existingInvestment) {
        throw new AppError('Investment already exists for this investor', HttpStatus.CONFLICT);
      }

      const deal = interest.deal;
      const newRaisedAmount = deal.currentRaisedAmount + interest.amount;

      // Create investment record
      const investment = await tx.investment.create({
        data: {
          dealId: interest.dealId,
          investorId: interest.investorId,
          amount: interest.amount,
        },
      });

      // Update deal
      const newStatus = this.calculateDealStatus(newRaisedAmount, deal.targetAmount, deal.closingDate);
      await tx.deal.update({
        where: { id: interest.dealId },
        data: {
          currentRaisedAmount: newRaisedAmount,
          status: newStatus,
        },
      });

      // Update investor profile
      await tx.investorProfile.update({
        where: { userId: interest.investorId },
        data: {
          totalInvested: { increment: interest.amount },
          dealsCount: { increment: 1 },
        },
      });

      // Update interest status
      await tx.investmentInterest.update({
        where: { id: interestId },
        data: { status: 'APPROVED' },
      });

      cacheManager.invalidateDealCache(interest.dealId);
      return investment;
    });
  }

  /**
   * Reject investment (corporate action)
   */
  static async rejectInvestment(interestId: number, corporateId: number) {
    const interest = await prisma.investmentInterest.findUnique({
      where: { id: interestId },
      include: { deal: true },
    });

    if (!interest) throw new AppError('Interest not found', HttpStatus.NOT_FOUND);
    if (interest.deal.corporateId !== corporateId) {
      throw new AppError('Unauthorized', HttpStatus.FORBIDDEN);
    }

    const updated = await prisma.investmentInterest.update({
      where: { id: interestId },
      data: { status: 'REJECTED' },
    });

    cacheManager.invalidateDealCache(interest.dealId);
    return updated;
  }

  /**
   * Calculate risk score based on risk level and ROI
   */
  private static calculateRiskScore(riskLevel: string, expectedROI: number): number {
    const baseRiskScores: { [key: string]: number } = {
      LOW: 25,
      MEDIUM: 50,
      HIGH: 75,
    };

    const baseScore = baseRiskScores[riskLevel] || 50;
    const roiFactor = Math.min(expectedROI / 2, 25); // ROI can add up to 25 points

    return Math.min(baseScore + roiFactor, 100);
  }

  /**
   * Calculate deal status based on raised amount and closing date
   */
  private static calculateDealStatus(
    currentRaisedAmount: number,
    targetAmount: number,
    closingDate: Date
  ): string {
    if (new Date() > new Date(closingDate)) return 'EXPIRED';
    if (currentRaisedAmount >= targetAmount) return 'CLOSED';
    if (currentRaisedAmount > 0) return 'PARTIALLY_FILLED';
    return 'OPEN';
  }

  /**
   * Calculate match score for an investor and deal
   * Scoring factors:
   * - Risk match (30%): investor risk appetite vs deal risk level
   * - Industry match (25%): preferred industries
   * - Budget compatibility (20%): investment in investor's budget range
   * - ROI attractiveness (15%): expected ROI
   * - Popularity (10%): current raised amount / target amount ratio
   */
  private static calculateMatchScore(deal: any, investorProfile: any): number {
    let score = 0;

    // 1. Risk Match (30%)
    const riskMatch = this.calculateRiskMatch(deal.riskLevel, investorProfile.riskAppetite);
    score += riskMatch * 0.3;

    // 2. Industry Match (25%)
    const preferredIndustries = JSON.parse(investorProfile.preferredIndustries || '[]');
    const industryMatch = preferredIndustries.length > 0 && preferredIndustries.includes(deal.industry) ? 100 : 40;
    score += industryMatch * 0.25;

    // 3. Budget Compatibility (20%)
    const budgetMatch =
      deal.minInvestment >= investorProfile.budgetMin && deal.minInvestment <= investorProfile.budgetMax ? 100 : 50;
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
   * Calculate risk match score between investor appetite and deal risk
   */
  private static calculateRiskMatch(dealRisk: string, investorAppetite: string): number {
    const riskLevels: { [key: string]: number } = { LOW: 1, MEDIUM: 2, HIGH: 3 };
    const dealRiskValue = riskLevels[dealRisk] || 2;
    const investorRiskValue = riskLevels[investorAppetite] || 2;

    // Perfect match gets 100, slight difference gets 80, large difference gets 40
    const diff = Math.abs(dealRiskValue - investorRiskValue);
    if (diff === 0) return 100;
    if (diff === 1) return 80;
    return 40;
  }
}
