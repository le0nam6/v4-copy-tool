export const dynamic = "force-dynamic"

import { getSystemUser } from "@/lib/get-user"
import { prisma } from "@/lib/prisma"
import { getRecentActivity, type ActivityEvent } from "@/lib/activity-feed"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import {
  FolderOpen, FileText, CheckCircle, Clock, Plus, Sparkles, ArrowRight,
  Edit3, XCircle, FilePlus, MessageSquareText,
} from "lucide-react"
import { DashboardSearch } from "./dashboard-search"

function deriveProjectStatus(copies: { status: string }[], archived: boolean) {
  if (archived) return { label: "Arquivado", tone: "muted" as const, icon: FolderOpen }
  if (copies.length === 0) return { label: "Rascunho", tone: "muted" as const, icon: Edit3 }
  if (copies.some((c) => c.status === "PENDING_APPROVAL")) {
    return { label: "Aguardando aprovação", tone: "warning" as const, icon: Clock }
  }
  return { label: "Em andamento", tone: "primary" as const, icon: Sparkles }
}

const ACTIVITY_CONFIG: Record<ActivityEvent["type"], { icon: typeof FilePlus; tone: string }> = {
  project_created: { icon: FilePlus, tone: "text-muted-foreground bg-muted" },
  copy_generated: { icon: Sparkles, tone: "text-primary bg-primary/10" },
  copy_approved: { icon: CheckCircle, tone: "text-green-600 bg-green-600/10" },
  copy_rejected: { icon: XCircle, tone: "text-red-500 bg-red-500/10" },
}

function timeAgo(date: Date): string {
  const diffMs = Date.now() - date.getTime()
  const min = Math.floor(diffMs / 60000)
  if (min < 1) return "agora"
  if (min < 60) return `há ${min} min`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `há ${hr}h`
  const days = Math.floor(hr / 24)
  if (days === 1) return "ontem"
  return `há ${days} dias`
}

