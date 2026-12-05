import { PrismaClient } from "@prisma/client";

type PrismaGlobal = typeof globalThis & { onCallPrisma?: PrismaClient };
const globalForPrisma = globalThis as PrismaGlobal;

export const prisma = globalForPrisma.onCallPrisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.onCallPrisma = prisma;
