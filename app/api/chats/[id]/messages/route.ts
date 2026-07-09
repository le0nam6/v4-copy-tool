import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireUser } from "@/lib/require-user"
import { getSystemUser } from "@/lib/get-user"
import { checkRateLimit } from "@/lib/rate-limit"
import Anthropic from "@anthropic-ai/sdk"
import { buildChatSystemPrompt } from "@/lib/copy-prompts"
import { retrieveRelevantPreferences } from "@/lib/rag"

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
  const user = await getSystemUser()

  const { id: chatId } = await params

  // Só mensagens de chats do workspace
  const chat = await prisma.chat.findFirst({ where: { id: chatId, userId: user.id }, select: { id: true } })
  if (!chat) return NextResponse.json({ error: "Chat não encontrado" }, { status: 404 })

  const messages = await prisma.message.findMany({
    where: { chatId },
    orderBy: { createdAt: "asc" },
  })

  return NextResponse.json(messages)
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth

  const limited = checkRateLimit(`chat:${auth.email}`, { limit: 30, windowMs: 60_000 })
  if (limited) return limited

  const user = await getSystemUser()

  const { id: chatId } = await params
  const { content } = await req.json()

  if (!content?.trim()) {
    return NextResponse.json({ error: "Mensagem vazia" }, { status: 400 })
  }

  // Fetch chat + project (escopo por dono do workspace)
  const chat = await prisma.chat.findFirst({
    where: { id: chatId, userId: user.id },
    include: { project: true },
  })
  if (!chat) return NextResponse.json({ error: "Chat não encontrado" }, { status: 404 })

  // Save user message
  await prisma.message.create({ data: { role: "user", content, chatId } })

  // Get conversation history (last 20 messages)
  const history = await prisma.message.findMany({
    where: { chatId },
    orderBy: { createdAt: "asc" },
    take: 20,
  })

  const learnedPreferences = await retrieveRelevantPreferences(chat.userId, content, chat.projectId)

  const systemPrompt = chat.project
    ? buildChatSystemPrompt(chat.project, learnedPreferences)
    : "Você é um assistente especialista em copywriting e marketing digital da V4 Company. Responda de forma prática e objetiva."

  const messages = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }))

  // Stream response back
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const anthropicStream = await client.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: 2048,
          system: systemPrompt,
          messages,
        })

        let fullContent = ""

        for await (const chunk of anthropicStream) {
          if (chunk.type === "content_block_delta" && chunk.delta.type === "text_delta") {
            fullContent += chunk.delta.text
            controller.enqueue(encoder.encode(chunk.delta.text))
          }
        }

        // Save assistant message
        await prisma.message.create({ data: { role: "assistant", content: fullContent, chatId } })
        await prisma.chat.update({ where: { id: chatId }, data: { updatedAt: new Date() } })

        controller.close()
      } catch (err) {
        console.error(err)
        controller.error(err)
      }
    },
  })

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
