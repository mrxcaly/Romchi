import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// `prisma dev`'s embedded local database (used in development) does not reliably
// handle multiple concurrent connections, so the pool is capped to 1 in dev only.
// A real PostgreSQL server in production handles normal pooling fine.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
  max: process.env.NODE_ENV === "production" ? 10 : 1,
});

const basePrisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

function isTransientConnectionError(error: unknown): boolean {
  const err = error as { code?: string; message?: string } | undefined;
  if (err?.code === "P1017" || err?.code === "P1001" || err?.code === "P1008") return true;
  const message = err?.message ?? String(error);
  return /connection|econnreset|econnrefused|closed/i.test(message);
}

const RETRY_ATTEMPTS = 3;

// Retries a query after a transient connection drop (e.g. a brief network
// blip, or a pooled connection recycled mid-request) instead of failing the request.
export const prisma = basePrisma.$extends({
  query: {
    $allModels: {
      async $allOperations({ args, query }) {
        let lastError: unknown;
        for (let attempt = 0; attempt <= RETRY_ATTEMPTS; attempt++) {
          try {
            return await query(args);
          } catch (error) {
            lastError = error;
            if (!isTransientConnectionError(error)) throw error;
            await new Promise((resolve) => setTimeout(resolve, 200 * (attempt + 1)));
          }
        }
        throw lastError;
      },
    },
  },
});

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = basePrisma;
}
