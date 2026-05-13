"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { MessageSquare, Plus, Send, Loader2, Bot, User, Copy, Quote, Check, X } from "lucide-react"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

type Chat = { id: string; title: string | null; updatedAt: Date }
type Message = { id: string; role: string; content: string; createdAt?: Date }

/* ─── Markdown renderer ─────────────────────────────────────── */
function MdContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h1 className="text-base font-bold mt-4 mb-2 first:mt-0">{children}</h1>,
        h2: ({ children }) => <h2 className="text-sm font-bold mt-4 mb-1.5 first:mt-0 border-b border-border/50 pb-1">{children}</h2>,
        h3: ({ children }) => <h3 className="text-sm font-semibold mt-3 mb-1 first:mt-0">{children}</h3>,
        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
        ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-0.5">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-0.5">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-primary/40 pl-3 my-2 text-muted-foreground italic">
            {children}
          </blockquote>
        ),
        code: ({ children, className }) => {
          const isBlock = className?.includes("language-")
          if (isBlock) {
            return (
              <pre className="bg-background/60 border border-border rounded-md p-3 my-2 overflow-x-auto text-xs font-mono">
                <code>{children}</code>
              </pre>
            )
          }
          return (
            <code className="bg-background/60 border border-border px-1 py-0.5 rounded text-xs font-mono">
              {children}
            </code>
          )
        },
        table: ({ children }) => (
          <div className="overflow-x-auto my-3">
            <table className="w-full text-xs border-collapse border border-border rounded-md overflow-hidden">
              {children}
            </table>
          </div>
        ),
        thead: ({ children }) => <thead className="bg-muted/60">{children}</thead>,
        tr: ({ children }) => <tr className="border-b border-border last:border-0">{children}</tr>,
        th: ({ children }) => <th className="px-3 py-2 text-left font-semibold">{children}</th>,
        td: ({ children }) => <td className="px-3 py-2">{children}</td>,
        hr: () => <hr className="border-border my-3" />,
        a: ({ children, href }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:no-underline">
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  )
}

/* ─── Bubble de mensagem ─────────────────────────────────────── */
function MessageBubble({
  msg,
  onCopy,
  onQuote,
}: {
  msg: Message
  onCopy: (content: string) => void
  onQuote: (content: string) => void
}) {
  const [copied, setCopied] = useState(false)
  const isUser = msg.role === "user"

  function handleCopy() {
    navigator.clipboard.writeText(msg.content)
    setCopied(true)
    onCopy(msg.content)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={cn("group flex gap-2.5", isUser ? "flex-row-reverse" : "")}>
      {/* Avatar */}
      <div className={cn(
        "flex items-center justify-center w-7 h-7 rounded-full shrink-0 mt-0.5",
        isUser ? "bg-primary text-primary-foreground" : "bg-muted border border-border"
      )}>
        {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
      </div>

      <div className={cn("flex flex-col gap-1 max-w-[82%]", isUser ? "items-end" : "items-start")}>
        {/* Bubble */}
        <div className={cn(
          "px-4 py-3 rounded-2xl text-sm",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-muted rounded-tl-sm"
        )}>
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
          ) : (
            <div className="prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              <MdContent content={msg.content} />
            </div>
          )}
        </div>

        {/* Ações — aparecem no hover */}
        <div className={cn(
          "flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
          isUser ? "flex-row-reverse" : ""
        )}>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Copiar mensagem"
          >
            {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copiado!" : "Copiar"}
          </button>
          <button
            onClick={() => onQuote(msg.content)}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Citar mensagem"
          >
            <Quote className="h-3 w-3" />
            Citar
          </button>
        </div>
      </div>
    </div>
  )
}

/* ─── Streaming bubble ───────────────────────────────────────── */
function StreamingBubble({ content }: { content: string }) {
  return (
    <div className="flex gap-2.5">
      <div className="flex items-center justify-center w-7 h-7 rounded-full shrink-0 mt-0.5 bg-muted border border-border">
        <Bot className="h-3.5 w-3.5" />
      </div>
      <div className="max-w-[82%] px-4 py-3 rounded-2xl rounded-tl-sm text-sm bg-muted">
        <div className="prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
          <MdContent content={content} />
        </div>
        <span className="inline-block w-1.5 h-3.5 bg-foreground/50 ml-0.5 align-middle animate-pulse rounded-sm" />
      </div>
    </div>
  )
}

