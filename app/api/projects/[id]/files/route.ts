import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSystemUser()
  const { id: projectId } = await params

  const project = await prisma.project.findFirst({ where: { id: projectId, userId: user.id } })
  if (!project) return NextResponse.json({ error: "Projeto não encontrado" }, { status: 404 })

  const formData = await req.formData()
  const created: { id: string; name: string; type: string; createdAt: Date }[] = []

  const csvFile = formData.get("csv") as File | null
  if (csvFile && csvFile.size > 0) {
    const content = await csvFile.text()
    const file = await prisma.projectFile.create({
      data: { name: csvFile.name, type: "CAMPAIGN_CSV", content, projectId },
    })
    created.push(file)
  }

  const transcriptFiles = formData.getAll("transcripts") as File[]
  for (const f of transcriptFiles.slice(0, 10)) {
    if (!f || f.size === 0) continue
    const content = await f.text()
    const file = await prisma.projectFile.create({
      data: { name: f.name, type: "CHECKIN_TRANSCRIPT", content, projectId },
    })
    created.push(file)
  }

  if (created.length === 0) {
    return NextResponse.json({ error: "Nenhum arquivo válido recebido" }, { status: 400 })
  }

  return NextResponse.json(created, { status: 201 })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSystemUser()
  const { id: projectId } = await params
  const { fileId } = await req.json()

  const file = await prisma.projectFile.findFirst({
    where: { id: fileId, projectId, project: { userId: user.id } },
  })
  if (!file) return NextResponse.json({ error: "Arquivo não encontrado" }, { status: 404 })

  await prisma.projectFile.delete({ where: { id: fileId } })
  return NextResponse.json({ ok: true })
}