export default async function DashboardPage() {
  const user = await getSystemUser()
  const userId = user.id

  const [totalProjects, totalCopies, pendingCopies, approvedCopies, recentProjects, activity] = await Promise.all([
    prisma.project.count({ where: { userId } }),
    prisma.copy.count({ where: { userId } }),
    prisma.copy.count({ where: { userId, status: "PENDING_APPROVAL" } }),
    prisma.copy.count({ where: { userId, status: "APPROVED" } }),
    prisma.project.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { copies: { select: { status: true } } },
    }),
    getRecentActivity(userId, 8),
  ])

  const stats = [
    { label: "Projetos Ativos", value: totalProjects, icon: FolderOpen, color: "text-primary" },
    { label: "Copies Criadas", value: totalCopies, icon: FileText, color: "text-foreground" },
    { label: "Aguardando Aprovação", value: pendingCopies, icon: Clock, color: "text-yellow-600" },
    { label: "Aprovadas", value: approvedCopies, icon: CheckCircle, color: "text-green-600" },
  ]

  const jumpBackIn = recentProjects.slice(0, 2)

  return (
    <div className="flex-1 p-8 max-w-[1440px] mx-auto w-full space-y-8">
      {/* Hero — Command Center */}
      <section className="stroke-gradient rounded-[2rem] p-8 md:p-10 bg-card animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="flex flex-col gap-3 w-full lg:w-1/2">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-semibold w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Sistema Online
            </div>
            <h1 className="text-4xl font-black tracking-tight leading-tight">
              Bom dia,
              <br />
              V4 Company
            </h1>
            <p className="text-muted-foreground max-w-md">
              {totalProjects > 0
                ? `${totalProjects} ${totalProjects === 1 ? "projeto ativo precisa" : "projetos ativos precisam"} da sua atenção.`
                : "Crie seu primeiro projeto para começar a gerar copies com IA."}
              {" "}O que vamos criar?
            </p>
          </div>

          <div className="w-full lg:w-1/2 flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-muted-foreground">Continuar de onde parou</h2>
            <DashboardSearch />
            {jumpBackIn.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-muted-foreground/70">Sugestões:</span>
                {jumpBackIn.map((p, i) => (
                  <span key={p.id} className="flex items-center gap-2">
                    <Link href={`/projects/${p.id}`} className="text-primary hover:underline font-medium">
                      Continuar &ldquo;{p.name}&rdquo;
                    </Link>
                    {i < jumpBackIn.length - 1 && <span className="text-border">•</span>}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stat row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }, i) => (
          <Card
            key={label}
            className="group animate-in fade-in slide-in-from-bottom-3 duration-500 transition-all hover:-translate-y-1 hover:shadow-lg hover:ring-primary/20"
            style={{ animationDelay: `${i * 75}ms`, animationFillMode: "backwards" }}
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-3xl font-bold mt-1 font-mono tabular-nums">{value}</p>
                </div>
                <Icon className={`h-8 w-8 ${color} opacity-80 transition-transform duration-300 group-hover:scale-110 group-hover:opacity-100`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Split layout: projetos ativos + atividade recente */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Projetos ativos */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold">Seus Projetos Ativos</h2>
            <Link href="/projects" className="text-sm font-medium text-primary hover:underline flex items-center gap-1 group">
              Ver todos
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center text-muted-foreground">
                <FolderOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium">Nenhum projeto ainda.</p>
                <Link href="/projects/new" className="btn-gradient inline-flex items-center gap-2 h-8 px-4 rounded-lg text-sm font-medium mt-4">
                  <Plus className="h-4 w-4" />
                  Criar primeiro projeto
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recentProjects.map((p, i) => {
                const status = deriveProjectStatus(p.copies, p.status === "ARCHIVED")
                const StatusIcon = status.icon
                return (
                  <Link
                    key={p.id}
                    href={`/projects/${p.id}`}
                    className="group bg-card border border-border rounded-2xl p-4 flex flex-col justify-between hover:border-primary/40 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 min-h-[140px] animate-in fade-in slide-in-from-bottom-2"
                    style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors shrink-0">
                        <FolderOpen className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm leading-tight truncate">{p.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">{p.clientName}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Progresso</span>
                        <span className="font-mono font-medium text-sm tabular-nums">{p.copies.length} {p.copies.length === 1 ? "copy" : "copies"}</span>
                      </div>
                      <span
                        className={
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border " +
                          (status.tone === "primary"
                            ? "bg-primary/10 text-primary border-primary/20"
                            : status.tone === "warning"
                              ? "bg-yellow-500/10 text-yellow-700 border-yellow-500/20"
                              : "bg-muted text-muted-foreground border-border")
                        }
                      >
                        {status.tone === "primary" ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                        ) : (
                          <StatusIcon className="w-3 h-3" />
                        )}
                        {status.label}
                      </span>
                    </div>
                  </Link>
                )
              })}

              <Link
                href="/projects/new"
                className="border-2 border-dashed border-border rounded-2xl p-4 flex flex-col items-center justify-center hover:border-primary hover:bg-primary/5 transition-colors group min-h-[140px]"
              >
                <div className="w-11 h-11 rounded-full bg-muted flex items-center justify-center text-primary group-hover:scale-110 transition-transform mb-2">
                  <Plus className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-primary">Novo Projeto</span>
              </Link>
            </div>
          )}
        </div>

        {/* Atividade recente */}
        <Card className="lg:col-span-1 flex flex-col max-h-[600px]">
          <CardContent className="pt-6 flex flex-col h-full overflow-hidden">
            <h2 className="text-base font-semibold mb-4">Atividade Recente</h2>
            {activity.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground py-8">
                <MessageSquareText className="h-8 w-8 opacity-30 mb-2" />
                <p className="text-sm">Nada por aqui ainda.</p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto pr-1 space-y-4">
                {activity.map((event, i) => {
                  const conf = ACTIVITY_CONFIG[event.type]
                  const Icon = conf.icon
                  const isLast = i === activity.length - 1
                  return (
                    <Link
                      key={event.id}
                      href={`/projects/${event.projectId}`}
                      className="relative flex gap-3 group"
                    >
                      <div className="relative shrink-0">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center relative z-10 ${conf.tone}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        {!isLast && (
                          <span className="absolute left-1/2 top-9 -translate-x-1/2 w-px bg-border" style={{ height: "calc(100% + 8px)" }} />
                        )}
                      </div>
                      <div className="flex-1 pb-1 min-w-0">
                        <p className="text-sm leading-snug group-hover:text-primary transition-colors">
                          {event.type === "copy_approved" && "Copy aprovada: "}
                          {event.type === "copy_rejected" && "Copy rejeitada: "}
                          {event.type === "copy_generated" && "Copy gerada: "}
                          {event.type === "project_created" && "Projeto criado: "}
                          <span className="font-medium text-foreground">{event.type === "project_created" ? event.projectName : event.detail}</span>
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {timeAgo(event.timestamp)} {event.type !== "project_created" && `· ${event.projectName}`}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
