"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import {
  Plus, Loader2, Copy, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp,
  Sparkles, AlertTriangle, ThumbsUp
} from "lucide-react"
import { cn } from "@/lib/utils"

const CATEGORIES_PAID = [
  { value: "STATIC", label: "Estático (imagem)" },
  { value: "CAROUSEL", label: "Carrossel" },
  { value: "AI_VIDEO_SCRIPT", label: "Script Vídeo IA" },
  { value: "RECORDED_VIDEO_SCRIPT", label: "Script Vídeo Gravado" },
  { value: "LANDING_PAGE", label: "Landing Page" },
  { value: "EMAIL_MARKETING", label: "Email Marketing" },
]

const CATEGORIES_ORGANIC = [
  { value: "FEED_POST", label: "Post de Feed" },
  { value: "STORIES", label: "Stories" },
  { value: "REELS_SCRIPT", label: "Script Reels/TikTok" },
  { value: "LINKEDIN_POST", label: "Post LinkedIn" },
  { value: "SEO_ARTICLE", label: "Artigo SEO/Blog" },
  { value: "THREAD", label: "Thread (X/LinkedIn)" },
  { value: "WHATSAPP", label: "Mensagem WhatsApp" },
]

const ALL_CATEGORIES = [...CATEGORIES_PAID, ...CATEGORIES_ORGANIC]

const FUNNEL_STAGES = [
  { value: "TOFU", label: "TOFU — Topo" },
  { value: "MOFU", label: "MOFU — Meio" },
  { value: "BOFU", label: "BOFU — Fundo" },
]

const FRAMEWORKS: Record<string, string[]> = {
  // Pago
  STATIC: ["AIDA", "PAS", "FAB", "Before-After-Bridge", "Hook-Story-Offer"],
  CAROUSEL: ["Educar-Engajar-Converter", "Problema-Agitação-Solução", "Lista de Benefícios", "Storytelling"],
  AI_VIDEO_SCRIPT: ["Hook-Problema-Solução-CTA", "VSL Clássico", "Testimonial-Proof-Offer", "Emotional Story"],
  RECORDED_VIDEO_SCRIPT: ["Hook-Problema-Solução-CTA", "VSL Clássico", "Talking Head Estruturado"],
  LANDING_PAGE: ["AIDA", "Headline-Subheadline-Benefícios-Prova-CTA", "StoryBrand", "Long Form Sales Page"],
  EMAIL_MARKETING: ["Soap Opera Sequence", "Daily Email", "Broadcast Simples", "Segmentação + Oferta"],
  // Orgânico
  FEED_POST: ["Educativo", "Storytelling", "Opinião/Posicionamento", "Bastidores", "Antes e Depois"],
  STORIES: ["Engajamento (enquete/pergunta)", "Teaser de Conteúdo", "Sequência de Dica", "Bastidores"],
  REELS_SCRIPT: ["Hook-Dica-CTA", "Storytelling Rápido", "Antes e Depois", "Tutorial em Passos", "Tendência/Trend"],
  LINKEDIN_POST: ["Lição Aprendida", "Opinião Contrária", "Case/Resultado", "Storytelling Profissional", "Lista de Insights"],
  SEO_ARTICLE: ["Listicle", "How-To (Passo a Passo)", "Pilar de Conteúdo", "Comparativo", "Resposta Direta (FAQ)"],
  THREAD: ["Receita/Framework", "Erros Comuns", "Como Eu Fiz X", "Tese + Provas", "Desmistificando"],
  WHATSAPP: ["Broadcast de Oferta", "Nutrição de Lead", "Reativação", "Sequência de Boas-Vindas"],
}

const STATUS_CONFIG = {
  DRAFT: { label: "Rascunho", color: "secondary", icon: Clock },
  PENDING_APPROVAL: { label: "Aguardando", color: "outline", icon: Clock },
  APPROVED: { label: "Aprovado", color: "default", icon: CheckCircle },
  REJECTED: { label: "Rejeitado", color: "destructive", icon: XCircle },
} as const

type CopyOption = { content: string; score: number; reasoning: string }
type Copy = {
  id: string
  title: string
  category: string
  framework: string | null
  funnelStage: string
  options: string
  status: string
  feedback: string | null
  createdAt: Date
  user: { name: string | null }
}

