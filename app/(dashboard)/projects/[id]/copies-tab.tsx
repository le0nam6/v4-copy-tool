"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  Plus, Loader2, Copy, CheckCircle, XCircle, Clock, ChevronDown, ChevronUp,
  Sparkles, AlertTriangle, ThumbsUp, Check, Info,
} from "lucide-react"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { CopyEditor } from "@/components/copy-editor"

/* ─── Dados de categorias ─────────────────────────────────────── */
const CATEGORIES_PAID = [
  { value: "STATIC", label: "Estático (imagem)" },
  { value: "CAROUSEL", label: "Carrossel" },
  { value: "AI_VIDEO_SCRIPT", label: "Script Vídeo IA" },
  { value: "RECORDED_VIDEO_SCRIPT", label: "Script Vídeo Gravado" },
  { value: "LANDING_PAGE", label: "Landing Page" },
  { value: "EMAIL_MARKETING", label: "Email Marketing" },
]

const CATEGORIES_GOOGLE = [
  { value: "GOOGLE_RSA", label: "RSA (Pesquisa Responsivo)" },
  { value: "GOOGLE_DISPLAY", label: "Display / Demand Gen" },
  { value: "GOOGLE_EXTENSIONS", label: "Extensões de Anúncio" },
]

const CATEGORIES_ORGANIC = [
  { value: "FEED_POST", label: "Post de Feed" },
  { value: "STORIES", label: "Stories" },
  { value: "REELS_SCRIPT", label: "Script Reels/TikTok" },
  { value: "LINKEDIN_POST", label: "Post LinkedIn" },
  { value: "SEO_ARTICLE", label: "Artigo SEO/Blog" },
  { value: "THREAD", label: "Thread (X/LinkedIn)" },
  { value: "WHATSAPP", label: "Mensagem WhatsApp" },
]

const ALL_CATEGORIES = [...CATEGORIES_PAID, ...CATEGORIES_GOOGLE, ...CATEGORIES_ORGANIC]

