"use client"

import { useState, useRef } from "react"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import {
  FileText, FileSpreadsheet, Calendar, Upload, Loader2, Trash2, Plus, X, CheckCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

type ProjectFile = { id: string; name: string; type: string; createdAt: Date }

const TYPE_CONFIG = {
  CAMPAIGN_CSV: {
    label: "CSV Campanha",
    icon: FileSpreadsheet,
    color: "text-green-600",
  },
  CHECKIN_TRANSCRIPT: {
    label: "Transcrição",
    icon: FileText,
    color: "text-blue-600",
  },
} as const

export function FilesTab({
  files: initialFiles,
  projectId,
}: {
  files: ProjectFile[]
  projectId: string
}) {
  const [files, setFiles] = useState(initialFiles)
  const [uploading, setUploading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<ProjectFile | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [showUpload, setShowUpload] = useState(false)
  const [csvFile, setCsvFile] = useState<File | null>(null)
  const [transcripts, setTranscripts] = useState<File[]>([])

  const csvRef = useRef<HTMLInputElement>(null)
  const transcriptRef = useRef<HTMLInputElement>(null)

  const totalSelected = (csvFile ? 1 : 0) + transcripts.length

  function handleCsvChange(e: React.ChangeEvent<HTMLInputElement>) {
    setCsvFile(e.target.files?.[0] ?? null)
    e.target.value = ""
  }

  function handleTranscriptsChange(e: React.ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(e.target.files ?? [])
    setTranscripts((prev) => {
      const existing = new Set(prev.map((f) => f.name))
      const merged = [...prev, ...incoming.filter((f) => !existing.has(f.name))]
      return merged.slice(0, 10)
    })
    e.target.value = ""
  }

  function resetUpload() {
    setCsvFile(null)
    setTranscripts([])
    setShowUpload(false)
  }

  async function upload() {
    if (totalSelected === 0) { toast.error("Selecione ao menos um arquivo"); return }
    setUploading(true)
    try {
      const formData = new FormData()
      if (csvFile) formData.append("csv", csvFile)
      transcripts.forEach((f) => formData.append("transcripts", f))

      const res = await fetch(`/api/projects/${projectId}/files`, { method: "POST", body: formData })
      const json = await res.json()
      if (!res.ok) { toast.error(json.error ?? "Erro ao fazer upload"); return }

      setFiles((prev) => [...(json as ProjectFile[]), ...prev])
      toast.success(`${json.length} arquivo${json.length !== 1 ? "s" : ""} enviado${json.length !== 1 ? "s" : ""}!`)
      resetUpload()
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setUploading(false)
    }
  }

  async function deleteFile() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/projects/${projectId}/files`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: deleteTarget.id }),
      })
      if (!res.ok) { toast.error("Erro ao excluir arquivo"); return }
      setFiles((prev) => prev.filter((f) => f.id !== deleteTarget.id))
      toast.success("Arquivo excluído")
      setDeleteTarget(null)
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">
            Arquivos
            {files.length > 0 && (
              <span className="text-muted-foreground font-normal text-base ml-2">({files.length})</span>
            )}
          </h2>
          <Button
            size="sm"
            variant={showUpload ? "outline" : "default"}
            onClick={() => setShowUpload((v) => !v)}
            className="gap-2"
          >
            {showUpload ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showUpload ? "Fechar" : "Enviar arquivos"}
          </Button>
        </div>

        {/* Painel de upload */}
        {showUpload && (
          <Card className="border-primary/20 bg-accent/30">
            <CardContent className="pt-5 space-y-5">
              {/* CSV */}
              <div className="space-y-2">
                <p className="text-sm font-medium">CSV de campanha</p>
                <div
                  onClick={() => csvRef.current?.click()}
                  className={cn(
                    "flex items-center gap-3 p-3 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
                    csvFile
                      ? "border-green-400 bg-green-50 dark:bg-green-900/20"
                      : "border-border hover:border-primary/40 hover:bg-muted/30"
                  )}
                >
                  {csvFile ? (
                    <>
                      <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                      <span className="text-sm font-medium flex-1 truncate">{csvFile.name}</span>
                      <span className="text-xs text-muted-foreground shrink-0">{(csvFile.size / 1024).toFixed(1)} KB</span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setCsvFile(null) }}
                        className="shrink-0 hover:text-destructive transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="h-5 w-5 text-muted-foreground shrink-0" />
                      <span className="text-sm text-muted-foreground">Clique para selecionar um arquivo .csv</span>
                    </>
                  )}
                </div>
                <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={handleCsvChange} />
              </div>

              {/* Transcrições */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Transcrições de check-in</p>
                  <span className="text-xs text-muted-foreground">{transcripts.length}/10</span>
                </div>

                {transcripts.length > 0 && (
                  <div className="space-y-1.5">
                    {transcripts.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm">
                        <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                        <span className="flex-1 truncate font-medium">{f.name}</span>
                        <span className="text-xs text-muted-foreground shrink-0">{(f.size / 1024).toFixed(1)} KB</span>
                        <button
                          type="button"
                          onClick={() => setTranscripts((prev) => prev.filter((_, j) => j !== i))}
                          className="shrink-0 hover:text-destructive transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => transcriptRef.current?.click()}
                  disabled={transcripts.length >= 10}
                  className={cn(
                    "w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-lg text-sm transition-colors",
                    transcripts.length >= 10
                      ? "border-border opacity-40 cursor-not-allowed"
                      : "border-border hover:border-primary/40 hover:bg-muted/30 cursor-pointer text-muted-foreground"
                  )}
                >
                  <Upload className="h-4 w-4" />
                  {transcripts.length === 0 ? "Selecionar arquivos TXT, PDF, DOC..." : "Adicionar mais arquivos"}
                </button>
                <input
                  ref={transcriptRef}
                  type="file"
                  accept=".txt,.pdf,.doc,.docx,.md"
                  multiple
                  className="hidden"
                  onChange={handleTranscriptsChange}
                />
              </div>

              <Button onClick={upload} disabled={uploading || totalSelected === 0} className="w-full gap-2">
                {uploading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Enviando...</>
                ) : (
                  <><Upload className="h-4 w-4" /> Enviar {totalSelected > 0 ? `${totalSelected} arquivo${totalSelected !== 1 ? "s" : ""}` : "arquivos"}</>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Lista de arquivos */}
        {files.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <FileText className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Nenhum arquivo enviado</p>
            <p className="text-sm mt-1">Envie CSVs de campanha e transcrições de check-in</p>
          </div>
        ) : (
          <div className="space-y-2">
            {files.map((file) => {
              const conf = TYPE_CONFIG[file.type as keyof typeof TYPE_CONFIG]
              const Icon = conf?.icon ?? FileText
              return (
                <Card key={file.id} className="group">
                  <CardContent className="py-3 flex items-center gap-3">
                    <Icon className={cn("h-5 w-5 shrink-0", conf?.color ?? "text-muted-foreground")} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {conf?.label ?? file.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(file.createdAt).toLocaleDateString("pt-BR")}
                    </span>
                    <button
                      onClick={() => setDeleteTarget(file)}
                      className="shrink-0 p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-all"
                      title="Excluir arquivo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Dialog de confirmação de exclusão */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir arquivo?</DialogTitle>
            <DialogDescription>
              O arquivo <span className="font-medium text-foreground">"{deleteTarget?.name}"</span> será removido permanentemente. Essa ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={deleteFile} disabled={deleting}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
              Excluir
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
