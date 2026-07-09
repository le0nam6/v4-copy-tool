import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/require-user"
import { getSystemUser } from "@/lib/get-user"

type CopyOption = { content: string; score: number; reasoning: string }

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()

  const { id } = await params
  const { optionIndex, content } = await req.json()

  if (typeof optionIndex !== "number" || typeof content !== "string") {
    return NextResponse.json({ error: "optionIndex e content são obrigatórios" }, { status: 400 })
  }

  const copy = await prisma.copy.findFirst({ where: { id, project: { userId: user.id } } })
  if (!copy) return NextResponse.json({ error: "Copy não encontrada" }, { status: 404 })

  const options: CopyOption[] = JSON.parse(copy.options)
  if (!options[optionIndex]) {
    return NextResponse.json({ error: "Opção não encontrada" }, { status: 400 })
  }

  options[optionIndex] = { ...options[optionIndex], content }

  const updated = await prisma.copy.update({
    where: { id },
    data: { options: JSON.stringify(options) },
    include: { user: { select: { name: true } } },
  })

  return NextResponse.json(updated)
}
