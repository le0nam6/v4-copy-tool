"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Loader2, ArrowLeft, ArrowRight, CheckCircle, Upload, X } from "lucide-react"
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

const schema = z.object({
  name: z.string().min(2, "Nome do projeto obrigatório"),
  clientName: z.string().min(2, "Nome do cliente obrigatório"),
  clientSite: z.string().url("URL inválida").optional().or(z.literal("")),
  niche: z.string().optional(),
  focus: z.string().min(1, "Selecione ao menos um foco"),
  focusExtra: z.string().optional(),
  offer: z.string().min(10, "Descreva a oferta com ao menos 10 caracteres"),
})

type FormData = z.infer<typeof schema>

const STEPS = ["Projeto", "Foco", "Oferta", "Arquivos", "Revisão"]

export default function NewProjectPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const submittingRef = useRef(false)
  const [selectedFoci, setSelectedFoci] = useState<string[]>([])
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [transcripts, setTranscripts] = useState<File[]>([])

  const { register, handleSubmit, trigger, getValues, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { focus: "" },
  })

  const focusValue = watch("focus")

  function toggleFocus(option: string) {
    const updated = selectedFoci.includes(option)
      ? selectedFoci.filter((f) => f !== option)
      : [...selectedFoci, option]
    setSelectedFoci(updated)
    setValue("focus", updated.join(", "))
  }

  async function nextStep() {
    const fieldsPerStep: (keyof FormData)[][] = [
      ["name", "clientName", "clientSite", "niche"],
      ["focus"],
      ["offer"],
      [],
    ]
    const valid = await trigger(fieldsPerStep[step] ?? [])
    if (valid) setStep((s) => s + 1)
  }

  async function onSubmit(data: FormData) {
    // Trava contra duplo-clique / duplo-submit — a atualização de `loading`
    // via setState só reflete no `disabled` do botão no próximo render, o
    // que deixa uma janela para dois cliques rápidos dispararem dois POSTs.
    if (submittingRef.current) return
    submittingRef.current = true
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("name", data.name)
      formData.append("clientName", data.clientName)
      formData.append("clientSite", data.clientSite ?? "")
      formData.append("niche", data.niche ?? "")
      formData.append("focus", data.focus)
      formData.append("focusExtra", data.focusExtra ?? "")
      formData.append("offer", data.offer)
      if (csvFile) formData.append("csv", csvFile)
      transcripts.forEach((f) => formData.append("transcripts", f))

      const res = await fetch("/api/projects", { method: "POST", body: formData })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error ?? "Erro ao criar projeto")
        return
      }
      toast.success("Projeto criado com sucesso!")
      router.push(`/projects/${json.id}`)
    } catch {
      toast.error("Erro interno")
    } finally {
      setLoading(false)
      submittingRef.current = false
    }
  }

  return (
    <div className="flex-1 p-8 max-w-2xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Novo Projeto</h1>
        <p className="text-muted-foreground mt-1">Configure o projeto do seu cliente</p>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn(
                "flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-colors",
                i < step ? "bg-primary text-primary-foreground" :
                i === step ? "bg-primary text-primary-foreground ring-2 ring-primary/30" :
                "bg-muted text-muted-foreground"
              )}>
                {i < step ? <CheckCircle className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span className={cn("text-xs hidden sm:block", i === step ? "text-foreground font-medium" : "text-muted-foreground")}>{s}</span>
              {i < STEPS.length - 1 && <div className={cn("h-px flex-1 mx-2 hidden sm:block", i < step ? "bg-primary" : "bg-border")} style={{ width: "24px" }} />}
            </div>
          ))}
        </div>
        <Progress value={((step) / (STEPS.length - 1)) * 100} className="h-1.5 mt-3" />
      </div>

      {/*
        Não usamos o submit nativo do form. Em um wizard com múltiplos
        <input>/<button> por etapa, depender do type="submit" nativo é frágil
        (Enter em qualquer campo, ou um botão sem type reconhecido, pode
        disparar submissão antes da etapa de revisão — causando criação de
        projeto duplicado). A criação só acontece pelo onClick explícito do
        botão "Criar Projeto".
      */}
      <form onSubmit={(e) => e.preventDefault()}>
        <Card>
          {/* Step 0: Project basics */}
          {step === 0 && (
            <>
              <CardHeader>
                <CardTitle>Informações do Projeto</CardTitle>
                <CardDescription>Nome do projeto e dados do cliente</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Nome do Projeto</Label>
                  <Input placeholder="ex: Campanha Q2 — Empresa X" {...register("name")} />
                  {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Nome do Cliente</Label>
                  <Input placeholder="Razão social ou nome da marca" {...register("clientName")} />
                  {errors.clientName && <p className="text-sm text-destructive">{errors.clientName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Site do Cliente <span className="text-muted-foreground font-normal">(opcional)</span></Label>
                  <Input placeholder="https://..." {...register("clientSite")} />
                  {errors.clientSite && <p className="text-sm text-destructive">{errors.clientSite.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Nicho <span className="text-muted-foreground font-normal">(opcional)</span></Label>
                  <Input placeholder="ex: SaaS B2B, E-commerce moda, Clínica odontológica..." {...register("niche")} />
                </div>
              </CardContent>
            </>
          )}

          {/* Step 1: Focus */}
          {step === 1 && (
            <>
              <CardHeader>
                <CardTitle>Foco Atual da V4</CardTitle>
                <CardDescription>O que estamos priorizando para este cliente agora?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-2">
                  {FOCUS_OPTIONS.map((opt) => (
                    <div
                      key={opt}
                      onClick={() => toggleFocus(opt)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
                        selectedFoci.includes(opt) ? "border-primary bg-accent" : "border-border hover:border-primary/40"
                      )}
                    >
                      <Checkbox checked={selectedFoci.includes(opt)} onCheckedChange={() => toggleFocus(opt)} />
                      <span className="text-sm">{opt}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <Label>Detalhes adicionais <span className="text-muted-foreground font-normal">(opcional)</span></Label>
                  <Textarea
                    placeholder="Explique o contexto atual, metas específicas, restrições..."
                    rows={3}
                    {...register("focusExtra")}
                  />
                </div>
                {errors.focus && <p className="text-sm text-destructive">Selecione ao menos um foco</p>}
              </CardContent>
            </>
          )}

          {/* Step 2: Offer */}
          {step === 2 && (
            <>
              <CardHeader>
                <CardTitle>Oferta do Cliente</CardTitle>
                <CardDescription>Descreva o produto/serviço e a proposta de valor principal</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Descrição da Oferta</Label>
                  <Textarea
                    placeholder="Descreva o produto ou serviço, o público-alvo, o principal benefício, diferenciais, preço, garantias, etc."
                    rows={8}
                    {...register("offer")}
                  />
                  {errors.offer && <p className="text-sm text-destructive">{errors.offer.message}</p>}
                </div>
              </CardContent>
            </>
          )}

          {/* Step 3: Files */}
          {step === 3 && (
            <>
              <CardHeader>
                <CardTitle>Dados de Campanha</CardTitle>
                <CardDescription>Faça upload dos dados históricos para personalizar as copies</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Dados de Campanha (CSV) <span className="text-muted-foreground font-normal">(opcional)</span></Label>
                  <label className={cn(
                    "flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
                    csvFile ? "border-primary bg-accent" : "border-border hover:border-primary/40 hover:bg-muted/30"
                  )}>
                    <div className="flex flex-col items-center gap-1.5">
                      {csvFile ? (
                        <>
                          <CheckCircle className="h-6 w-6 text-primary" />
                          <span className="text-sm font-medium">{csvFile.name}</span>
                          <span className="text-xs text-muted-foreground">{(csvFile.size / 1024).toFixed(1)} KB</span>
                        </>
                      ) : (
                        <>
                          <Upload className="h-6 w-6 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">Clique para selecionar CSV</span>
                        </>
                      )}
                    </div>
                    <input type="file" accept=".csv" className="hidden" onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)} />
                  </label>
                </div>

                <div className="space-y-2">
                  <Label>Transcrições de Check-in (até 5) <span className="text-muted-foreground font-normal">(opcional)</span></Label>
                  <label className={cn(
                    "flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
                    "border-border hover:border-primary/40 hover:bg-muted/30"
                  )}>
                    <div className="flex flex-col items-center gap-1">
                      <Upload className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Selecionar arquivos TXT/PDF</span>
                    </div>
                    <input type="file" accept=".txt,.pdf,.doc,.docx" multiple className="hidden" onChange={(e) => {
                      const files = Array.from(e.target.files ?? []).slice(0, 5)
                      setTranscripts(files)
                    }} />
                  </label>
                  {transcripts.length > 0 && (
                    <div className="space-y-1.5 mt-2">
                      {transcripts.map((f, i) => (
                        <div key={i} className="flex items-center justify-between text-sm bg-muted/50 px-3 py-2 rounded-md">
                          <span className="truncate">{f.name}</span>
                          <button type="button" onClick={() => setTranscripts(transcripts.filter((_, j) => j !== i))}>
                            <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <>
              <CardHeader>
                <CardTitle>Revisão Final</CardTitle>
                <CardDescription>Confirme os dados antes de criar o projeto</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { label: "Projeto", value: getValues("name") },
                    { label: "Cliente", value: getValues("clientName") },
                    { label: "Site", value: getValues("clientSite") || "—" },
                    { label: "Nicho", value: getValues("niche") || "—" },
                    { label: "Foco", value: getValues("focus") },
                    { label: "Oferta", value: getValues("offer"), multiline: true },
                  ].map(({ label, value, multiline }) => (
                    <div key={label} className="flex gap-3">
                      <span className="text-sm font-medium w-20 shrink-0 text-muted-foreground">{label}</span>
                      <span className={cn("text-sm flex-1", multiline ? "whitespace-pre-wrap line-clamp-4" : "")}>{value}</span>
                    </div>
                  ))}
                  <div className="flex gap-3">
                    <span className="text-sm font-medium w-20 shrink-0 text-muted-foreground">Arquivos</span>
                    <span className="text-sm">{(csvFile ? 1 : 0) + transcripts.length} arquivo(s)</span>
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>

        <div className="flex items-center justify-between mt-6">
          <Button type="button" variant="ghost" onClick={() => step === 0 ? router.back() : setStep((s) => s - 1)} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {step === 0 ? "Cancelar" : "Voltar"}
          </Button>

          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={nextStep} className="gap-2">
              Próximo
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" onClick={handleSubmit(onSubmit)} disabled={loading} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
              Criar Projeto
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
