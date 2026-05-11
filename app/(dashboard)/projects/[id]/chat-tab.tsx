"use client"

import { useState, useRef, useEffect } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Plus, Send, Loader2, Bot, User } from "lucide-react"
import { cn } from "@/lib/utils"

type Chat = { id: string; title: string | null; updatedAt: Date }
type Message = { id: string; role: string; content: string; createdAt?: Date }

export function ChatTab({
  projectId,
  chats,
  setChats,
}: {
  projectId: string
  chats: Chat[]
  setChats: (fn: (prev: Chat[]) => Chat[]) => void
}) {
  const [activeChat, setActiveChat] = useState<Chat | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingChat, setLoadingChat] = useState(false)
  const [streaming, setStreaming] = useState(false)
  const [streamContent, setStreamContent] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, streamContent])

  async function openChat(chat: Chat) {
    setActiveChat(chat)
    setLoadingChat(true)
    try {
      const res = await fetch(`/api/chats/${chat.id}/messages`)
      const data = await res.json()
      setMessages(data)
    } catch {
      toast.error("Erro ao carregar mensagens")
    } finally {
      setLoadingChat(false)
    }
  }

  async function createChat() {
    setLoading(true)
    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, title: "Nova conversa" }),
      })
      const chat = await res.json()
      setChats((prev) => [chat, ...prev])
      setActiveChat(chat)
      setMessages([])
    } catch {
      toast.error("Erro ao criar chat")
    } finally {
      setLoading(false)
    }
  }

  async function sendMessage() {
    if (!input.trim() || !activeChat || streaming) return
    const userMsg = input.trim()
    setInput("")
    setMessages((prev) => [...prev, { id: Date.now().toString(), role: "user", content: userMsg }])
    setStreaming(true)
    setStreamContent("")

    try {
      const res = await fetch(`/api/chats/${activeChat.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMsg }),
      })

      if (!res.body) throw new Error("No stream")

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let full = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        full += chunk
        setStreamContent(full)
      }

      setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: full }])
      setStreamContent("")
    } catch {
      toast.error("Erro ao enviar mensagem")
    } finally {
      setStreaming(false)
    }
  }

  if (activeChat) {
    return (
      <div className="flex flex-col h-[600px]">
        <div className="flex items-center gap-3 mb-4 pb-4 border-b">
          <button onClick={() => setActiveChat(null)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← Voltar
          </button>
          <span className="font-medium text-sm">{activeChat.title ?? "Conversa"}</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 mb-4">
          {loadingChat ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : (
            <>
              {messages.map((msg) => (
                <div key={msg.id} className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "")}>
                  <div className={cn(
                    "flex items-center justify-center w-7 h-7 rounded-full shrink-0",
                    msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                  )}>
                    {msg.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>
                  <div className={cn(
                    "max-w-[80%] px-4 py-3 rounded-xl text-sm whitespace-pre-wrap",
                    msg.role === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm"
                  )}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {streaming && streamContent && (
                <div className="flex gap-3">
                  <div className="flex items-center justify-center w-7 h-7 rounded-full shrink-0 bg-muted">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="max-w-[80%] px-4 py-3 rounded-xl rounded-tl-sm text-sm bg-muted whitespace-pre-wrap">
                    {streamContent}
                    <span className="inline-block w-1.5 h-4 bg-foreground/60 ml-0.5 animate-pulse" />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite sua mensagem..."
            rows={2}
            className="resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
          />
          <Button onClick={sendMessage} disabled={!input.trim() || streaming} className="shrink-0 h-full">
            {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Chats do Projeto</h2>
        <Button onClick={createChat} disabled={loading} className="gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Novo Chat
        </Button>
      </div>

      {chats.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Nenhum chat ainda</p>
          <p className="text-sm mt-1">Inicie uma conversa sobre este projeto</p>
        </div>
      ) : (
        <div className="space-y-2">
          {chats.map((chat) => (
            <Card key={chat.id} className="cursor-pointer hover:border-primary/40 transition-colors" onClick={() => openChat(chat)}>
              <CardContent className="py-3 flex items-center gap-3">
                <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm flex-1">{chat.title ?? "Conversa"}</span>
                <span className="text-xs text-muted-foreground">{new Date(chat.updatedAt).toLocaleDateString("pt-BR")}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
