import { PrismaClient } from "@prisma/client";

/**
 * Checks whether an error is a transient database connection/network drop
 * (e.g., P1001 Can't reach database server, P1002 Timeout, P1017 Server closed connection, P2024 Pool timeout)
 */
export function isTransientPrismaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; message?: string };
  const code = err.code || "";
  const msg = (err.message || "").toLowerCase();

  return (
    code === "P1001" || // Can't reach database server
    code === "P1002" || // Database server reached but timed out
    code === "P1008" || // Operations timed out
    code === "P1017" || // Server closed the connection
    code === "P2024" || // Timed out fetching a new connection from the connection pool
    msg.includes("connection pool") ||
    msg.includes("pool timeout") ||
    msg.includes("timed out fetching a new connection") ||
    msg.includes("can't reach database server") ||
    msg.includes("server has closed the connection") ||
    msg.includes("econnreset") ||
    msg.includes("connectionreset") ||
    msg.includes("forcibly closed by the remote host") ||
    msg.includes("etimedout") ||
    msg.includes("client was closed")
  );
}

/**
 * Executes a Prisma query or operation with exponential backoff retries for transient connection drops.
 */
export async function withPrismaRetry<T>(
  operation: () => Promise<T>,
  retries = 2,
  delayMs = 450
): Promise<T> {
  try {
    return await operation();
  } catch (error: unknown) {
    const err = error as { code?: string; message?: string };
    // For connection pool timeout (P2024), limit retry to 1 with quick backoff to avoid freezing the request
    const effectiveRetries = err?.code === "P2024" ? Math.min(retries, 1) : retries;

    if (effectiveRetries > 0 && isTransientPrismaError(error)) {
      console.warn(
        `[PrismaRetry] Transient DB connection failure (${err.code || "network"}). Retrying in ${delayMs}ms... (${effectiveRetries} attempts left)`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return withPrismaRetry(operation, effectiveRetries - 1, delayMs * 1.5);
    }
    throw error;
  }
}

function createPrismaClient() {
  const baseClient = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  const extendedClient = baseClient.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          return withPrismaRetry(() => query(args));
        },
      },
    },
  });

  if (typeof window !== "undefined") {
    // Defensive stub if somehow bundled into client side: prevents module evaluation crash
    return new Proxy({} as typeof extendedClient, {
      get() {
        throw new Error(
          "PrismaClient cannot be executed in the browser environment. Move database operations to Server Components, Route Handlers, or Server Actions."
        );
      },
    });
  }

  return extendedClient;
}

type ExtendedPrismaClient = ReturnType<typeof createPrismaClient>;

const globalForPrisma = globalThis as unknown as { prisma: ExtendedPrismaClient | undefined };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
