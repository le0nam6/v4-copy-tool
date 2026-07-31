import { prisma } from "@/lib/prisma"

export type ActivityEvent = {
  id: string
  type: "project_created" | "copy_generated" | "copy_approved" | "copy_rejected"
  projectId: string
  projectName: string
  detail: string
  timestamp: Date
}

/**
 * Agrega eventos reais (criação de projeto, geração de copy, aprovação/rejeição)
 * a partir dos timestamps já existentes no schema — sem tabela de log dedicada.
 */
export async function getRecentActivity(userId: string, limit = 8): Promise<ActivityEvent[]> {
  const [recentProjects, recentCopies, recentReviewed] = await Promise.all([
    prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: { id: true, name: true, createdAt: true },
    }),
    prisma.copy.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: { id: true, title: true, createdAt: true, project: { select: { id: true, name: true } } },
    }),
    prisma.copy.findMany({
      where: { userId, status: { in: ["APPROVED", "REJECTED"] } },
      orderBy: { updatedAt: "desc" },
      take: limit,
      select: { id: true, title: true, status: true, updatedAt: true, project: { select: { id: true, name: true } } },
    }),
  ])

  const events: ActivityEvent[] = [
    ...recentProjects.map((p) => ({
      id: `project-${p.id}`,
      type: "project_created" as const,
      projectId: p.id,
      projectName: p.name,
      detail: "Projeto criado",
      timestamp: p.createdAt,
    })),
    ...recentCopies.map((c) => ({
      id: `copy-${c.id}`,
      type: "copy_generated" as const,
      projectId: c.project.id,
      projectName: c.project.name,
      detail: c.title,
      timestamp: c.createdAt,
    })),
    ...recentReviewed.map((c) => ({
      id: `review-${c.id}`,
      type: (c.status === "APPROVED" ? "copy_approved" : "copy_rejected") as ActivityEvent["type"],
      projectId: c.project.id,
      projectName: c.project.name,
      detail: c.title,
      timestamp: c.updatedAt,
    })),
  ]

  return events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, limit)
}
