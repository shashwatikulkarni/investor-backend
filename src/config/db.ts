import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

// PrismaClient with MongoDB provider connects natively via DATABASE_URL.
// Driver Adapters are NOT supported for MongoDB — no adapter needed.
const prisma = global.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;

export default prisma;
