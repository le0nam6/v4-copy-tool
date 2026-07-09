export const dynamic = "force-dynamic"

import { notFound } from "next/navigation"
import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"
import { ProjectTabs } from "./project-tabs"
import { Badge } from "@/components/ui/badge"
import { Globe, Calendar } from "lucide-react"

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await getSystemUser()

  const project = await prisma.project.findFirst({
    where: { id, userId: user.id },
    include: {
      files: { orderBy: { createdAt: "desc" } },
      copies: { orderBy: { createdAt: "desc" }, include: { user: { select: { name: true } } } },
      chats: { orderBy: { updatedAt: "desc" } },
    },
  })

  if (!project) notFound()

  return (
    <div className="flex-1 p-8">
      <div className="mb-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <Badge variant={project.status === "ACTIVE" ? "default" : "secondary"}>
                {project.status === "ACTIVE" ? "Ativo" : "Arquivado"}
              </Badge>
            </div>
            <p className="text-muted-foreground">{project.clientName}</p>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground shrink-0">
            {project.clientSite && (
              <a href={project.clientSite} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <Globe className="h-4 w-4" />
                Site
              </a>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {new Date(project.createdAt).toLocaleDateString("pt-BR")}
            </span>
          </div>
        </div>
      </div>

      <ProjectTabs project={project} userRole={user.role} userId={user.id} />
    </div>
  )
}
