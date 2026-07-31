"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search, Plus } from "lucide-react"

export function DashboardSearch() {
  const router = useRouter()
  const [query, setQuery] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/projects?q=${encodeURIComponent(query.trim())}`)
    } else {
      router.push("/projects/new")
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center bg-muted/60 border border-border rounded-2xl p-1.5 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10 transition-all w-full"
    >
      <Search className="h-4 w-4 text-muted-foreground ml-2.5 mr-2 shrink-0" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar projeto ou começar um novo..."
        className="bg-transparent border-none focus:outline-none w-full text-sm placeholder:text-muted-foreground/60"
      />
      <button type="submit" className="btn-gradient shrink-0 flex items-center gap-1.5 h-9 px-4 rounded-xl text-sm font-medium">
        <Plus className="h-4 w-4" />
        Novo Projeto
      </button>
    </form>
  )
}