/* ─── Frameworks + tooltips ───────────────────────────────────── */
const FRAMEWORK_TIPS: Record<string, string> = {
  // Pago
  "AIDA": "Atenção → Interesse → Desejo → Ação. Estrutura clássica que funciona em qualquer canal. Melhor para TOFU/MOFU, quando o público ainda não conhece o produto.",
  "PAS": "Problema → Agitação → Solução. Começa pela dor do público, amplifica o desconforto e apresenta o produto como saída. Ótimo para públicos com dor clara e consciente.",
  "FAB": "Features (características) → Advantages (vantagens) → Benefits (benefícios reais). Conecta o que o produto tem ao que o cliente ganha de verdade.",
  "Before-After-Bridge": "Descreve o estado atual (ruim), o estado desejado e o produto como ponte entre os dois. Poderoso para transformação e resultados visuais.",
  "Hook-Story-Offer": "Gancho de atenção + narrativa pessoal que cria identificação + oferta como solução natural. Converte bem em TOFU/MOFU, especialmente em vídeo.",
  "Educar-Engajar-Converter": "Carrossel progressivo: educa no início (valor), engaja no meio (identificação), converte no final (oferta). Funciona bem para nichos técnicos.",
  "Problema-Agitação-Solução": "Versão carrossel do PAS. Cada card intensifica a dor antes de revelar a solução. Ótimo para públicos que já identificam o problema mas não agiram.",
  "Lista de Benefícios": "Cada card = um benefício direto. Formato mais objetivo e fácil de consumir. Funciona bem para MOFU/BOFU com público que já conhece a categoria.",
  "Storytelling": "Narrativa progressiva com personagem, conflito e resolução. Gera identificação emocional antes da venda. Melhor para produtos de transformação.",
  "Hook-Problema-Solução-CTA": "Estrutura padrão de scripts de vídeo curto. Gancho forte nos primeiros 3 segundos, problema em seguida, solução clara, CTA direto. Versátil para qualquer funil.",
  "VSL Clássico": "Video Sales Letter. Jornada emocional longa: dor → agravamento → história → solução → prova → oferta → urgência. Alto investimento de tempo, alto ROAS em BOFU.",
  "Testimonial-Proof-Offer": "Prova social como elemento principal, depois oferta. Funciona muito bem em BOFU quando o público já conhece a solução e precisa de confirmação social.",
  "Emotional Story": "Narrativa emocional que gera identificação intensa antes de qualquer menção ao produto. O produto entra como consequência natural da história.",
  "Talking Head Estruturado": "Roteiro para vídeo gravado com pessoa na frente da câmera. Estrutura clara de gancho, desenvolvimento e CTA. Tom autêntico e conversacional.",
  "Headline-Subheadline-Benefícios-Prova-CTA": "Estrutura completa de LP: headline forte, subheadline que apoia, benefícios em bullets, prova social e CTA com urgência. Padrão confiável para conversão.",
  "StoryBrand": "Framework de Donald Miller: posiciona o cliente como herói e a marca como guia. 7 elementos: personagem, problema, guia, plano, chamada à ação, fracasso, sucesso.",
  "Long Form Sales Page": "Página longa com todos os elementos de persuasão: headline, dor, história, credibilidade, mecanismo único, benefícios, prova, oferta detalhada, garantia, urgência.",
  "Soap Opera Sequence": "Série de emails conectados com ganchos entre cada mensagem. Alto índice de abertura por criar expectativa. Ideal para nutrição de leads novos.",
  "Daily Email": "Um email por dia, tom casual e pessoal, alto engajamento. Funciona para listas engajadas e criadores com voz forte. Cada email é uma história curta com CTA.",
  "Broadcast Simples": "Email único para toda a lista. Direto e objetivo. Ideal para promoções, anúncios ou conteúdo de alto valor sem sequência.",
  "Segmentação + Oferta": "Email personalizado por segmento da lista. Oferta específica para cada perfil. Alta taxa de conversão por relevância.",
  // Google Ads
  "Orientado a palavra-chave": "Títulos e descrições constroem em torno da intenção de busca exata. Alta relevância de anúncio, melhor Quality Score e CPC mais baixo.",
  "Orientado a benefício": "Destaca o resultado que o cliente vai obter, não o produto em si. Funciona bem quando o público já conhece a categoria e compara opções.",
  "Orientado a urgência/oferta": "Prazo, escassez ou desconto em destaque. Alto CTR em campanhas de BOFU. Usar com moderação para não desvalorizar a marca.",
  "Orientado a diferencial": "Destaca o que separa a oferta de todos os concorrentes. Ideal para mercados saturados onde o público vê muitos anúncios similares.",
  "Mix equilibrado": "Distribui os 15 títulos e 4 descrições entre diferentes ângulos para que o Google teste e otimize automaticamente. Recomendado como padrão.",
  "Sitelinks + Callouts + Snippets": "Conjunto completo de extensões para maximizar espaço no SERP. Sitelinks direcionam para páginas internas, callouts destacam vantagens, snippets listam serviços.",
  "Callouts focados em garantia": "Callouts que reforçam confiança: garantia, segurança, certificações, atendimento. Funciona bem para serviços e produtos de alto ticket.",
  "Sitelinks orientados a conversão": "Sitelinks que levam para páginas de alta intenção: preços, demonstração, contato, cases. Melhora a taxa de conversão de quem já clicou.",
  // Orgânico
  "Educativo": "Ensina algo útil e acionável. Alta taxa de salvamento e compartilhamento. Funciona para construir autoridade e atrair seguidores qualificados.",
  "Opinião/Posicionamento": "Toma partido sobre um tema do nicho. Gera debate nos comentários e atrai público alinhado com o posicionamento da marca.",
  "Bastidores": "Mostra o processo, o dia a dia, os erros e acertos. Constrói autenticidade e conexão emocional com a audiência.",
  "Antes e Depois": "Transformação visual ou de resultado com antes/depois claro. Alto engajamento por contraste e identificação com o resultado desejado.",
  "Engajamento (enquete/pergunta)": "Stories com enquete, caixa de pergunta ou quiz. Alimenta o algoritmo com interações e permite coletar insights da audiência.",
  "Teaser de Conteúdo": "Stories que geram curiosidade para um conteúdo maior no feed ou para o próximo story. Aumenta o tempo de visualização da sequência.",
  "Sequência de Dica": "Passo a passo em stories. Cada tela entrega um passo, criando dependência para ver o próximo. Alto consumo até o final da sequência.",
  "Hook-Dica-CTA": "Formato padrão de Reels: gancho forte nos primeiros 3 segundos, dica de valor no meio, CTA direto no final. Simples e muito eficiente.",
  "Tutorial em Passos": "Explica um processo em passos claros. Alto salvamento (para usar depois) e compartilhamento. Funciona bem para nichos técnicos ou práticos.",
  "Tendência/Trend": "Usa áudio viral ou formato em alta para atingir novos públicos pelo algoritmo de descoberta. Alto potencial de viralização.",
  "Lição Aprendida": "Insight real tirado de uma experiência específica. Altamente compartilhável no LinkedIn por gerar identificação com a jornada do profissional.",
  "Opinião Contrária": "Desafia o consenso do mercado com argumento sólido. Alto engajamento por discordância e curiosidade. Posiciona a marca como referência crítica.",
  "Case/Resultado": "Resultado concreto com número real. Gera autoridade e confiança. Funciona bem para atrair leads que procuram prova de resultado.",
  "Storytelling Profissional": "Narrativa de carreira, processo ou empresa que conecta e inspira. Humaniza a marca e cria vínculo com a audiência.",
  "Lista de Insights": "X coisas que aprendi / X erros comuns / X verdades sobre. Fácil de consumir, alto compartilhamento, funciona bem no LinkedIn.",
  "Listicle": "Lista numerada de dicas ou itens. Forte para SEO (featured snippets), fácil de escanear, alto tráfego orgânico para termos de lista.",
  "How-To (Passo a Passo)": "Tutorial detalhado que resolve um problema específico. Alta intenção de busca, longo tempo de leitura, excelente para construir autoridade de domínio.",
  "Pilar de Conteúdo": "Artigo abrangente sobre o tema central do nicho. Âncora para outros conteúdos, alta autoridade de domínio e backlinks naturais.",
  "Comparativo": "X vs Y ou comparação de opções. Alta intenção de compra ou decisão. Captura quem está pesquisando qual solução escolher.",
  "Resposta Direta (FAQ)": "Responde uma pergunta específica com alta volume de busca. Chance de capturar featured snippet (posição zero) no Google.",
  "Receita/Framework": "Passo a passo replicável com nome próprio. Alto retweet e compartilhamento. Posiciona a marca como criadora de metodologia.",
  "Erros Comuns": "Lista de erros frequentes do nicho. Identificação imediata, alto engajamento de quem já cometeu os erros.",
  "Como Eu Fiz X": "Transparência total de um processo ou resultado. Gera confiança e interesse genuíno. Muito compartilhado em comunidades do nicho.",
  "Tese + Provas": "Afirmação polêmica ou contra-intuitiva seguida de argumentos sólidos. Alto engajamento por curiosidade e debate.",
  "Desmistificando": "Quebra um mito comum do mercado com argumento embasado. Gera autoridade e debate, atrai seguidores que valorizam visão crítica.",
  "Broadcast de Oferta": "Mensagem direta de oferta para lista quente. Tom pessoal e urgente. Alta taxa de conversão quando a lista está bem nutrida.",
  "Nutrição de Lead": "Sequência que educa e aquece o lead antes da oferta. Cada mensagem entrega um valor e aprofunda a relação com a marca.",
  "Reativação": "Mensagem para leads que pararam de responder. Tom personalizado e direto, geralmente com nova oferta ou gancho de curiosidade.",
  "Sequência de Boas-Vindas": "Primeiras mensagens após opt-in. Crucial para impressão inicial e LTV. Define o tom do relacionamento e entrega o valor prometido.",
}

