import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/require-user"
import { getSystemUser } from "@/lib/get-user"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()

  const { id } = await params
  const { status, feedback } = await req.json()

  const validStatuses = ["DRAFT", "PENDING_APPROVAL", "APPROVED", "REJECTED"]
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 })
  }

  // Escopo por dono: só copies de projetos do próprio usuário
  const existing = await prisma.copy.findFirst({
    where: { id, project: { userId: user.id } },
    select: { id: true },
  })
  if (!existing) return NextResponse.json({ error: "Copy não encontrada" }, { status: 404 })

  const copy = await prisma.copy.update({
    where: { id },
    data: { status, feedback: feedback ?? null },
  })

  return NextResponse.json(copy)
}
