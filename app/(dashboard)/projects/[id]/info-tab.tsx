"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Pencil, Loader2, Globe } from "lucide-react"
import { cn } from "@/lib/utils"

const FOCUS_OPTIONS = [
  "Geração de leads",
  "Vendas diretas",
  "Branding / awareness",
  "Retenção de clientes",
  "Lançamento de produto",
  "Tráfego para site",
  "Engajamento em redes sociais",
]

type Project = {
  id: string
  name: string
  clientName: string
  clientSite: string | null
  niche: string | null
  offer: string
  focus: string
  status: string
}

export function InfoTab({ project: initial }: { project: Project }) {
  const router = useRouter()
  const [project, setProject] = useState(initial)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  // form state
  const [name, setName] = useState(initial.name)
  const [clientName, setClientName] = useState(initial.clientName)
  const [clientSite, setClientSite] = useState(initial.clientSite ?? "")
  const [niche, setNiche] = useState(initial.niche ?? "")
  const [offer, setOffer] = useState(initial.offer)
  const [selectedFoci, setSelectedFoci] = useState<string[]>(
    initial.focus ? initial.focus.split(", ").filter(Boolean) : []
  )
  const [focusExtra, setFocusExtra] = useState(() => {
    // anything not in the predefined options goes to focusExtra
    const known = initial.focus.split(", ").filter((f) => FOCUS_OPTIONS.includes(f))
    const extra = initial.focus.split(", ").filter((f) => f && !FOCUS_OPTIONS.includes(f))
    return extra.join(", ")
  })
  const [status, setStatus] = useState(initial.status)

  function openEdit() {
    setName(project.name)
    setClientName(project.clientName)
    setClientSite(project.clientSite ?? "")
    setNiche(project.niche ?? "")
    setOffer(project.offer)
    setSelectedFoci(project.focus ? project.focus.split(", ").filter((f) => FOCUS_OPTIONS.includes(f)) : [])
    setFocusExtra(
      project.focus.split(", ").filter((f) => f && !FOCUS_OPTIONS.includes(f)).join(", ")
    )
    setStatus(project.status)
    setOpen(true)
  }

  function toggleFocus(opt: string) {
    setSelectedFoci((prev) =>
      prev.includes(opt) ? prev.filter((f) => f !== opt) : [...prev, opt]
    )
  }

  async function save() {
    if (!name.trim() || !clientName.trim() || !offer.trim()) {
      toast.error("Nome do projeto, cliente e oferta são obrigatórios")
      return
    }

    const focusParts = [...selectedFoci, ...(focusExtra.trim() ? [focusExtra.trim()] : [])]
    const focus = focusParts.join(", ")

    if (!focus) {
      toast.error("Selecione ao menos um foco")
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, clientName, clientSite, niche, offer, focus, status }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao salvar")
        return
      }
      setProject(json)
      setOpen(false)
      toast.success("Projeto atualizado!")
      router.refresh()
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="space-y-4">
        {/* Header com botão de editar */}
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">Briefing do Projeto</h2>
          <Button variant="outline" size="sm" onClick={openEdit} className="gap-2">
            <Pencil className="h-3.5 w-3.5" />
            Editar projeto
          </Button>
        </div>

        {/* Cards de leitura */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Informações do Cliente</CardTitle>
              <Badge variant={project.status === "ACTIVE" ? "default" : "secondary"} className="text-xs">
                {project.status === "ACTIVE" ? "Ativo" : "Arquivado"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Projeto", value: project.name },
              { label: "Cliente", value: project.clientName },
              { label: "Nicho", value: project.niche || "—" },
            ].map(({ label, value }) => (
              <div key={label} className="flex gap-4">
                <span className="text-sm font-medium text-muted-foreground w-16 shrink-0">{label}</span>
                <span className="text-sm">{value}</span>
              </div>
            ))}
            {project.clientSite && (
              <div className="flex gap-4">
                <span className="text-sm font-medium text-muted-foreground w-16 shrink-0">Site</span>
                <a
                  href={project.clientSite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {project.clientSite.replace(/^https?:\/\//, "")}
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Foco Atual da V4</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {project.focus.split(", ").filter(Boolean).map((f) => (
                <Badge key={f} variant="secondary" className="text-xs">{f}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Oferta</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap leading-relaxed">{project.offer}</p>
          </CardContent>
        </Card>
      </div>

      {/* Dialog de edição */}
      <Dialog open={open} onOpenChange={(o) => !o && setOpen(false)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Projeto</DialogTitle>
          </DialogHeader>

          <div className="space-y-5 pt-2">
            {/* Linha 1: nome do projeto + status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome do Projeto</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex: Campanha Q2 — Empresa X" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <div className="flex gap-2">
                  {["ACTIVE", "ARCHIVED"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={cn(
                        "flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-colors",
                        status === s
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border hover:border-primary/40 hover:bg-muted/50"
                      )}
                    >
                      {s === "ACTIVE" ? "Ativo" : "Arquivado"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Linha 2: cliente + site */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome do Cliente</Label>
                <Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Razão social ou nome da marca" />
              </div>
              <div className="space-y-2">
                <Label>Site <span className="text-muted-foreground font-normal">(opcional)</span></Label>
                <Input value={clientSite} onChange={(e) => setClientSite(e.target.value)} placeholder="https://..." />
              </div>
            </div>

            {/* Nicho */}
            <div className="space-y-2">
              <Label>Nicho <span className="text-muted-foreground font-normal">(opcional)</span></Label>
              <Input value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="ex: SaaS B2B, E-commerce moda, Clínica odontológica..." />
            </div>

            {/* Foco */}
            <div className="space-y-2">
              <Label>Foco Atual da V4</Label>
              <div className="grid grid-cols-1 gap-1.5">
                {FOCUS_OPTIONS.map((opt) => (
                  <div
                    key={opt}
                    onClick={() => toggleFocus(opt)}
                    className={cn(
                      "flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors",
                      selectedFoci.includes(opt) ? "border-primary bg-accent" : "border-border hover:border-primary/40"
                    )}
                  >
                    <Checkbox checked={selectedFoci.includes(opt)} onCheckedChange={() => toggleFocus(opt)} />
                    <span className="text-sm">{opt}</span>
                  </div>
                ))}
              </div>
              <Input
                value={focusExtra}
                onChange={(e) => setFocusExtra(e.target.value)}
                placeholder="Outros focos ou detalhes específicos..."
                className="mt-2"
              />
            </div>

            {/* Oferta */}
            <div className="space-y-2">
              <Label>Oferta</Label>
              <Textarea
                value={offer}
                onChange={(e) => setOffer(e.target.value)}
                placeholder="Descreva o produto/serviço, público-alvo, principal benefício, diferenciais..."
                rows={6}
              />
            </div>

            {/* Ações */}
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save} disabled={saving} className="gap-2">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {saving ? "Salvando..." : "Salvar alterações"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