const FRAMEWORKS: Record<string, string[]> = {
  // Pago
  STATIC: ["AIDA", "PAS", "FAB", "Before-After-Bridge", "Hook-Story-Offer"],
  CAROUSEL: ["Educar-Engajar-Converter", "Problema-Agitação-Solução", "Lista de Benefícios", "Storytelling"],
  AI_VIDEO_SCRIPT: ["Hook-Problema-Solução-CTA", "VSL Clássico", "Testimonial-Proof-Offer", "Emotional Story"],
  RECORDED_VIDEO_SCRIPT: ["Hook-Problema-Solução-CTA", "VSL Clássico", "Talking Head Estruturado"],
  LANDING_PAGE: ["AIDA", "Headline-Subheadline-Benefícios-Prova-CTA", "StoryBrand", "Long Form Sales Page"],
  EMAIL_MARKETING: ["Soap Opera Sequence", "Daily Email", "Broadcast Simples", "Segmentação + Oferta"],
  // Google Ads
  GOOGLE_RSA: ["Mix equilibrado", "Orientado a palavra-chave", "Orientado a benefício", "Orientado a urgência/oferta", "Orientado a diferencial"],
  GOOGLE_DISPLAY: ["AIDA", "Before-After-Bridge", "Hook-Story-Offer", "FAB"],
  GOOGLE_EXTENSIONS: ["Sitelinks + Callouts + Snippets", "Callouts focados em garantia", "Sitelinks orientados a conversão"],
  // Orgânico
  FEED_POST: ["Educativo", "Storytelling", "Opinião/Posicionamento", "Bastidores", "Antes e Depois"],
  STORIES: ["Engajamento (enquete/pergunta)", "Teaser de Conteúdo", "Sequência de Dica", "Bastidores"],
  REELS_SCRIPT: ["Hook-Dica-CTA", "Storytelling", "Antes e Depois", "Tutorial em Passos", "Tendência/Trend"],
  LINKEDIN_POST: ["Lição Aprendida", "Opinião Contrária", "Case/Resultado", "Storytelling Profissional", "Lista de Insights"],
  SEO_ARTICLE: ["Listicle", "How-To (Passo a Passo)", "Pilar de Conteúdo", "Comparativo", "Resposta Direta (FAQ)"],
  THREAD: ["Receita/Framework", "Erros Comuns", "Como Eu Fiz X", "Tese + Provas", "Desmistificando"],
  WHATSAPP: ["Broadcast de Oferta", "Nutrição de Lead", "Reativação", "Sequência de Boas-Vindas"],
}

