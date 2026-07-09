"use client"

import { useEffect, useState } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Placeholder from "@tiptap/extension-placeholder"
import { Markdown } from "tiptap-markdown"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Bold, Italic, List, ListOrdered, Undo2, Redo2, Loader2, Sparkles, Save, Check,
} from "lucide-react"
import { cn } from "@/lib/utils"

function ToolbarButton({
  onClick,
  active,
  disabled,
  children,
  title,
}: {
  onClick: () => void
  active?: boolean
  disabled?: boolean
  children: React.ReactNode
  title: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "flex items-center justify-center h-7 w-7 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed",
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  )
}

export function CopyEditor({
  copyId,
  optionIndex,
  initialContent,
}: {
  copyId: string
  optionIndex: number
  initialContent: string
}) {
  const [feedback, setFeedback] = useState("")
  const [revising, setRevising] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [dirty, setDirty] = useState(false)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Edite a copy aqui..." }),
      Markdown.configure({ html: false }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class: "prose-sm max-w-none focus:outline-none min-h-[220px] text-sm leading-relaxed [&_p]:mb-2 [&_h1]:text-base [&_h1]:font-bold [&_h2]:text-sm [&_h2]:font-bold [&_h3]:text-sm [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_strong]:font-semibold",
      },
    },
    onUpdate: () => setDirty(true),
  })

  useEffect(() => {
    if (editor && initialContent) {
      editor.commands.setContent(initialContent)
      setDirty(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialContent])

  function getMarkdown(): string {
    // @ts-expect-error tiptap-markdown adiciona storage.markdown em runtime
    return editor?.storage.markdown.getMarkdown() ?? ""
  }

  async function saveEdit() {
    if (!editor) return
    setSaving(true)
    try {
      const res = await fetch(`/api/copies/${copyId}/option`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionIndex, content: getMarkdown() }),
      })
      if (!res.ok) { toast.error("Erro ao salvar edição"); return }
      setDirty(false)
      setSaved(true)
      toast.success("Edição salva!")
      setTimeout(() => setSaved(false), 2000)
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setSaving(false)
    }
  }

  async function requestRevision() {
    if (!editor || !feedback.trim()) return
    setRevising(true)
    try {
      const res = await fetch(`/api/copies/${copyId}/revise`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionIndex, currentContent: getMarkdown(), feedback: feedback.trim() }),
      })
      const json = await res.json()
      if (!res.ok) { toast.error(json.error ?? "Erro ao revisar com IA"); return }
      editor.commands.setContent(json.revisedContent)
      setDirty(true)
      setFeedback("")
      toast.success("Copy revisada pela IA!")
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setRevising(false)
    }
  }

  if (!editor) return null

  return (
    <div className="flex flex-col border border-border rounded-lg overflow-hidden bg-background animate-in fade-in slide-in-from-right-2 duration-300">
      {/* Toolbar */}
      <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-border bg-muted/30">
        <ToolbarButton title="Negrito" onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}>
          <Bold className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton title="Itálico" onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}>
          <Italic className="h-3.5 w-3.5" />
        </ToolbarButton>
        <div className="w-px h-4 bg-border mx-1" />
        <ToolbarButton title="Lista" onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}>
          <List className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton title="Lista numerada" onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")}>
          <ListOrdered className="h-3.5 w-3.5" />
        </ToolbarButton>
        <div className="w-px h-4 bg-border mx-1" />
        <ToolbarButton title="Desfazer" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
          <Undo2 className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton title="Refazer" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
          <Redo2 className="h-3.5 w-3.5" />
        </ToolbarButton>

        <div className="ml-auto">
          <Button size="sm" variant={dirty ? "default" : "outline"} onClick={saveEdit} disabled={saving || !dirty} className="gap-1.5 h-7 text-xs">
            {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : saved ? <Check className="h-3 w-3" /> : <Save className="h-3 w-3" />}
            {saved ? "Salvo" : "Salvar edição"}
          </Button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 p-4 overflow-y-auto max-h-[420px]">
        <EditorContent editor={editor} />
      </div>

      {/* Feedback IA */}
      <div className="border-t border-border p-3 space-y-2 bg-accent/20">
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Pedir ajuste pra IA
        </div>
        <div className="flex gap-2">
          <Textarea
            placeholder="Ex: deixe o hook mais provocativo, encurte o CTA, use um tom mais informal..."
            rows={2}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="resize-none text-sm"
          />
          <Button onClick={requestRevision} disabled={revising || !feedback.trim()} className="shrink-0 self-end gap-1.5">
            {revising ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
