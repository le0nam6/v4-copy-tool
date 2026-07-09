import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export type AuthedUser = { id: string; email: string; role: string }

/**
 * Exige uma sessão autenticada (login Google @v4company.com).
 * Retorna o usuário da sessão OU uma resposta 401 pronta para o handler devolver.
 *
 * Uso no início de toda rota:
 *   const auth = await requireUser()
 *   if (auth instanceof NextResponse) return auth
 *   const user = auth
 */
export async function requireUser(): Promise<AuthedUser | NextResponse> {
  const session = await getServerSession(authOptions)
  const id = session?.user?.id
  const email = session?.user?.email

  if (!id || !email) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 })
  }

  return { id, email, role: session.user.role ?? "ACCOUNT_MANAGER" }
}
