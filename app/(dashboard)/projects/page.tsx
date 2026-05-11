import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FolderOpen, Plus, Globe, Calendar } from "lucide-react"

export default async function ProjectsPage() {
  const session = await getServerSession(authOptions)
  const userId = session!.user.id

  const projects = await prisma.project.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { copies: true, chats: true } } },
  })

  return (
    <div className="flex-1 p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Projetos</h1>
          <p className="text-muted-foreground mt-1">{projects.length} projeto{projects.length !== 1 ? "s" : ""} no total</p>
        </div>
        <Link href="/projects/new" className="inline-flex items-center gap-2 h-8 px-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/80 transition-colors">
          <Plus className="h-4 w-4" />
          Novo Projeto
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <FolderOpen className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-lg font-semibold">Nenhum projeto ainda</h2>
          <p className="text-muted-foreground text-sm mt-2 max-w-sm">
            Crie seu primeiro projeto para começar a gerar copies com IA
          </p>
          <Link href="/projects/new" className="inline-flex items-center gap-2 h-8 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/80 transition-colors mt-6">
            <Plus className="h-4 w-4" />
            Criar primeiro projeto
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`}>
              <Card className="hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{p.name}</h3>
                      <p className="text-sm text-muted-foreground truncate">{p.clientName}</p>
                    </div>
                    <Badge variant={p.status === "ACTIVE" ? "default" : "secondary"} className="ml-2 shrink-0 text-xs">
                      {p.status === "ACTIVE" ? "Ativo" : "Arquivado"}
                    </Badge>
                  </div>

                  {p.niche && (
                    <p className="text-xs text-muted-foreground mb-3 bg-muted/50 px-2 py-1 rounded-md inline-block">{p.niche}</p>
                  )}

                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{p.offer}</p>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground border-t pt-3">
                    {p.clientSite && (
                      <span className="flex items-center gap-1 truncate">
                        <Globe className="h-3 w-3 shrink-0" />
                        {p.clientSite.replace(/^https?:\/\//, "")}
                      </span>
                    )}
                    <span className="ml-auto shrink-0 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(p.updatedAt).toLocaleDateString("pt-BR")}
                    </span>
                  </div>

                  <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
                    <span>{p._count.copies} copies</span>
                    <span>{p._count.chats} chats</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
