import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { requireUser } from "@/lib/require-user"
import { prisma } from "@/lib/prisma"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()
  const { id } = await params

  const project = await prisma.project.findFirst({ where: { id, userId: user.id } })
  if (!project) return NextResponse.json({ error: "Projeto não encontrado" }, { status: 404 })

  const body = await req.json()
  const { name, clientName, clientSite, niche, offer, focus, status } = body

  const updated = await prisma.project.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(clientName !== undefined && { clientName }),
      ...(clientSite !== undefined && { clientSite: clientSite || null }),
      ...(niche !== undefined && { niche: niche || null }),
      ...(offer !== undefined && { offer }),
      ...(focus !== undefined && { focus }),
      ...(status !== undefined && { status }),
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()
  const { id } = await params

  const project = await prisma.project.findFirst({ where: { id, userId: user.id } })
  if (!project) return NextResponse.json({ error: "Projeto não encontrado" }, { status: 404 })

  await prisma.project.delete({ where: { id } })

  return NextResponse.json({ ok: true })
}
