export const dynamic = "force-dynamic"

import { Topbar } from "@/components/topbar"
import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSystemUser()
  const pendingCount = await prisma.copy.count({
    where: { project: { userId: user.id }, status: "PENDING_APPROVAL" },
  })

  return (
    <div className="flex flex-col min-h-screen">
      <Topbar pendingApprovals={pendingCount} />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  )
}
