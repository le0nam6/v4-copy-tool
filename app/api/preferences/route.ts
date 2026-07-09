import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { requireUser } from "@/lib/require-user"
import { checkRateLimit } from "@/lib/rate-limit"
import { addPreference, listPreferences } from "@/lib/rag"

export async function GET(req: Request) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get("projectId")
  const preferences = await listPreferences(user.id, projectId)
  return NextResponse.json(preferences)
}

export async function POST(req: Request) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth

  const limited = checkRateLimit(`prefs:${auth.email}`, { limit: 30, windowMs: 60_000 })
  if (limited) return limited

  const user = await getSystemUser()
  const { content, projectId } = await req.json()

  if (!content || typeof content !== "string" || !content.trim()) {
    return NextResponse.json({ error: "Conteúdo é obrigatório" }, { status: 400 })
  }

  try {
    const preference = await addPreference(user.id, content.trim(), projectId ?? null)
    return NextResponse.json(preference, { status: 201 })
  } catch (err) {
    console.error("[preferences] erro ao salvar:", err)
    return NextResponse.json({ error: "Erro ao salvar preferência (verifique a chave da Voyage AI)" }, { status: 500 })
  }
}
