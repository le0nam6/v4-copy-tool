export const dynamic = "force-dynamic"

import { Sidebar } from "@/components/sidebar"
import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSystemUser()
  const pendingCount = await prisma.copy.count({
    where: { project: { userId: user.id }, status: "PENDING_APPROVAL" },
  })

  return (
    <div className="flex min-h-screen">
      <Sidebar pendingApprovals={pendingCount} />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  )
}
