import { NextResponse } from "next/server"
import { getSystemUser } from "@/lib/get-user"
import { deletePreference } from "@/lib/rag"

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSystemUser()
  const { id } = await params
  await deletePreference(user.id, id)
  return NextResponse.json({ ok: true })
}
