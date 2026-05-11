"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Project = {
  clientName: string
  clientSite: string | null
  niche: string | null
  offer: string
  focus: string
}

export function InfoTab({ project }: { project: Project }) {
  const fields = [
    { label: "Cliente", value: project.clientName },
    { label: "Site", value: project.clientSite || "—" },
    { label: "Nicho", value: project.niche || "—" },
  ]

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Informações do Cliente</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {fields.map(({ label, value }) => (
            <div key={label} className="flex gap-4">
              <span className="text-sm font-medium text-muted-foreground w-16 shrink-0">{label}</span>
              <span className="text-sm">{value}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Oferta</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm whitespace-pre-wrap">{project.offer}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Foco Atual da V4</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm whitespace-pre-wrap">{project.focus}</p>
        </CardContent>
      </Card>
    </div>
  )
}
