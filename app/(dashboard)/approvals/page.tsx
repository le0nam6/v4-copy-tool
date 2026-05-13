export const dynamic = "force-dynamic"

import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"
import { ApprovalsClient } from "./approvals-client"

export default async function ApprovalsPage() {
  const user = await getSystemUser()

  const copies = await prisma.copy.findMany({
    where: {
      project: { userId: user.id },
    },
    orderBy: { createdAt: "desc" },
    include: {
      project: { select: { id: true, name: true, clientName: true } },
      user: { select: { name: true } },
    },
  })

  return <ApprovalsClient copies={copies} />
}
