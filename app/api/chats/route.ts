import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { projectId, title } = await req.json()

  const chat = await prisma.chat.create({
    data: {
      title: title ?? "Nova conversa",
      projectId: projectId ?? null,
      userId: session.user.id,
    },
  })

  return NextResponse.json(chat, { status: 201 })
}
