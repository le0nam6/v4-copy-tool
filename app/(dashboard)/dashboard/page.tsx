import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FolderOpen, FileText, CheckCircle, Clock, Plus } from "lucide-react"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)!
  const userId = session!.user.id

  const [totalProjects, totalCopies, pendingCopies, approvedCopies, recentProjects] = await Promise.all([
    prisma.project.count({ where: { userId } }),
    prisma.copy.count({ where: { userId } }),
    prisma.copy.count({ where: { userId, status: "PENDING_APPROVAL" } }),
    prisma.copy.count({ where: { userId, status: "APPROVED" } }),
    prisma.project.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { _count: { select: { copies: true } } },
    }),
  ])

  const stats = [
    { label: "Projetos Ativos", value: totalProjects, icon: FolderOpen, color: "text-primary" },
    { label: "Copies Criadas", value: totalCopies, icon: FileText, color: "text-foreground" },
    { label: "Aguardando Aprovação", value: pendingCopies, icon: Clock, color: "text-yellow-600" },
    { label: "Aprovadas", value: approvedCopies, icon: CheckCircle, color: "text-green-600" },
  ]

  return (
    <div className="flex-1 p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Olá, {session!.user.name?.split(" ")[0]} 👋</h1>
          <p className="text-muted-foreground mt-1">Veja o resumo dos seus projetos e copies</p>
        </div>
        <Link href="/projects/new" className="inline-flex items-center gap-2 h-8 px-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/80 transition-colors">
          <Plus className="h-4 w-4" />
          Novo Projeto
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-bold mt-1">{value}</p>
                </div>
                <Icon className={`h-8 w-8 ${color} opacity-80`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Projetos Recentes</CardTitle>
          <Link href="/projects" className="text-sm text-primary hover:underline">
            Ver todos
          </Link>
        </CardHeader>
        <CardContent>
          {recentProjects.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FolderOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhum projeto ainda.</p>
              <Link href="/projects/new" className="inline-flex items-center h-7 px-2.5 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors mt-3">
                Criar primeiro projeto
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentProjects.map((p) => (
                <Link key={p.id} href={`/projects/${p.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors border border-transparent hover:border-border">
                  <div>
                    <p className="font-medium text-sm">{p.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{p.clientName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">{p._count.copies} copies</span>
                    <Badge variant={p.status === "ACTIVE" ? "default" : "secondary"} className="text-xs">
                      {p.status === "ACTIVE" ? "Ativo" : "Arquivado"}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
