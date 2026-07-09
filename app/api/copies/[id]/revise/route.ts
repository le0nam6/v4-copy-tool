import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/require-user"
import { getSystemUser } from "@/lib/get-user"
import { checkRateLimit } from "@/lib/rate-limit"
import Anthropic from "@anthropic-ai/sdk"
import { buildRevisionPrompt, type CopyCategory } from "@/lib/copy-prompts"
import { retrieveRelevantPreferences } from "@/lib/rag"

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

type CopyOption = { content: string; score: number; reasoning: string }

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth

  const limited = checkRateLimit(`revise:${auth.email}`, { limit: 30, windowMs: 60_000 })
  if (limited) return limited

  const user = await getSystemUser()

  const { id } = await params
  const { optionIndex, currentContent, feedback } = await req.json()

  if (typeof optionIndex !== "number" || typeof currentContent !== "string" || !feedback?.trim()) {
    return NextResponse.json({ error: "optionIndex, currentContent e feedback são obrigatórios" }, { status: 400 })
  }

  const copy = await prisma.copy.findFirst({
    where: { id, project: { userId: user.id } },
    include: { project: true },
  })
  if (!copy) return NextResponse.json({ error: "Copy não encontrada" }, { status: 404 })

  const options: CopyOption[] = JSON.parse(copy.options)
  if (!options[optionIndex]) {
    return NextResponse.json({ error: "Opção não encontrada" }, { status: 400 })
  }

  const learnedPreferences = await retrieveRelevantPreferences(user.id, feedback, copy.projectId)

  const prompt = buildRevisionPrompt({
    category: copy.category as CopyCategory,
    framework: copy.framework,
    currentContent,
    feedback,
    offer: copy.project?.offer ?? "",
    niche: copy.project?.niche ?? null,
    learnedPreferences,
  })

  try {
    const stream = await client.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 3000,
      messages: [{ role: "user", content: prompt }],
    })
    const message = await stream.finalMessage()
    const revised = message.content[0].type === "text" ? message.content[0].text.trim() : ""

    if (!revised) {
      return NextResponse.json({ error: "A IA não retornou conteúdo revisado" }, { status: 500 })
    }

    options[optionIndex] = { ...options[optionIndex], content: revised }

    const updated = await prisma.copy.update({
      where: { id },
      data: { options: JSON.stringify(options) },
      include: { user: { select: { name: true } } },
    })

    return NextResponse.json({ copy: updated, revisedContent: revised })
  } catch (err) {
    console.error("[revise]", err)
    return NextResponse.json({ error: "Erro ao chamar IA para revisão" }, { status: 500 })
  }
}
