"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Globe, Calendar, MoreVertical, Trash2, Loader2 } from "lucide-react"

type Project = {
  id: string
  name: string
  clientName: string
  clientSite: string | null
  offer: string
  niche: string | null
  status: string
  updatedAt: Date
  _count: { copies: number; chats: number }
}

export function ProjectsGrid({ initialProjects }: { initialProjects: Project[] }) {
  const router = useRouter()
  const [projects, setProjects] = useState(initialProjects)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const projectToDelete = projects.find((p) => p.id === confirmId)

  async function deleteProject() {
    if (!confirmId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/projects/${confirmId}`, { method: "DELETE" })
      if (!res.ok) { toast.error("Erro ao excluir projeto"); return }
      setProjects((prev) => prev.filter((p) => p.id !== confirmId))
      toast.success("Projeto excluído")
      setConfirmId(null)
      router.refresh()
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setDeleting(false)
    }
  }

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-muted-foreground text-sm mt-2">Nenhum projeto ainda.</p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {projects.map((p, i) => (
          <div
            key={p.id}
            className="relative group animate-in fade-in slide-in-from-bottom-2 duration-500"
            style={{ animationDelay: `${Math.min(i, 8) * 60}ms`, animationFillMode: "backwards" }}
          >
            <Link href={`/projects/${p.id}`}>
              <Card className="hover:border-primary/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer h-full">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0 pr-6">
                      <h3 className="font-semibold truncate">{p.name}</h3>
                      <p className="text-sm text-muted-foreground truncate">{p.clientName}</p>
                    </div>
                    <Badge variant={p.status === "ACTIVE" ? "default" : "secondary"} className="shrink-0 text-xs">
                      {p.status === "ACTIVE" && (
                        <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-primary-foreground animate-pulse" />
                      )}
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

            {/* Menu de ações — aparece no hover */}
            <button
              onClick={(e) => { e.preventDefault(); setConfirmId(p.id) }}
              className="absolute top-3 right-3 p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-all"
              title="Excluir projeto"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Dialog de confirmação */}
      <Dialog open={!!confirmId} onOpenChange={(o) => !o && setConfirmId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir projeto?</DialogTitle>
            <DialogDescription>
              Isso vai excluir <span className="font-medium text-foreground">"{projectToDelete?.name}"</span> e todas as copies e chats vinculados. Essa ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={() => setConfirmId(null)}>Cancelar</Button>
            <Button
              variant="destructive"
              onClick={deleteProject}
              disabled={deleting}
              className="bg-destructive/90 hover:bg-destructive text-white"
            >
              {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
              Excluir projeto
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
