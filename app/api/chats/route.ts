import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { requireUser } from "@/lib/require-user"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  const auth = await requireUser()
  if (auth instanceof NextResponse) return auth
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
