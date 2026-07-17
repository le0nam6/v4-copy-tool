import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { requireUser } from "@/lib/require-user"
import { checkRateLimit } from "@/lib/rate-limit"
import { prisma } from "@/lib/prisma"
import Anthropic from "@anthropic-ai/sdk"
import { buildCopyPrompt, type CopyCategory } from "@/lib/copy-prompts"
import { retrieveRelevantPreferences } from "@/lib/rag"

export const maxDuration = 120 // segundos — necessário para LPs e artigos longos

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// Tokens estimados por opção gerada, por categoria
const TOKENS_PER_OPTION: Record<string, number> = {
  LANDING_PAGE: 3200,
  SEO_ARTICLE: 3000,
  RECORDED_VIDEO_SCRIPT: 2000,
  AI_VIDEO_SCRIPT: 1500,
  EMAIL_MARKETING: 1400,
  CAROUSEL: 1600, // agora inclui legenda + set completo do Gerenciador
  REELS_SCRIPT: 1200,
  STATIC: 1300, // agora inclui legenda + 3×Texto Principal + 3×Título + Descrição
  LINKEDIN_POST: 1000,
  THREAD: 1000,
  GOOGLE_RSA: 900,
  GOOGLE_EXTENSIONS: 900,
  FEED_POST: 800,
  STORIES: 800,
  GOOGLE_DISPLAY: 700,
  WHATSAPP: 500,
}

function calcMaxTokens(category: string, quantity: number): number {
  const perOption = TOKENS_PER_OPTION[category] ?? 1000
  // overhead do JSON + instruções + margem de segurança de 20%
  return Math.min(Math.ceil(perOption * quantity * 1.2) + 400, 16000)
}

type CopyOption = { content: string; score: number; reasoning: string }

function extractOptions(raw: string): CopyOption[] | null {
  // 1. tenta parse direto do JSON limpo
  const jsonStart = raw.indexOf("{")
  if (jsonStart === -1) return null

  let text = raw.slice(jsonStart)

  // 2. parse normal
  try {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed.options) && parsed.options.length > 0) return parsed.options
  } catch {
    // prossegue para reparo
  }

  // 3. resposta truncada: fecha o JSON nos últimos colchetes/chaves válidos
  // remove tudo depois do último objeto completo (fecha em "}") e fecha o array
  const lastClose = text.lastIndexOf('"}')
  if (lastClose !== -1) {
    const trimmed = text.slice(0, lastClose + 2) + "\n    ]\n}"
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed.options) && parsed.options.length > 0) return parsed.options
    } catch {
      // fallback abaixo
    }
  }

  // 4. extrai objetos individualmente via regex
  const optionRegex = /\{\s*"content"\s*:\s*"([\s\S]*?)"\s*,\s*"score"\s*:\s*(\d+)\s*,\s*"reasoning"\s*:\s*"([\s\S]*?)"\s*\}/g
  const results: CopyOption[] = []
  let match
  while ((match = optionRegex.exec(raw)) !== null) {
    results.push({
      content: match[1].replace(/\\n/g, "\n").replace(/\\"/g, '"'),
      score: Number(match[2]),
      reasoning: match[3].replace(/\\n/g, "\n").replace(/\\"/g, '"'),
    })
  }
  return results.length > 0 ? results : null
}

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
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth

  // Geração de IA é cara — limita rajadas por usuário
  const limited = checkRateLimit(`copies:${auth.email}`, { limit: 20, windowMs: 60_000 })
  if (limited) return limited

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

  const learnedPreferences = await retrieveRelevantPreferences(
    user.id,
    `${category} ${framework} ${project.offer} ${additionalContext ?? ""}`,
    projectId
  )

  const prompt = buildCopyPrompt({
    category: category as CopyCategory,
    framework,
    funnelStage,
    offer: project.offer,
    focus: project.focus,
    niche: project.niche,
    additionalContext,
    quantity: safeQuantity,
    learnedPreferences,
  })

  try {
    const maxTokens = calcMaxTokens(category, safeQuantity)

    const stream = await client.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
    })

    const message = await stream.finalMessage()

    if (message.stop_reason === "max_tokens") {
      console.warn(`[copies] max_tokens atingido: category=${category} qty=${safeQuantity} limit=${maxTokens}`)
    }

    const rawText = message.content[0].type === "text" ? message.content[0].text : ""

    // Extrai o JSON de forma robusta — tenta reparar resposta truncada
    const options = extractOptions(rawText)

    if (!options || options.length === 0) {
      console.error("[copies] JSON inválido. Raw:", rawText.slice(0, 500))
      return NextResponse.json(
        { error: "A IA não conseguiu gerar as opções. Tente reduzir a quantidade ou simplificar o briefing." },
        { status: 500 }
      )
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
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()
  const { id: projectId } = await params

  const copies = await prisma.copy.findMany({
    where: { projectId, project: { userId: user.id } },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } },
  })

  return NextResponse.json(copies)
}
