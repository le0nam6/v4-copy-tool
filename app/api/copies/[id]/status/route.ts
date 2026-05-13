import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { status, feedback } = await req.json()

  const validStatuses = ["DRAFT", "PENDING_APPROVAL", "APPROVED", "REJECTED"]
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 })
  }

  const copy = await prisma.copy.update({
    where: { id },
    data: { status, feedback: feedback ?? null },
  })

  return NextResponse.json(copy)
}
