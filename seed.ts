import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Corporate Users
  const corporates = await Promise.all([
    prisma.user.upsert({
      where: { email: 'techcorp@nexus.com' },
      update: {},
      create: {
        email: 'techcorp@nexus.com',
        password: hashedPassword,
        firstName: 'Tech',
        lastName: 'Corp',
        role: 'CORPORATE',
      },
    }),
    prisma.user.upsert({
      where: { email: 'finance@nexus.com' },
      update: {},
      create: {
        email: 'finance@nexus.com',
        password: hashedPassword,
        firstName: 'Finance',
        lastName: 'Corp',
        role: 'CORPORATE',
      },
    }),
    prisma.user.upsert({
      where: { email: 'healthcorp@nexus.com' },
      update: {},
      create: {
        email: 'healthcorp@nexus.com',
        password: hashedPassword,
        firstName: 'Health',
        lastName: 'Corp',
        role: 'CORPORATE',
      },
    }),
  ]);

  // Create Investor Users
  const investors = await Promise.all([
    prisma.user.upsert({
      where: { email: 'investor1@nexus.com' },
      update: {},
      create: {
        email: 'investor1@nexus.com',
        password: hashedPassword,
        firstName: 'Alice',
        lastName: 'Investor',
        role: 'INVESTOR',
        investorProfile: {
          create: {
            riskAppetite: 'HIGH',
            preferredIndustries: JSON.stringify(['Tech', 'AI', 'Startup']),
            budgetMin: 5000,
            budgetMax: 100000,
          },
        },
      },
    }),
    prisma.user.upsert({
      where: { email: 'investor2@nexus.com' },
      update: {},
      create: {
        email: 'investor2@nexus.com',
        password: hashedPassword,
        firstName: 'Bob',
        lastName: 'Investor',
        role: 'INVESTOR',
        investorProfile: {
          create: {
            riskAppetite: 'MEDIUM',
            preferredIndustries: JSON.stringify(['Finance', 'Healthcare', 'Energy']),
            budgetMin: 10000,
            budgetMax: 200000,
          },
        },
      },
    }),
    prisma.user.upsert({
      where: { email: 'investor3@nexus.com' },
      update: {},
      create: {
        email: 'investor3@nexus.com',
        password: hashedPassword,
        firstName: 'Carol',
        lastName: 'Investor',
        role: 'INVESTOR',
        investorProfile: {
          create: {
            riskAppetite: 'LOW',
            preferredIndustries: JSON.stringify(['Real Estate', 'Finance', 'Utilities']),
            budgetMin: 50000,
            budgetMax: 500000,
          },
        },
      },
    }),
  ]);

  // Create Deals
  const deals = await Promise.all([
    prisma.deal.create({
      data: {
        companyName: 'TechNova AI',
        industry: 'Tech',
        investmentRequired: 500000,
        expectedROI: 35,
        riskLevel: 'HIGH',
        description:
          'Revolutionary AI platform for autonomous systems. Building the next generation of intelligent machines.',
        minInvestment: 10000,
        maxInvestment: 100000,
        targetAmount: 500000,
        currentRaisedAmount: 150000,
        closingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        tags: JSON.stringify(['AI', 'Machine Learning', 'Autonomous', 'Series A']),
        riskScore: 75,
        corporateId: corporates[0].id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: 'FinSecure',
        industry: 'Finance',
        investmentRequired: 2000000,
        expectedROI: 18,
        riskLevel: 'MEDIUM',
        description: 'Enterprise blockchain security solutions for financial institutions.',
        minInvestment: 50000,
        maxInvestment: 500000,
        targetAmount: 2000000,
        currentRaisedAmount: 800000,
        closingDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        tags: JSON.stringify(['Blockchain', 'Security', 'FinTech', 'Series B']),
        riskScore: 50,
        corporateId: corporates[1].id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: 'HealthBridge',
        industry: 'Healthcare',
        investmentRequired: 1000000,
        expectedROI: 22,
        riskLevel: 'MEDIUM',
        description: 'Digital health platform connecting patients with specialized care providers.',
        minInvestment: 25000,
        maxInvestment: 250000,
        targetAmount: 1000000,
        currentRaisedAmount: 300000,
        closingDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        tags: JSON.stringify(['Healthcare', 'Digital', 'Telemedicine', 'Series A']),
        riskScore: 50,
        corporateId: corporates[2].id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: 'GreenEnergy Solutions',
        industry: 'Energy',
        investmentRequired: 3000000,
        expectedROI: 15,
        riskLevel: 'LOW',
        description: 'Solar power optimization using AI for residential and commercial use.',
        minInvestment: 100000,
        maxInvestment: 1000000,
        targetAmount: 3000000,
        currentRaisedAmount: 1500000,
        closingDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        tags: JSON.stringify(['Renewable', 'Solar', 'Green', 'Series B']),
        riskScore: 35,
        corporateId: corporates[0].id,
      },
    }),
    prisma.deal.create({
      data: {
        companyName: 'CloudScale Inc',
        industry: 'Tech',
        investmentRequired: 800000,
        expectedROI: 28,
        riskLevel: 'HIGH',
        description: 'Next-gen cloud infrastructure for edge computing and IoT applications.',
        minInvestment: 15000,
        maxInvestment: 150000,
        targetAmount: 800000,
        currentRaisedAmount: 200000,
        closingDate: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000),
        tags: JSON.stringify(['Cloud', 'Edge Computing', 'IoT', 'Infrastructure']),
        riskScore: 70,
        corporateId: corporates[1].id,
      },
    }),
  ]);

  // Create Investment Interests
  await Promise.all([
    prisma.investmentInterest.create({
      data: {
        dealId: deals[0].id,
        investorId: investors[0].id,
        amount: 50000,
        status: 'PENDING',
      },
    }),
    prisma.investmentInterest.create({
      data: {
        dealId: deals[1].id,
        investorId: investors[1].id,
        amount: 100000,
        status: 'PENDING',
      },
    }),
    prisma.investmentInterest.create({
      data: {
        dealId: deals[2].id,
        investorId: investors[2].id,
        amount: 200000,
        status: 'PENDING',
      },
    }),
  ]);

  // Create some confirmed Investments
  await Promise.all([
    prisma.investment.create({
      data: {
        dealId: deals[0].id,
        investorId: investors[0].id,
        amount: 50000,
      },
    }),
    prisma.investment.create({
      data: {
        dealId: deals[1].id,
        investorId: investors[1].id,
        amount: 100000,
      },
    }),
  ]);

  // Update investor profiles with investment data
  await Promise.all([
    prisma.investorProfile.update({
      where: { userId: investors[0].id },
      data: {
        totalInvested: 50000,
        dealsCount: 1,
      },
    }),
    prisma.investorProfile.update({
      where: { userId: investors[1].id },
      data: {
        totalInvested: 100000,
        dealsCount: 1,
      },
    }),
  ]);

  // Update deal stats
  await Promise.all([
    prisma.deal.update({
      where: { id: deals[0].id },
      data: {
        interestedCount: 1,
        viewCount: 45,
      },
    }),
    prisma.deal.update({
      where: { id: deals[1].id },
      data: {
        interestedCount: 1,
        viewCount: 78,
      },
    }),
    prisma.deal.update({
      where: { id: deals[2].id },
      data: {
        interestedCount: 1,
        viewCount: 62,
      },
    }),
  ]);

  console.log('✅ Seed data created successfully!');
  console.log('\n📊 Created:');
  console.log(`   - ${corporates.length} corporate users`);
  console.log(`   - ${investors.length} investor users`);
  console.log(`   - ${deals.length} deals`);
  console.log('\n🔑 Test Credentials:');
  console.log('   Corporate: techcorp@nexus.com / password123');
  console.log('   Investor: investor1@nexus.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
