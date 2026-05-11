"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, FileSpreadsheet, Calendar } from "lucide-react"

type ProjectFile = { id: string; name: string; type: string; createdAt: Date }

export function FilesTab({ files, projectId }: { files: ProjectFile[]; projectId: string }) {
  if (files.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <FileText className="h-10 w-10 mx-auto mb-3 opacity-30" />
        <p className="font-medium">Nenhum arquivo enviado</p>
        <p className="text-sm mt-1">Faça upload de CSVs e transcrições ao criar ou editar o projeto</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {files.map((file) => (
        <Card key={file.id}>
          <CardContent className="py-3 flex items-center gap-3">
            {file.type === "CAMPAIGN_CSV" ? (
              <FileSpreadsheet className="h-5 w-5 text-green-600 shrink-0" />
            ) : (
              <FileText className="h-5 w-5 text-blue-600 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
            </div>
            <Badge variant="outline" className="text-xs shrink-0">
              {file.type === "CAMPAIGN_CSV" ? "CSV Campanha" : "Transcrição"}
            </Badge>
            <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(file.createdAt).toLocaleDateString("pt-BR")}
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