/* ─── Input com citação ──────────────────────────────────────── */
function ChatInput({
  value,
  onChange,
  onSend,
  streaming,
  quote,
  onClearQuote,
}: {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  streaming: boolean
  quote: string | null
  onClearQuote: () => void
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (quote) textareaRef.current?.focus()
  }, [quote])

  return (
    <div className="flex flex-col gap-2">
      {/* Citação */}
      {quote && (
        <div className="flex items-start gap-2 px-3 py-2 bg-primary/5 border border-primary/20 rounded-lg text-xs text-muted-foreground">
          <Quote className="h-3 w-3 shrink-0 mt-0.5 text-primary/60" />
          <p className="flex-1 line-clamp-2 leading-relaxed">
            {quote.slice(0, 200)}{quote.length > 200 ? "…" : ""}
          </p>
          <button onClick={onClearQuote} className="shrink-0 hover:text-foreground transition-colors">
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Digite sua mensagem... (Enter para enviar, Shift+Enter para nova linha)"
          rows={2}
          className="resize-none text-sm"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              onSend()
            }
          }}
        />
        <Button
          onClick={onSend}
          disabled={!value.trim() || streaming}
          className="shrink-0 h-full px-4"
        >
          {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}

/* ─── Chat principal ─────────────────────────────────────────── */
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
  const [quote, setQuote] = useState<string | null>(null)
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

  const handleQuote = useCallback((content: string) => {
    setQuote(content)
  }, [])

  const handleCopy = useCallback((_content: string) => {
    toast.success("Copiado para a área de transferência")
  }, [])

  async function sendMessage() {
    if (!input.trim() || !activeChat || streaming) return

    // Monta mensagem com citação se houver
    const userMsg = quote
      ? `> ${quote.split("\n").slice(0, 3).join("\n> ")}\n\n${input.trim()}`
      : input.trim()

    setInput("")
    setQuote(null)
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
        full += decoder.decode(value)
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

  /* ── Tela de chat ativo ── */
  if (activeChat) {
    return (
      <div className="flex flex-col h-[640px]">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4 pb-3 border-b">
          <button
            onClick={() => { setActiveChat(null); setMessages([]); setQuote(null) }}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Voltar
          </button>
          <div className="w-px h-4 bg-border" />
          <span className="font-medium text-sm">{activeChat.title ?? "Conversa"}</span>
        </div>

        {/* Mensagens */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
          {loadingChat ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <MessageSquare className="h-8 w-8 mb-3 opacity-30" />
              <p className="text-sm font-medium">Comece a conversa</p>
              <p className="text-xs mt-1 max-w-xs">Pergunte sobre estratégias, copies, análises ou qualquer coisa sobre o projeto.</p>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  msg={msg}
                  onCopy={handleCopy}
                  onQuote={handleQuote}
                />
              ))}
              {streaming && streamContent && <StreamingBubble content={streamContent} />}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Input */}
        <ChatInput
          value={input}
          onChange={setInput}
          onSend={sendMessage}
          streaming={streaming}
          quote={quote}
          onClearQuote={() => setQuote(null)}
        />
      </div>
    )
  }

  /* ── Lista de chats ── */
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Chats do Projeto</h2>
        <Button onClick={createChat} disabled={loading} size="sm" className="gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Novo Chat
        </Button>
      </div>

      {chats.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Nenhum chat ainda</p>
          <p className="text-sm mt-1">Inicie uma conversa sobre este projeto</p>
          <Button onClick={createChat} disabled={loading} variant="outline" size="sm" className="mt-4 gap-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Iniciar conversa
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {chats.map((chat) => (
            <Card
              key={chat.id}
              className="cursor-pointer hover:border-primary/40 transition-colors"
              onClick={() => openChat(chat)}
            >
              <CardContent className="py-3 flex items-center gap-3">
                <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm flex-1">{chat.title ?? "Conversa"}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(chat.updatedAt).toLocaleDateString("pt-BR")}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
