import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const { status, feedback } = await req.json()

  const validStatuses = ["DRAFT", "PENDING_APPROVAL", "APPROVED", "REJECTED"]
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Status inválido" }, { status: 400 })
  }

  // Coordinators and Admins can approve/reject; Account Managers can only move to PENDING_APPROVAL
  const isApprover = session.user.role === "COORDINATOR" || session.user.role === "ADMIN"
  if ((status === "APPROVED" || status === "REJECTED") && !isApprover) {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 })
  }

  const copy = await prisma.copy.update({
    where: { id },
    data: { status, feedback: feedback ?? null },
  })

  return NextResponse.json(copy)
}
