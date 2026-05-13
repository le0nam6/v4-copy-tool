import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"
import Anthropic from "@anthropic-ai/sdk"
import { buildCopyPrompt, type CopyCategory } from "@/lib/copy-prompts"

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const CATEGORY_TITLES: Record<string, string> = {
  // Pago
  STATIC: "Estático",
  CAROUSEL: "Carrossel",
  AI_VIDEO_SCRIPT: "Script Vídeo IA",
  RECORDED_VIDEO_SCRIPT: "Script Vídeo Gravado",
  LANDING_PAGE: "Landing Page",
  EMAIL_MARKETING: "Email Marketing",
  // Google Ads
  GOOGLE_RSA: "Google RSA",
  GOOGLE_DISPLAY: "Google Display",
  GOOGLE_EXTENSIONS: "Google Extensões",
  // Orgânico
  FEED_POST: "Post de Feed",
  STORIES: "Stories",
  REELS_SCRIPT: "Script Reels/TikTok",
  LINKEDIN_POST: "Post LinkedIn",
  SEO_ARTICLE: "Artigo SEO/Blog",
  THREAD: "Thread",
  WHATSAPP: "WhatsApp",
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSystemUser()
  const { id: projectId } = await params

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: user.id },
  })
  if (!project) return NextResponse.json({ error: "Projeto não encontrado" }, { status: 404 })

  const { category, funnelStage, framework, additionalContext, quantity } = await req.json()

  if (!category || !framework || !funnelStage) {
    return NextResponse.json({ error: "Campos obrigatórios: category, framework, funnelStage" }, { status: 400 })
  }

  const safeQuantity = Math.min(Math.max(Number(quantity) || 3, 1), 6)

  const prompt = buildCopyPrompt({
    category: category as CopyCategory,
    framework,
    funnelStage,
    offer: project.offer,
    focus: project.focus,
    niche: project.niche,
    additionalContext,
    quantity: safeQuantity,
  })

  try {
    const stream = await client.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    })

    const message = await stream.finalMessage()
    const rawText = message.content[0].type === "text" ? message.content[0].text : ""

    // Extract JSON from response
    const jsonMatch = rawText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: "Resposta da IA inválida" }, { status: 500 })
    }

    const parsed = JSON.parse(jsonMatch[0])
    const options = parsed.options ?? []

    if (!Array.isArray(options) || options.length === 0) {
      return NextResponse.json({ error: "IA não retornou opções" }, { status: 500 })
    }

    const title = `${CATEGORY_TITLES[category] ?? category} — ${framework} — ${new Date().toLocaleDateString("pt-BR")}`

    const copy = await prisma.copy.create({
      data: {
        title,
        category,
        framework,
        funnelStage,
        options: JSON.stringify(options),
        projectId,
        userId: user.id,
      },
      include: { user: { select: { name: true } } },
    })

    return NextResponse.json(copy, { status: 201 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: "Erro ao chamar IA" }, { status: 500 })
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSystemUser()
  const { id: projectId } = await params

  const copies = await prisma.copy.findMany({
    where: { projectId, project: { userId: user.id } },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } },
  })

  return NextResponse.json(copies)
}
