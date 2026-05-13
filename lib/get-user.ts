import { prisma } from "@/lib/prisma"
import { hash } from "bcryptjs"

const SYSTEM_USER_EMAIL = "admin@v4company.com"

// Cache simples em memória (reiniciado a cada cold start)
let cachedUser: { id: string; name: string; email: string; role: string } | null = null

export async function getSystemUser() {
  if (cachedUser) return cachedUser

  const user = await prisma.user.upsert({
    where: { email: SYSTEM_USER_EMAIL },
    update: {},
    create: {
      name: "V4 Admin",
      email: SYSTEM_USER_EMAIL,
      password: await hash("v4company2024!", 10),
      role: "ADMIN",
    },
  })

  cachedUser = { id: user.id, name: user.name, email: user.email, role: user.role }
  return cachedUser
}