/* ─── Funil ───────────────────────────────────────────────────── */
const FUNNEL_STAGES = [
  { value: "TOFU", label: "TOFU", desc: "Topo — público frio, foco em problema/dor" },
  { value: "MOFU", label: "MOFU", desc: "Meio — público morno, foco em solução/diferencial" },
  { value: "BOFU", label: "BOFU", desc: "Fundo — público quente, foco em oferta/conversão" },
]

type StageQuantities = { TOFU: number; MOFU: number; BOFU: number }

/* ─── Status ──────────────────────────────────────────────────── */
const STATUS_CONFIG = {
  DRAFT: { label: "Rascunho", color: "secondary", icon: Clock },
  PENDING_APPROVAL: { label: "Aguardando", color: "outline", icon: Clock },
  APPROVED: { label: "Aprovado", color: "default", icon: CheckCircle },
  REJECTED: { label: "Rejeitado", color: "destructive", icon: XCircle },
} as const

/* ─── Markdown renderer ───────────────────────────────────────── */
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
          <blockquote className="border-l-2 border-primary/40 pl-3 my-2 text-muted-foreground italic">{children}</blockquote>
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
          return <code className="bg-muted border border-border px-1 py-0.5 rounded text-xs font-mono">{children}</code>
        },
        table: ({ children }) => (
          <div className="overflow-x-auto my-3">
            <table className="w-full text-xs border-collapse border border-border rounded-md overflow-hidden">{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead className="bg-muted/60">{children}</thead>,
        tr: ({ children }) => <tr className="border-b border-border last:border-0">{children}</tr>,
        th: ({ children }) => <th className="px-3 py-2 text-left font-semibold">{children}</th>,
        td: ({ children }) => <td className="px-3 py-2">{children}</td>,
        hr: () => <hr className="border-border my-3" />,
      }}
    >
      {content}
    </ReactMarkdown>
  )
}

