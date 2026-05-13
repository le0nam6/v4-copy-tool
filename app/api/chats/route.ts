import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const user = await getSystemUser()
  const { projectId, title } = await req.json()

  const chat = await prisma.chat.create({
    data: {
      title: title ?? "Nova conversa",
      projectId: projectId ?? null,
      userId: user.id,
    },
  })

  return NextResponse.json(chat, { status: 201 })
}
