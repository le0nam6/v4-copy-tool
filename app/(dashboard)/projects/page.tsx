export const dynamic = "force-dynamic"

import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { FolderOpen, Plus } from "lucide-react"
import { ProjectsGrid } from "./projects-grid"

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const user = await getSystemUser()
  const { q } = await searchParams

  const projects = await prisma.project.findMany({
    where: {
      userId: user.id,
      ...(q?.trim()
        ? {
            OR: [
              { name: { contains: q.trim(), mode: "insensitive" } },
              { clientName: { contains: q.trim(), mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { copies: true, chats: true } } },
  })

  return (
    <div className="flex-1 p-8">
      <div className="flex items-center justify-between mb-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div>
          <h1 className="text-2xl font-bold">Projetos</h1>
          <p className="text-muted-foreground mt-1">
            {q?.trim()
              ? <>{projects.length} resultado{projects.length !== 1 ? "s" : ""} para &ldquo;{q}&rdquo;</>
              : <>{projects.length} projeto{projects.length !== 1 ? "s" : ""} no total</>}
          </p>
        </div>
        <Link href="/projects/new" className="btn-gradient inline-flex items-center gap-2 h-8 px-3 rounded-lg text-sm font-medium hover:-translate-y-0.5 active:translate-y-0">
          <Plus className="h-4 w-4" />
          Novo Projeto
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <FolderOpen className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-lg font-semibold">
            {q?.trim() ? "Nenhum resultado encontrado" : "Nenhum projeto ainda"}
          </h2>
          <p className="text-muted-foreground text-sm mt-2 max-w-sm">
            {q?.trim()
              ? `Nenhum projeto corresponde a "${q}"`
              : "Crie seu primeiro projeto para começar a gerar copies com IA"}
          </p>
          {!q?.trim() && (
            <Link href="/projects/new" className="btn-gradient inline-flex items-center gap-2 h-8 px-4 rounded-lg text-sm font-medium mt-6">
              <Plus className="h-4 w-4" />
              Criar primeiro projeto
            </Link>
          )}
        </div>
      ) : (
        <ProjectsGrid initialProjects={projects} />
      )}
    </div>
  )
}