/* ─── Botão de copiar com feedback ───────────────────────────── */
function CopyButton({ content, className }: { content: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  function handleCopy() {
    navigator.clipboard.writeText(content)
    setCopied(true)
    toast.success("Copiado!")
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className={cn(
        "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs border transition-colors",
        copied
          ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
          : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-muted",
        className
      )}
      title="Copiar copy"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copiado!" : "Copiar"}
    </button>
  )
}

/* ─── Framework badge com tooltip ────────────────────────────── */
function FrameworkButton({ fw, selected, onClick }: { fw: string; selected: boolean; onClick: () => void }) {
  const tip = FRAMEWORK_TIPS[fw]
  return (
    <TooltipProvider delay={300}>
      <Tooltip>
        <TooltipTrigger>
          <span
            role="button"
            onClick={onClick}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-colors cursor-pointer select-none",
              selected
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:border-primary/40 hover:bg-muted/50"
            )}
          >
            {fw}
            {tip && <Info className="h-3 w-3 opacity-50" />}
          </span>
        </TooltipTrigger>
        {tip && (
          <TooltipContent side="top" className="max-w-72 text-xs leading-relaxed">
            {tip}
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  )
}

/* ─── Seletor de quantidade por etapa do funil ────────────────── */
function FunnelQuantityPicker({
  quantities,
  onChange,
}: {
  quantities: StageQuantities
  onChange: (q: StageQuantities) => void
}) {
  function set(stage: keyof StageQuantities, delta: number) {
    const next = Math.min(Math.max((quantities[stage] ?? 0) + delta, 0), 6)
    onChange({ ...quantities, [stage]: next })
  }

  const total = Object.values(quantities).reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>Quantidade por etapa do funil</Label>
        {total > 0 && (
          <span className="text-xs text-muted-foreground">
            {total} {total === 1 ? "copy" : "copies"} no total
          </span>
        )}
      </div>
      <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
        {FUNNEL_STAGES.map((stage) => {
          const qty = quantities[stage.value as keyof StageQuantities]
          return (
            <div key={stage.value} className={cn(
              "flex items-center justify-between px-4 py-3 transition-colors",
              qty > 0 ? "bg-primary/5" : "bg-background"
            )}>
              <div>
                <span className={cn("text-sm font-medium", qty > 0 ? "text-foreground" : "text-muted-foreground")}>
                  {stage.label}
                </span>
                <p className="text-xs text-muted-foreground mt-0.5">{stage.desc}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => set(stage.value as keyof StageQuantities, -1)}
                  disabled={qty === 0}
                  className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-sm font-medium hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  −
                </button>
                <span className={cn("w-6 text-center text-sm font-semibold tabular-nums", qty > 0 ? "text-primary" : "text-muted-foreground")}>
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => set(stage.value as keyof StageQuantities, 1)}
                  disabled={qty === 6}
                  className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-sm font-medium hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Tipos ───────────────────────────────────────────────────── */
type CopyOption = { content: string; score: number; reasoning: string }
type Copy = {
  id: string
  title: string
  category: string
  framework: string | null
  funnelStage: string
  options: string
  status: string
  feedback: string | null
  createdAt: Date
  user: { name: string | null }
}

/* ─── Componente principal ────────────────────────────────────── */
export function CopiesTab({
  project,
  copies,
  setCopies,
  userRole,
}: {
  project: { id: string; name: string; offer: string; focus: string; niche: string | null }
  copies: Copy[]
  setCopies: (fn: (prev: Copy[]) => Copy[]) => void
  userRole: string
}) {
  const router = useRouter()

  const [showGenerator, setShowGenerator] = useState(false)
  const [category, setCategory] = useState("")
  const [stageQuantities, setStageQuantities] = useState<StageQuantities>({ TOFU: 3, MOFU: 0, BOFU: 0 })
  const [framework, setFramework] = useState("")
  const [additionalContext, setAdditionalContext] = useState("")
  const [generating, setGenerating] = useState(false)
  const [generatingStage, setGeneratingStage] = useState<string | null>(null)
  const [frameworkWarning, setFrameworkWarning] = useState<string | null>(null)
  const [expandedCopy, setExpandedCopy] = useState<string | null>(null)
  const [feedbackDialog, setFeedbackDialog] = useState<{ copyId: string; action: "APPROVED" | "REJECTED" } | null>(null)
  const [feedbackText, setFeedbackText] = useState("")
  const [actionLoading, setActionLoading] = useState(false)

  const availableFrameworks = category ? FRAMEWORKS[category] ?? [] : []
  const totalCopies = Object.values(stageQuantities).reduce((a, b) => a + b, 0)
  const activeStages = FUNNEL_STAGES.filter((s) => stageQuantities[s.value as keyof StageQuantities] > 0)

  function handleFrameworkSelect(fw: string) {
    setFramework(fw)
    if (category === "STATIC" && fw === "AIDA" && copies.filter(c => c.category === "STATIC" && c.framework === "PAS" && c.status === "APPROVED").length > 0) {
      setFrameworkWarning("PAS tem melhor histórico de aprovação para estáticos nesta conta. Deseja confirmar AIDA mesmo assim?")
    } else {
      setFrameworkWarning(null)
    }
  }

  async function generateCopy() {
    if (!category || !framework) { toast.error("Selecione categoria e framework"); return }
    if (totalCopies === 0) { toast.error("Defina a quantidade em pelo menos uma etapa do funil"); return }

    setGenerating(true)
    try {
      for (const stage of activeStages) {
        const qty = stageQuantities[stage.value as keyof StageQuantities]
        setGeneratingStage(`${stage.label} (${qty} ${qty === 1 ? "opção" : "opções"})`)

        const res = await fetch(`/api/projects/${project.id}/copies`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category,
            funnelStage: stage.value,
            framework,
            additionalContext,
            quantity: qty,
          }),
        })
        const json = await res.json()
        if (!res.ok) { toast.error(json.error ?? `Erro ao gerar ${stage.label}`); continue }
        setCopies((prev) => [json, ...prev])
      }

      setShowGenerator(false)
      setCategory("")
      setFramework("")
      setStageQuantities({ TOFU: 3, MOFU: 0, BOFU: 0 })
      setAdditionalContext("")
      setFrameworkWarning(null)
      toast.success(`${totalCopies} ${totalCopies === 1 ? "copy gerada" : "copies geradas"}!`)
      router.refresh()
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setGenerating(false)
      setGeneratingStage(null)
    }
  }

  async function updateStatus(copyId: string, status: "APPROVED" | "REJECTED") {
    setActionLoading(true)
    try {
      const res = await fetch(`/api/copies/${copyId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, feedback: feedbackText }),
      })
      if (!res.ok) { toast.error("Erro ao atualizar status"); return }
      setCopies((prev) => prev.map((c) => c.id === copyId ? { ...c, status, feedback: feedbackText } : c))
      toast.success(status === "APPROVED" ? "Copy aprovada!" : "Copy rejeitada")
      setFeedbackDialog(null)
      setFeedbackText("")
    } catch {
      toast.error("Erro de conexão")
    } finally {
      setActionLoading(false)
    }
  }

  async function requestApproval(copyId: string) {
    const res = await fetch(`/api/copies/${copyId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PENDING_APPROVAL" }),
    })
    if (res.ok) {
      setCopies((prev) => prev.map((c) => c.id === copyId ? { ...c, status: "PENDING_APPROVAL" } : c))
      toast.success("Enviado para aprovação")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Copies do Projeto</h2>
        <Button onClick={() => setShowGenerator(!showGenerator)} className="gap-2">
          {showGenerator ? <ChevronUp className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showGenerator ? "Fechar" : "Gerar Copy"}
        </Button>
      </div>

      {/* ── Painel de geração ── */}
      {showGenerator && (
        <Card className="border-primary/20 bg-accent/30">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Gerar Nova Copy com IA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Categoria */}
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select value={category} onValueChange={(v) => { setCategory(v ?? ""); setFramework(""); setFrameworkWarning(null) }}>
                <SelectTrigger><SelectValue placeholder="Selecione o formato..." /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2 py-1">Tráfego Pago</SelectLabel>
                    {CATEGORIES_PAID.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2 py-1 mt-1">Google Ads</SelectLabel>
                    {CATEGORIES_GOOGLE.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wide px-2 py-1 mt-1">Tráfego Orgânico</SelectLabel>
                    {CATEGORIES_ORGANIC.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Quantidade por funil */}
            <FunnelQuantityPicker quantities={stageQuantities} onChange={setStageQuantities} />

            {/* Framework */}
            {category && (
              <div className="space-y-2">
                <Label>Framework <span className="text-muted-foreground font-normal text-xs">(passe o mouse para saber mais)</span></Label>
                <div className="flex flex-wrap gap-2">
                  {availableFrameworks.map((fw) => (
                    <FrameworkButton
                      key={fw}
                      fw={fw}
                      selected={framework === fw}
                      onClick={() => handleFrameworkSelect(fw)}
                    />
                  ))}
                </div>

                {frameworkWarning && (
                  <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg text-sm">
                    <AlertTriangle className="h-4 w-4 text-yellow-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-yellow-800 dark:text-yellow-200">{frameworkWarning}</p>
                      <div className="flex gap-2 mt-2">
                        <button type="button" onClick={() => { setFramework("PAS"); setFrameworkWarning(null) }} className="text-xs font-medium text-yellow-700 underline">
                          Usar PAS (recomendado)
                        </button>
                        <span className="text-yellow-600">·</span>
                        <button type="button" onClick={() => setFrameworkWarning(null)} className="text-xs text-yellow-600">
                          Manter AIDA
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Contexto adicional */}
            <div className="space-y-2">
              <Label>Contexto adicional <span className="text-muted-foreground font-normal">(opcional)</span></Label>
              <Textarea
                placeholder="Tom de voz, ângulo específico, referências, restrições..."
                rows={3}
                value={additionalContext}
                onChange={(e) => setAdditionalContext(e.target.value)}
              />
            </div>

            <Button
              onClick={generateCopy}
              disabled={generating || !category || !framework || totalCopies === 0}
              className="w-full gap-2"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {generatingStage ? `Gerando ${generatingStage}...` : "Gerando copies..."}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Gerar {totalCopies > 0 ? `${totalCopies} ${totalCopies === 1 ? "copy" : "copies"}` : "copies"} com IA
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* ── Lista de copies ── */}
      {copies.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Sparkles className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Nenhuma copy ainda</p>
          <p className="text-sm mt-1">Clique em "Gerar Copy" para começar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {copies.map((copy) => {
            const options: CopyOption[] = JSON.parse(copy.options)
            const statusConf = STATUS_CONFIG[copy.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.DRAFT
            const StatusIcon = statusConf.icon
            const isExpanded = expandedCopy === copy.id

            return (
              <Card key={copy.id} className={cn("transition-all", copy.status === "APPROVED" && "border-green-200 dark:border-green-900")}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{copy.title}</span>
                        <Badge variant="outline" className="text-xs">{ALL_CATEGORIES.find(c => c.value === copy.category)?.label ?? copy.category}</Badge>
                        <Badge variant="outline" className="text-xs">{copy.funnelStage}</Badge>
                        {copy.framework && <Badge variant="outline" className="text-xs">{copy.framework}</Badge>}
                        <Badge variant={statusConf.color as "default" | "secondary" | "outline" | "destructive"} className="text-xs flex items-center gap-1">
                          <StatusIcon className="h-3 w-3" />
                          {statusConf.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        por {copy.user.name} · {new Date(copy.createdAt).toLocaleDateString("pt-BR")} · {options.length} {options.length === 1 ? "opção" : "opções"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {copy.status === "DRAFT" && (
                        <Button variant="outline" size="sm" onClick={() => requestApproval(copy.id)}>
                          <ThumbsUp className="h-3.5 w-3.5 mr-1.5" />
                          Enviar
                        </Button>
                      )}
                      {copy.status === "PENDING_APPROVAL" && userRole !== "ACCOUNT_MANAGER" && (
                        <>
                          <Button size="sm" onClick={() => setFeedbackDialog({ copyId: copy.id, action: "APPROVED" })}>Aprovar</Button>
                          <Button size="sm" variant="outline" onClick={() => setFeedbackDialog({ copyId: copy.id, action: "REJECTED" })}>Rejeitar</Button>
                        </>
                      )}
                      <button onClick={() => setExpandedCopy(isExpanded ? null : copy.id)} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {copy.feedback && (
                    <div className="mt-2 text-xs bg-muted/50 px-3 py-2 rounded-md text-muted-foreground">
                      Feedback: {copy.feedback}
                    </div>
                  )}

                  {isExpanded && (
                    <div className="mt-4">
                      <Separator className="mb-4" />
                      <Tabs defaultValue="0">
                        <TabsList>
                          {options.map((opt, i) => (
                            <TabsTrigger key={i} value={String(i)}>
                              Opção {i + 1}
                              <span className={cn("ml-1.5 text-xs font-bold", opt.score >= 80 ? "text-green-600" : opt.score >= 60 ? "text-yellow-600" : "text-muted-foreground")}>
                                {opt.score}%
                              </span>
                            </TabsTrigger>
                          ))}
                        </TabsList>
                        {options.map((opt, i) => (
                          <TabsContent key={i} value={String(i)}>
                            <div className="mt-3 space-y-3">
                              <div className="text-xs text-muted-foreground bg-muted/30 px-3 py-2 rounded-md">
                                <span className="font-medium">Score: {opt.score}%</span> — {opt.reasoning}
                              </div>
                              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                <div className="relative">
                                  <p className="text-xs font-medium text-muted-foreground mb-1.5">Gerado pela IA</p>
                                  <div className="prose-sm max-w-none text-sm bg-muted/20 p-4 rounded-lg border [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                                    <MdContent content={opt.content} />
                                  </div>
                                  <div className="absolute top-7 right-2">
                                    <CopyButton content={opt.content} />
                                  </div>
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground mb-1.5">Editar e refinar</p>
                                  <CopyEditor copyId={copy.id} optionIndex={i} initialContent={opt.content} />
                                </div>
                              </div>
                            </div>
                          </TabsContent>
                        ))}
                      </Tabs>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* ── Dialog de feedback ── */}
      <Dialog open={!!feedbackDialog} onOpenChange={(o) => !o && setFeedbackDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{feedbackDialog?.action === "APPROVED" ? "Aprovar Copy" : "Rejeitar Copy"}</DialogTitle>
            <DialogDescription>
              {feedbackDialog?.action === "APPROVED"
                ? "Adicione um comentário opcional antes de aprovar."
                : "Explique o motivo da rejeição para orientar a revisão."}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder={feedbackDialog?.action === "REJECTED" ? "Ex: Headline muito fraco, refazer com ângulo de dor..." : "Comentário opcional..."}
            rows={3}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setFeedbackDialog(null)}>Cancelar</Button>
            <Button
              onClick={() => feedbackDialog && updateStatus(feedbackDialog.copyId, feedbackDialog.action)}
              disabled={actionLoading || (feedbackDialog?.action === "REJECTED" && !feedbackText)}
            >
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : feedbackDialog?.action === "APPROVED" ? "Aprovar" : "Rejeitar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
