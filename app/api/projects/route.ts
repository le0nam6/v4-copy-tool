import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { requireUser } from "@/lib/require-user"
import { prisma } from "@/lib/prisma"
import { validateUpload, MAX_TRANSCRIPTS } from "@/lib/upload-limits"

export async function GET() {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { copies: true } } },
  })
  return NextResponse.json(projects)
}

export async function POST(req: Request) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()

  try {
    const formData = await req.formData()
    const name = formData.get("name") as string
    const clientName = formData.get("clientName") as string
    const clientSite = (formData.get("clientSite") as string) || undefined
    const niche = (formData.get("niche") as string) || undefined
    const focus = formData.get("focus") as string
    const focusExtra = (formData.get("focusExtra") as string) || ""
    const offer = formData.get("offer") as string

    if (!name?.trim() || !clientName?.trim() || !focus?.trim() || !offer?.trim()) {
      return NextResponse.json({ error: "Campos obrigatórios ausentes" }, { status: 400 })
    }

    const focusFull = focusExtra ? `${focus}\n\nDetalhes: ${focusExtra}` : focus

    // Valida uploads ANTES de criar o projeto
    const csvFile = formData.get("csv") as File | null
    if (csvFile && csvFile.size > 0) {
      const err = validateUpload(csvFile, "csv")
      if (err) return NextResponse.json({ error: err }, { status: 400 })
    }
    const transcriptFiles = (formData.getAll("transcripts") as File[])
      .filter((f) => f && f.size > 0)
      .slice(0, MAX_TRANSCRIPTS)
    for (const file of transcriptFiles) {
      const err = validateUpload(file, "transcript")
      if (err) return NextResponse.json({ error: err }, { status: 400 })
    }

    const project = await prisma.project.create({
      data: {
        name,
        clientName,
        clientSite: clientSite || null,
        niche: niche || null,
        focus: focusFull,
        offer,
        userId: user.id,
      },
    })

    // Vercel é serverless — sem filesystem. Conteúdo dos arquivos vai direto pro DB.
    if (csvFile && csvFile.size > 0) {
      const content = await csvFile.text()
      await prisma.projectFile.create({
        data: { name: csvFile.name, type: "CAMPAIGN_CSV", content, projectId: project.id },
      })
    }
    for (const file of transcriptFiles) {
      const content = await file.text()
      await prisma.projectFile.create({
        data: { name: file.name, type: "CHECKIN_TRANSCRIPT", content, projectId: project.id },
      })
    }

    return NextResponse.json(project, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Erro ao criar projeto" }, { status: 500 })
  }
}
