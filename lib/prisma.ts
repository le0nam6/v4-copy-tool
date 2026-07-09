import { PrismaClient } from "@/lib/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

function createPrismaClient() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Neon usa certificados de CA pública (Let's Encrypt) — valida a cadeia
    // completa contra o bundle padrão do sistema (protege contra MITM).
    ssl: { rejectUnauthorized: true },
  })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter, log: ["error"] })
}

const globalForPrisma = globalThis as unknown as { prisma: ReturnType<typeof createPrismaClient> }

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
