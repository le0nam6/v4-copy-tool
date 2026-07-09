"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Sparkles, Trash2, Send, Globe2, FolderOpen } from "lucide-react"
import { cn } from "@/lib/utils"

type Preference = { id: string; content: string; projectId: string | null; createdAt: string }

export function AIPreferencesDialog({
  open,
  onOpenChange,
  projectId,
  projectName,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  projectId?: string
  projectName?: string
}) {
  const [preferences, setPreferences] = useState<Preference[]>([])
  const [loading, setLoading] = useState(true)
  const [input, setInput] = useState("")
  const [scope, setScope] = useState<"general" | "project">(projectId ? "project" : "general")
  const [sending, setSending] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setScope(projectId ? "project" : "general")
    setLoading(true)
    const qs = projectId ? `?projectId=${projectId}` : ""
    fetch(`/api/preferences${qs}`)
      .then((r) => r.json())
      .then((data) => setPreferences(Array.isArray(data) ? data : []))
      .catch(() => toast.error("Erro ao carregar preferências"))
      .finally(() => setLoading(false))
  }, [open, projectId])

  async function addPreference() {
    if (!input.trim()) return
    setSending(true)
    try {
      const res = await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input.trim(), projectId: scope === "project" ? projectId : null }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao salvar preferência")
        return
      }
      setPreferences((prev) => [json, ...prev])
      setInput("")
      toast.success("Preferência aprendida!")
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setSending(false)
    }
  }

  async function removePreference(id: string) {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/preferences/${id}`, { method: "DELETE" })
      if (!res.ok) { toast.error("Erro ao remover"); return }
      setPreferences((prev) => prev.filter((p) => p.id !== id))
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setDeletingId(null)
    }
  }

  const generalPrefs = preferences.filter((p) => !p.projectId)
  const projectPrefs = preferences.filter((p) => p.projectId)

  function PreferenceItem({ p, i }: { p: Preference; i: number }) {
    return (
      <div
        key={p.id}
        className="group flex items-start gap-2 p-3 rounded-lg border border-border bg-muted/30 text-sm animate-in fade-in slide-in-from-bottom-1 duration-300"
        style={{ animationDelay: `${Math.min(i, 6) * 40}ms`, animationFillMode: "backwards" }}
      >
        <p className="flex-1 leading-relaxed">{p.content}</p>
        <button
          onClick={() => removePreference(p.id)}
          disabled={deletingId === p.id}
          className="shrink-0 p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-all"
          title="Remover preferência"
        >
          {deletingId === p.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        </button>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Preferências de IA
          </DialogTitle>
          <DialogDescription>
            Conte pra IA como você gosta que ela escreva. Preferências gerais valem para todos os projetos; preferências de projeto valem só para {projectName ? `"${projectName}"` : "este projeto"}.
          </DialogDescription>
        </DialogHeader>

        {projectId && (
          <div className="flex gap-1.5 shrink-0 p-1 bg-muted rounded-lg">
            <button
              type="button"
              onClick={() => setScope("general")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-md transition-colors",
                scope === "general" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Globe2 className="h-3.5 w-3.5" />
              Geral (todos os projetos)
            </button>
            <button
              type="button"
              onClick={() => setScope("project")}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-md transition-colors",
                scope === "project" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <FolderOpen className="h-3.5 w-3.5" />
              Só este projeto
            </button>
          </div>
        )}

        <div className="flex gap-2 shrink-0">
          <Textarea
            placeholder={
              scope === "project"
                ? "Ex: para este cliente, sempre mencione o nome da marca no headline..."
                : "Ex: prefiro headlines mais curtas, evite jargão de marketing, sempre inclua um CTA no final..."
            }
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                addPreference()
              }
            }}
            className="resize-none"
          />
          <Button onClick={addPreference} disabled={sending || !input.trim()} className="shrink-0 self-end gap-1.5">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto -mx-6 px-6 space-y-4 min-h-[200px]">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : preferences.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Nenhuma preferência ainda.</p>
              <p className="text-xs mt-1">Escreva algo acima para começar a ensinar a IA.</p>
            </div>
          ) : (
            <>
              {projectPrefs.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                    <FolderOpen className="h-3 w-3" />
                    {projectName ?? "Este projeto"}
                  </p>
                  {projectPrefs.map((p, i) => <PreferenceItem key={p.id} p={p} i={i} />)}
                </div>
              )}
              {generalPrefs.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                    <Globe2 className="h-3 w-3" />
                    Geral
                  </p>
                  {generalPrefs.map((p, i) => <PreferenceItem key={p.id} p={p} i={i} />)}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
