"use client"

import { useState } from "react"
import { toast } from "sonner"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, XCircle, Clock, ChevronDown, ChevronUp, Copy, FolderOpen, Loader2, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Rascunho",
  PENDING_APPROVAL: "Aguardando aprovação",
  APPROVED: "Aprovado",
  REJECTED: "Rejeitado",
}

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  DRAFT: "secondary",
  PENDING_APPROVAL: "outline",
  APPROVED: "default",
  REJECTED: "destructive",
}

const CATEGORY_LABELS: Record<string, string> = {
  STATIC: "Estático",
  CAROUSEL: "Carrossel",
  AI_VIDEO_SCRIPT: "Script Vídeo IA",
  RECORDED_VIDEO_SCRIPT: "Script Vídeo Gravado",
  LANDING_PAGE: "Landing Page",
  EMAIL_MARKETING: "Email Marketing",
}

type CopyItem = {
  id: string
  title: string
  category: string
  framework: string | null
  funnelStage: string
  options: string
  status: string
  feedback: string | null
  createdAt: Date
  project: { id: string; name: string; clientName: string }
  user: { name: string | null }
}

type Filter = "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "DRAFT" | "ALL"

export function ApprovalsClient({ copies: initialCopies }: { copies: CopyItem[] }) {
  const [copies, setCopies] = useState(initialCopies)
  const [filter, setFilter] = useState<Filter>("PENDING_APPROVAL")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [dialog, setDialog] = useState<{ copyId: string; action: "APPROVED" | "REJECTED" } | null>(null)
  const [feedbackText, setFeedbackText] = useState("")
  const [loading, setLoading] = useState(false)

  const counts = {
    PENDING_APPROVAL: copies.filter((c) => c.status === "PENDING_APPROVAL").length,
    APPROVED: copies.filter((c) => c.status === "APPROVED").length,
    REJECTED: copies.filter((c) => c.status === "REJECTED").length,
    DRAFT: copies.filter((c) => c.status === "DRAFT").length,
    ALL: copies.length,
  }

  const filtered = filter === "ALL" ? copies : copies.filter((c) => c.status === filter)

  async function updateStatus(copyId: string, status: "APPROVED" | "REJECTED") {
    setLoading(true)
    try {
      const res = await fetch(`/api/copies/${copyId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, feedback: feedbackText }),
      })
      if (!res.ok) { toast.error("Erro ao atualizar status"); return }
      setCopies((prev) => prev.map((c) => c.id === copyId ? { ...c, status, feedback: feedbackText } : c))
      toast.success(status === "APPROVED" ? "Copy aprovada!" : "Copy rejeitada")
      setDialog(null)
      setFeedbackText("")
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setLoading(false)
    }
  }

  async function requestApproval(copyId: string) {
    const res = await fetch(`/api/copies/${copyId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PENDING_APPROVAL" }),
    })
    if (res.ok) {
      setCopies((prev) => prev.map((c) => c.id === copyId ? { ...c, status: "PENDING_APPROVAL" } : c))
      toast.success("Enviado para aprovação")
    }
  }

  return (
    <div className="flex-1 p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Aprovações</h1>
        <p className="text-muted-foreground mt-1">Gerencie o status das copies de todos os projetos</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(["PENDING_APPROVAL", "ALL", "APPROVED", "REJECTED", "DRAFT"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors",
              filter === f
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:border-primary/30 hover:bg-muted/50"
            )}
          >
            {f === "PENDING_APPROVAL" ? "Aguardando" : f === "ALL" ? "Todas" : STATUS_LABELS[f]}
            <span className={cn(
              "text-xs px-1.5 py-0.5 rounded-full",
              filter === f ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
            )}>
              {counts[f]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center text-muted-foreground">
          <CheckCircle className="h-12 w-12 mb-4 opacity-20" />
          <p className="font-medium">Nenhuma copy {filter === "PENDING_APPROVAL" ? "aguardando aprovação" : "aqui"}</p>
          {filter === "PENDING_APPROVAL" && (
            <p className="text-sm mt-1">Gere copies nos projetos e envie para aprovação</p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((copy) => {
            const options: { content: string; score: number; reasoning: string }[] = JSON.parse(copy.options)
            const isExpanded = expandedId === copy.id

            return (
              <div key={copy.id} className={cn(
                "rounded-xl border bg-card transition-all",
                copy.status === "APPROVED" && "border-green-200 dark:border-green-900",
                copy.status === "REJECTED" && "border-red-200 dark:border-red-900/50",
                copy.status === "PENDING_APPROVAL" && "border-amber-200 dark:border-amber-900/50",
              )}>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      {/* Project info */}
                      <Link
                        href={`/projects/${copy.project.id}`}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors mb-1"
                      >
                        <FolderOpen className="h-3 w-3" />
                        {copy.project.name} — {copy.project.clientName}
                        <ExternalLink className="h-3 w-3" />
                      </Link>

                      {/* Title + badges */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{copy.title}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        <Badge variant="outline" className="text-xs">{CATEGORY_LABELS[copy.category] ?? copy.category}</Badge>
                        <Badge variant="outline" className="text-xs">{copy.funnelStage}</Badge>
                        {copy.framework && <Badge variant="outline" className="text-xs">{copy.framework}</Badge>}
                        <Badge variant={STATUS_VARIANT[copy.status] ?? "secondary"} className="text-xs">
                          {copy.status === "PENDING_APPROVAL" && <Clock className="h-3 w-3 mr-1" />}
                          {copy.status === "APPROVED" && <CheckCircle className="h-3 w-3 mr-1" />}
                          {copy.status === "REJECTED" && <XCircle className="h-3 w-3 mr-1" />}
                          {STATUS_LABELS[copy.status]}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(copy.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {copy.status === "DRAFT" && (
                        <Button variant="outline" size="sm" onClick={() => requestApproval(copy.id)}>
                          Enviar para aprovação
                        </Button>
                      )}
                      {copy.status === "PENDING_APPROVAL" && (
                        <>
                          <Button size="sm" onClick={() => setDialog({ copyId: copy.id, action: "APPROVED" })}>
                            <CheckCircle className="h-3.5 w-3.5 mr-1.5" />
                            Aprovar
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setDialog({ copyId: copy.id, action: "REJECTED" })}>
                            <XCircle className="h-3.5 w-3.5 mr-1.5" />
                            Rejeitar
                          </Button>
                        </>
                      )}
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : copy.id)}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {copy.feedback && (
                    <div className="mt-2 text-xs bg-muted/50 px-3 py-2 rounded-md text-muted-foreground">
                      <span className="font-medium">Feedback:</span> {copy.feedback}
                    </div>
                  )}
                </div>

                {/* Expanded options */}
                {isExpanded && (
                  <div className="border-t px-4 pb-4 pt-3">
                    <Tabs defaultValue="0">
                      <TabsList>
                        {options.map((opt, i) => (
                          <TabsTrigger key={i} value={String(i)}>
                            Opção {i + 1}
                            <span className={cn("ml-1.5 text-xs font-bold",
                              opt.score >= 80 ? "text-green-600" : opt.score >= 60 ? "text-yellow-600" : "text-muted-foreground"
                            )}>
                              {opt.score}%
                            </span>
                          </TabsTrigger>
                        ))}
                      </TabsList>
                      {options.map((opt, i) => (
                        <TabsContent key={i} value={String(i)}>
                          <div className="mt-3 space-y-3">
                            <div className="text-xs text-muted-foreground bg-muted/30 px-3 py-2 rounded-md">
                              <span className="font-medium">Potencial: {opt.score}%</span> — {opt.reasoning}
                            </div>
                            <div className="relative">
                              <pre className="whitespace-pre-wrap text-sm font-sans bg-muted/20 p-4 rounded-lg border">{opt.content}</pre>
                              <button
                                onClick={() => { navigator.clipboard.writeText(opt.content); toast.success("Copiado!") }}
                                className="absolute top-2 right-2 p-1.5 rounded-md bg-background border hover:bg-muted transition-colors"
                              >
                                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                              </button>
                            </div>
                          </div>
                        </TabsContent>
                      ))}
                    </Tabs>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Dialog de feedback */}
      <Dialog open={!!dialog} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialog?.action === "APPROVED" ? "Aprovar copy" : "Rejeitar copy"}</DialogTitle>
            <DialogDescription>
              {dialog?.action === "APPROVED"
                ? "Adicione um comentário opcional."
                : "Explique o motivo para orientar a revisão."}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder={dialog?.action === "REJECTED" ? "Ex: Headline fraco, refazer com ângulo de dor..." : "Comentário opcional..."}
            rows={3}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDialog(null)}>Cancelar</Button>
            <Button
              onClick={() => dialog && updateStatus(dialog.copyId, dialog.action)}
              disabled={loading || (dialog?.action === "REJECTED" && !feedbackText)}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : dialog?.action === "APPROVED" ? "Aprovar" : "Rejeitar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
