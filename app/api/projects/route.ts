import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const projects = await prisma.project.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { copies: true } } },
  })
  return NextResponse.json(projects)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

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
        userId: session.user.id,
      },
    })

    const uploadsDir = path.join(process.cwd(), "uploads", project.id)
    await mkdir(uploadsDir, { recursive: true })

    const csvFile = formData.get("csv") as File | null
    if (csvFile && csvFile.size > 0) {
      const buffer = Buffer.from(await csvFile.arrayBuffer())
      const filePath = path.join(uploadsDir, csvFile.name)
      await writeFile(filePath, buffer)
      await prisma.projectFile.create({
        data: {
          name: csvFile.name,
          type: "CAMPAIGN_CSV",
          filePath,
          projectId: project.id,
        },
      })
    }

    const transcriptFiles = formData.getAll("transcripts") as File[]
    for (const file of transcriptFiles.slice(0, 5)) {
      if (file.size === 0) continue
      const buffer = Buffer.from(await file.arrayBuffer())
      const filePath = path.join(uploadsDir, file.name)
      await writeFile(filePath, buffer)
      await prisma.projectFile.create({
        data: {
          name: file.name,
          type: "CHECKIN_TRANSCRIPT",
          filePath,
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
