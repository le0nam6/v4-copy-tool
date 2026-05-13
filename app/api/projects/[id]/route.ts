import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSystemUser()
  const { id } = await params

  const project = await prisma.project.findFirst({
    where: { id, userId: user.id },
  })
  if (!project) return NextResponse.json({ error: "Projeto não encontrado" }, { status: 404 })

  await prisma.project.delete({ where: { id } })

  return NextResponse.json({ ok: true })
}
