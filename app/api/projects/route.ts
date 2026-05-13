import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const user = await getSystemUser()

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { copies: true } } },
  })
  return NextResponse.json(projects)
}

export async function POST(req: Request) {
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

    const focusFull = focusExtra ? `${focus}\n\nDetalhes: ${focusExtra}` : focus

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
    const csvFile = formData.get("csv") as File | null
    if (csvFile && csvFile.size > 0) {
      const content = await csvFile.text()
      await prisma.projectFile.create({
        data: {
          name: csvFile.name,
          type: "CAMPAIGN_CSV",
          content,
          projectId: project.id,
        },
      })
    }

    const transcriptFiles = formData.getAll("transcripts") as File[]
    for (const file of transcriptFiles.slice(0, 5)) {
      if (file.size === 0) continue
      const content = await file.text()
      await prisma.projectFile.create({
        data: {
          name: file.name,
          type: "CHECKIN_TRANSCRIPT",
          content,
          projectId: project.id,
        },
      })
    }

    return NextResponse.json(project, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Erro ao criar projeto" }, { status: 500 })
  }
}