export function CopiesTab({
  project,
  copies,
  setCopies,
  userRole,
}: {
  project: { id: string; name: string; offer: string; focus: string; niche: string | null }
  copies: Copy[]
  setCopies: (fn: (prev: Copy[]) => Copy[]) => void
  userRole: string
}) {
  const router = useRouter()

  const [showGenerator, setShowGenerator] = useState(false)
  const [category, setCategory] = useState("")
  const [funnelStage, setFunnelStage] = useState("TOFU")
  const [framework, setFramework] = useState("")
  const [additionalContext, setAdditionalContext] = useState("")
  const [generating, setGenerating] = useState(false)
  const [frameworkWarning, setFrameworkWarning] = useState<string | null>(null)
  const [expandedCopy, setExpandedCopy] = useState<string | null>(null)
  const [feedbackDialog, setFeedbackDialog] = useState<{ copyId: string; action: "APPROVED" | "REJECTED" } | null>(null)
  const [feedbackText, setFeedbackText] = useState("")
  const [actionLoading, setActionLoading] = useState(false)

  const availableFrameworks = category ? FRAMEWORKS[category] ?? [] : []

  function handleFrameworkSelect(fw: string) {
    setFramework(fw)
    // Simple recommendation heuristic
    if (category === "STATIC" && fw === "AIDA" && copies.filter(c => c.category === "STATIC" && c.framework === "PAS" && c.status === "APPROVED").length > 0) {
      setFrameworkWarning("PAS tem melhor histórico de aprovação para estáticos nesta conta. Deseja confirmar AIDA mesmo assim?")
    } else {
      setFrameworkWarning(null)
    }
  }

  async function generateCopy() {
    if (!category || !framework) {
      toast.error("Selecione categoria e framework")
      return
    }
    setGenerating(true)
    try {
      const res = await fetch(`/api/projects/${project.id}/copies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, funnelStage, framework, additionalContext }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao gerar copy")
        return
      }
      setCopies((prev) => [json, ...prev])
      setShowGenerator(false)
      setCategory("")
      setFramework("")
      setFunnelStage("TOFU")
      setAdditionalContext("")
      setFrameworkWarning(null)
      toast.success("3 opções de copy geradas!")
      router.refresh() // invalida o cache do router para garantir persistência
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setGenerating(false)
    }
  }

  async function updateStatus(copyId: string, status: "APPROVED" | "REJECTED") {
    setActionLoading(true)
    try {
      const res = await fetch(`/api/copies/${copyId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, feedback: feedbackText }),
      })
      if (!res.ok) {
        toast.error("Erro ao atualizar status")
        return
      }
      setCopies((prev) => prev.map((c) => c.id === copyId ? { ...c, status, feedback: feedbackText } : c))
      toast.success(status === "APPROVED" ? "Copy aprovada!" : "Copy rejeitada")
      setFeedbackDialog(null)
      setFeedbackText("")
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setActionLoading(false)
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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Copies do Projeto</h2>
        <Button onClick={() => setShowGenerator(!showGenerator)} className="gap-2">
          {showGenerator ? <ChevronUp className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showGenerator ? "Fechar" : "Gerar Copy"}
        </Button>
      </div>

      {/* Generator Panel */}
      {showGenerator && (
        <Card className="border-primary/20 bg-accent/30">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Gerar Nova Copy com IA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select value={category} onValueChange={(v) => { setCategory(v ?? ""); setFramework(""); setFrameworkWarning(null) }}>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2 py-1">Tráfego Pago</SelectLabel>
                      {CATEGORIES_PAID.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectGroup>
                    <SelectGroup>
                      <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2 py-1 mt-1">Tráfego Orgânico</SelectLabel>
                      {CATEGORIES_ORGANIC.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Etapa do Funil</Label>
                <Select value={funnelStage} onValueChange={(v) => setFunnelStage(v ?? "TOFU")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FUNNEL_STAGES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {category && (
              <div className="space-y-2">
                <Label>Framework</Label>
                <div className="flex flex-wrap gap-2">
                  {availableFrameworks.map((fw) => (
                    <button
                      key={fw}
                      type="button"
                      onClick={() => handleFrameworkSelect(fw)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-sm border transition-colors",
                        framework === fw
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border hover:border-primary/40 hover:bg-muted/50"
                      )}
                    >
                      {fw}
                    </button>
                  ))}
                </div>

                {frameworkWarning && (
                  <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-sm">
                    <AlertTriangle className="h-4 w-4 text-yellow-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-yellow-800 dark:text-yellow-200">{frameworkWarning}</p>
                      <div className="flex gap-2 mt-2">
                        <button type="button" onClick={() => { setFramework("PAS"); setFrameworkWarning(null) }} className="text-xs font-medium text-yellow-700 underline">
                          Usar PAS (recomendado)
                        </button>
                        <span className="text-yellow-600">·</span>
                        <button type="button" onClick={() => setFrameworkWarning(null)} className="text-xs text-yellow-600">
                          Manter AIDA
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label>Contexto adicional <span className="text-muted-foreground font-normal">(opcional)</span></Label>
              <Textarea
                placeholder="Instruções específicas, tom de voz, ângulo desejado, referências..."
                rows={3}
                value={additionalContext}
                onChange={(e) => setAdditionalContext(e.target.value)}
              />
            </div>

            <Button onClick={generateCopy} disabled={generating || !category || !framework} className="w-full gap-2">
              {generating ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Gerando 3 opções de copy...</>
              ) : (
                <><Sparkles className="h-4 w-4" /> Gerar 3 Opções com IA</>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Copies List */}
      {copies.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Sparkles className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Nenhuma copy ainda</p>
          <p className="text-sm mt-1">Clique em "Gerar Copy" para começar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {copies.map((copy) => {
            const options: CopyOption[] = JSON.parse(copy.options)
            const statusConf = STATUS_CONFIG[copy.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.DRAFT
            const StatusIcon = statusConf.icon
            const isExpanded = expandedCopy === copy.id

            return (
              <Card key={copy.id} className={cn("transition-all", copy.status === "APPROVED" && "border-green-200 dark:border-green-900")}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{copy.title}</span>
                        <Badge variant="outline" className="text-xs">{ALL_CATEGORIES.find(c => c.value === copy.category)?.label ?? copy.category}</Badge>
                        <Badge variant="outline" className="text-xs">{copy.funnelStage}</Badge>
                        {copy.framework && <Badge variant="outline" className="text-xs">{copy.framework}</Badge>}
                        <Badge variant={statusConf.color as "default" | "secondary" | "outline" | "destructive"} className="text-xs flex items-center gap-1">
                          <StatusIcon className="h-3 w-3" />
                          {statusConf.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        por {copy.user.name} · {new Date(copy.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {copy.status === "DRAFT" && (
                        <Button variant="outline" size="sm" onClick={() => requestApproval(copy.id)}>
                          <ThumbsUp className="h-3.5 w-3.5 mr-1.5" />
                          Enviar
                        </Button>
                      )}
                      {copy.status === "PENDING_APPROVAL" && userRole !== "ACCOUNT_MANAGER" && (
                        <>
                          <Button size="sm" onClick={() => setFeedbackDialog({ copyId: copy.id, action: "APPROVED" })}>
                            Aprovar
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setFeedbackDialog({ copyId: copy.id, action: "REJECTED" })}>
                            Rejeitar
                          </Button>
                        </>
                      )}
                      <button onClick={() => setExpandedCopy(isExpanded ? null : copy.id)} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {copy.feedback && (
                    <div className="mt-2 text-xs bg-muted/50 px-3 py-2 rounded-md text-muted-foreground">
                      Feedback: {copy.feedback}
                    </div>
                  )}

                  {isExpanded && (
                    <div className="mt-4">
                      <Separator className="mb-4" />
                      <Tabs defaultValue="0">
                        <TabsList>
                          {options.map((_, i) => (
                            <TabsTrigger key={i} value={String(i)}>
                              Opção {i + 1}
                              <span className={cn("ml-1.5 text-xs font-bold", options[i].score >= 80 ? "text-green-600" : options[i].score >= 60 ? "text-yellow-600" : "text-muted-foreground")}>
                                {options[i].score}%
                              </span>
                            </TabsTrigger>
                          ))}
                        </TabsList>
                        {options.map((opt, i) => (
                          <TabsContent key={i} value={String(i)}>
                            <div className="mt-3 space-y-3">
                              <div className="text-xs text-muted-foreground bg-muted/30 px-3 py-2 rounded-md">
                                <span className="font-medium">Potencial de conversão: {opt.score}%</span> — {opt.reasoning}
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
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Feedback Dialog */}
      <Dialog open={!!feedbackDialog} onOpenChange={(o) => !o && setFeedbackDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{feedbackDialog?.action === "APPROVED" ? "Aprovar Copy" : "Rejeitar Copy"}</DialogTitle>
            <DialogDescription>
              {feedbackDialog?.action === "APPROVED"
                ? "Adicione um comentário opcional antes de aprovar."
                : "Explique o motivo da rejeição para orientar a revisão."}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder={feedbackDialog?.action === "REJECTED" ? "Ex: Headline muito fraco, refazer com ângulo de dor..." : "Comentário opcional..."}
            rows={3}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setFeedbackDialog(null)}>Cancelar</Button>
            <Button
              onClick={() => feedbackDialog && updateStatus(feedbackDialog.copyId, feedbackDialog.action)}
              disabled={actionLoading || (feedbackDialog?.action === "REJECTED" && !feedbackText)}
            >
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : feedbackDialog?.action === "APPROVED" ? "Aprovar" : "Rejeitar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
