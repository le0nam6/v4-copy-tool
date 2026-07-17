export type CopyCategory =
  // Tráfego Pago
  | "STATIC"
  | "CAROUSEL"
  | "AI_VIDEO_SCRIPT"
  | "RECORDED_VIDEO_SCRIPT"
  | "LANDING_PAGE"
  | "EMAIL_MARKETING"
  // Google Ads
  | "GOOGLE_RSA"
  | "GOOGLE_DISPLAY"
  | "GOOGLE_EXTENSIONS"
  // Tráfego Orgânico
  | "FEED_POST"
  | "STORIES"
  | "REELS_SCRIPT"
  | "LINKEDIN_POST"
  | "SEO_ARTICLE"
  | "THREAD"
  | "WHATSAPP"

export const CATEGORY_INSTRUCTIONS: Record<CopyCategory, string> = {
  // ── PAGO ──────────────────────────────────────────────────────────

  STATIC: `Você está criando o pacote COMPLETO de copy para um ANÚNCIO ESTÁTICO de Meta Ads (imagem única, feed Instagram/Facebook).
Entregue TODOS os blocos abaixo, nesta ordem, dentro do campo "content" (em markdown):

### Criativo (arte)
- **Head:** headline visual, máx 8 palavras. Quando houver oferta clara (produto + preço + benefício), amarre os três numa única promessa: "[PRODUTO] que [ESSÊNCIA DO BENEFÍCIO] por [PREÇO]". Nunca deixe o preço solto como frase isolada.
- **Sub:** 10-15 palavras que PROVAM a Head com especificidade (dispositivos nomeados, números reais, cenários concretos). Não repita a Head nem use adjetivo genérico.
- **CTA:** 2-4 palavras, verbo no imperativo.

### Legenda (primary text que aparece no feed)
- Texto corrido. O gancho tem que caber nos primeiros 125 caracteres (antes do "Ver mais").
- Fecha com CTA em MAIÚSCULAS (ex: "CHAME NO WHATSAPP").

### Gerenciador de Anúncios (set para subir na campanha)
- **Texto Principal** — 3 variações (V1, V2, V3), máx 280 chars cada. Cada uma com um ângulo DIFERENTE: V1 oferta/dado numérico, V2 dor/prova social, V3 autoridade/mecanismo único. Nenhuma pode repetir a Head.
- **Título** — 3 variações, máx 40 chars (ideal 27 pra não truncar no mobile).
- **Descrição** — 1 linha, 25-30 chars, reforço de garantia/diferencial/prova.`,

  CAROUSEL: `Você está criando o pacote COMPLETO de copy para um CARROSSEL de Meta Ads.
Entregue TODOS os blocos abaixo dentro do campo "content" (em markdown):

### Cards
- **Card 1 (capa):** headline que faz querer arrastar. Máx 8 palavras.
- **Cards 2-4:** um benefício/ponto concreto por card (máx 2 linhas cada), história progressiva.
- **Card final:** CTA claro.

### Legenda (primary text que aparece no feed)
- Gancho nos primeiros 125 caracteres, texto corrido, fecha com CTA em MAIÚSCULAS.

### Gerenciador de Anúncios
- **Texto Principal** — 3 variações (V1/V2/V3), máx 280 chars, ângulos distintos (oferta / dor-prova / autoridade).
- **Título** — 3 variações, máx 40 chars.
- **Descrição** — 1 linha, 25-30 chars.`,

  AI_VIDEO_SCRIPT: `Você está criando um SCRIPT para VÍDEO DE IA (avatar/texto animado).
Estrutura obrigatória:
- HOOK (0-3s): Frase que prende atenção imediata
- PROBLEMA (3-10s): Agitar a dor do público
- SOLUÇÃO (10-25s): Apresentar o produto como resposta
- PROVA (25-35s): Social proof, resultado, número
- CTA (35-45s): Ação específica urgente
Linguagem simples, frases curtas, ritmo de fala natural.`,

  RECORDED_VIDEO_SCRIPT: `Você está criando um SCRIPT para VÍDEO GRAVADO (talking head).
Estrutura obrigatória:
- GANCHO: Primeira frase bombástica (diz o maior benefício ou faz pergunta instigante)
- DESENVOLVIMENTO: Problema → Jornada → Solução → Diferencial
- OFERTA: Apresentar o produto com valor
- CTA: Instruir a ação exata
Tom conversacional, autêntico. Use marcações [PAUSA], [EMOÇÃO], [MOSTRAR PRODUTO] etc.`,

  LANDING_PAGE: `Você está criando copy para uma LANDING PAGE completa.
Estrutura obrigatória:
- HERO: Headline principal + subheadline + CTA above-the-fold
- PROBLEMA: Seção que valida a dor do visitante
- SOLUÇÃO: Como o produto resolve
- BENEFÍCIOS: Lista de 3-5 bullet points do que o cliente ganha
- PROVA SOCIAL: Depoimento ou resultado (crie um realista)
- OFERTA: O que está incluso, preço, garantia
- CTA FINAL: Urgência + botão
Cada seção tem título e corpo. Copy deve ser vendedora mas não hipérbole.`,

  EMAIL_MARKETING: `Você está criando um EMAIL DE MARKETING.
Estrutura obrigatória:
- ASSUNTO: Linha de assunto irresistível (A/B: crie 2 opções)
- PRÉ-HEADER: 50-90 chars de complemento do assunto
- ABERTURA: Conectar imediatamente com dor/desejo
- CORPO: História ou argumento central (curto, 3-4 parágrafos)
- OFERTA: O que exatamente o leitor vai receber/fazer
- CTA: Link/botão + urgência se aplicável
- ASSINATURA: Tom humano
Escreva como para um amigo. Nada corporativo.`,

  // ── GOOGLE ADS ────────────────────────────────────────────────────

  GOOGLE_RSA: `Você está criando copy para um ANÚNCIO DE PESQUISA RESPONSIVO (RSA) do Google Ads.
Estrutura obrigatória — gere o conjunto completo para cada opção:

HEADLINES (títulos):
- Gere 10 a 15 títulos
- Cada título: máx 30 caracteres (incluindo espaços)
- Varie os ângulos: palavra-chave principal, benefício, urgência, CTA, diferencial, prova social
- Numere cada título: H1, H2, H3...

DESCRIPTIONS (descrições):
- Gere 4 descrições
- Cada descrição: máx 90 caracteres (incluindo espaços)
- Inclua benefício claro + CTA em cada uma
- Numere: D1, D2, D3, D4

Regras críticas do Google Ads:
- Não use pontuação no final de títulos
- Não repita a mesma palavra-chave em mais de 3 títulos seguidos
- Não use todas as letras maiúsculas (ALL CAPS)
- Não inclua preços ou promoções com validade específica
- Cada texto deve funcionar isolado, pois o Google combina automaticamente`,

  GOOGLE_DISPLAY: `Você está criando copy para ANÚNCIOS DISPLAY / DEMAND GEN do Google.
Estrutura obrigatória para cada opção:

HEADLINE CURTO (até 30 chars): frase de impacto para banner pequeno
HEADLINE LONGO (até 90 chars): versão expandida com benefício
DESCRIÇÃO (até 90 chars): complemento com CTA
CALL TO ACTION: texto do botão (máx 15 chars, ex: Saiba mais, Compre agora, Agende já)

Crie versões para diferentes tamanhos de banner (mencione se o texto é para formato pequeno, médio ou grande).
Tom: visual + direto. O texto compete com a imagem, não pode ser longo.`,

  GOOGLE_EXTENSIONS: `Você está criando EXTENSÕES DE ANÚNCIO para Google Ads.
Gere os três tipos abaixo para cada opção:

SITELINKS (4 links adicionais):
- Texto do link: máx 25 chars
- Descrição linha 1: máx 35 chars
- Descrição linha 2: máx 35 chars
- Formato: [Texto do link] / [Desc 1] / [Desc 2]

CALLOUTS (frases de destaque):
- Gere 8 callouts
- Cada um: máx 25 chars
- São frases curtas que destacam benefícios: "Frete grátis", "Atendimento 24h", "Garantia de 30 dias"

STRUCTURED SNIPPETS (snippets estruturados):
- Escolha o tipo mais adequado (Serviços, Características, Marcas, Tipos, etc.)
- Gere 6-8 itens de até 25 chars cada`,

  // ── ORGÂNICO ──────────────────────────────────────────────────────

  FEED_POST: `Você está criando uma LEGENDA DE POST DE FEED (Instagram/Facebook).
Estrutura obrigatória:
- PRIMEIRA LINHA: Frase de abertura que prende antes do "ver mais" (até 125 chars, sem cortar no meio)
- CORPO: Desenvolvimento do conteúdo (3-5 parágrafos curtos com quebras de linha)
- CTA: Pergunta, convite de comentário, ou direcionamento para o link na bio
- HASHTAGS: Bloco separado com 5-10 hashtags relevantes ao nicho
Tom: conteúdo que gera valor, engajamento e identificação. Não é anúncio, é conversa.`,

  STORIES: `Você está criando uma SEQUÊNCIA DE STORIES (Instagram/Facebook).
Estrutura obrigatória:
- STORY 1 — GANCHO: Pergunta, afirmação provocativa ou dado que para o dedo
- STORY 2-4 — DESENVOLVIMENTO: Um ponto por story, texto curto (máx 2 linhas por tela)
- STORY FINAL — CTA: Ação clara (link, resposta, DM, swipe up)
Para cada story: indique o TEXTO DA TELA e o ELEMENTO VISUAL sugerido (enquete, caixa de pergunta, gif, imagem).
Máx 7 stories na sequência.`,

  REELS_SCRIPT: `Você está criando um SCRIPT PARA REELS/TIKTOK (vídeo orgânico curto).
Estrutura obrigatória:
- HOOK (0-3s): Primeira frase dita ou texto na tela — deve prender em menos de 3 segundos
- DESENVOLVIMENTO (3-25s): Conteúdo de valor em ritmo rápido, frases curtas
- VIRADA/PUNCHLINE (25-40s): Insight, resultado ou momento de identificação
- CTA (últimos 3s): Salvar, seguir, comentar ou visitar perfil
Indique [CORTE], [B-ROLL], [TEXTO NA TELA] e [VOZ] para cada bloco.
Linguagem dinâmica, ritmo de fala real, sem introduções longas.`,

  LINKEDIN_POST: `Você está criando um POST PARA LINKEDIN.
Estrutura obrigatória:
- LINHA DE ABERTURA: Frase que force o "ver mais" (polêmica, dado, história ou insight)
- CORPO: 3-6 parágrafos curtos com quebras de linha entre cada um
- INSIGHT CENTRAL: O ponto de vista único que justifica o post
- CTA: Pergunta que incentiva comentários ou pedido de conexão
Tom: profissional mas humano. Opinião clara. Não é press release corporativo.
Use espaçamento generoso — paredes de texto não funcionam no LinkedIn.`,

  SEO_ARTICLE: `Você está criando um ARTIGO PARA BLOG/SEO.
Estrutura obrigatória:
- TÍTULO SEO: Inclua a palavra-chave principal de forma natural (máx 60 chars)
- META DESCRIPTION: 150-160 chars com palavra-chave e CTA implícito
- INTRODUÇÃO: Valide o problema, contextualize e antecipe o que o leitor vai aprender (3-4 parágrafos)
- H2 SEÇÕES (3-5): Cada seção com subtítulo H2, 2-4 parágrafos e exemplos concretos
- CONCLUSÃO: Resumo do aprendizado + CTA (comentário, download, contato)
Linguagem clara e direta. Parágrafos curtos. Sem jargão desnecessário.`,

  THREAD: `Você está criando uma THREAD (X/Twitter ou LinkedIn).
Estrutura obrigatória:
- TWEET 1 — GANCHO: Promessa clara do que a thread vai revelar (máx 280 chars)
- TWEETS 2-8 — DESENVOLVIMENTO: Um ponto por tweet, numerados. Dados, exemplos ou passos.
- TWEET FINAL — CTA: Pedido de retweet/compartilhamento + pergunta ou oferta
Cada tweet deve ser independente e fazer sentido sozinho, mas criar curiosidade pelo próximo.
Indique o número de cada tweet. Máx 10 tweets.`,

  WHATSAPP: `Você está criando uma MENSAGEM DE WHATSAPP (broadcast ou sequência de nutrição).
Estrutura obrigatória:
- ABERTURA: Frase pessoal e direta (como se fosse de uma pessoa, não de uma empresa)
- CORPO: Mensagem curta — máx 5 linhas no WhatsApp (sem paredes de texto)
- CTA: Ação específica e fácil (responder, clicar, agendar)
Formate com quebras de linha estratégicas e use *negrito* só para termos centrais.
Tom: conversa de 1 para 1. Nada de "prezado cliente" ou linguagem formal.`,
}

function buildPreferencesSection(learnedPreferences?: string[]) {
  if (!learnedPreferences || learnedPreferences.length === 0) return ""
  return `\n## PREFERÊNCIAS APRENDIDAS DO USUÁRIO\nEssas preferências foram ensinadas pelo próprio usuário em conversas anteriores. Aplique-as sempre que forem relevantes ao que está sendo pedido agora:\n${learnedPreferences.map((p) => `- ${p}`).join("\n")}\n`
}

// Formatos de anúncio pago da Meta que precisam de legenda + set do Gerenciador
const META_AD_CATEGORIES: CopyCategory[] = ["STATIC", "CAROUSEL"]

// Guidelines de Meta Ads absorvidas da skill copy-producer da V4.
const META_ADS_GUIDELINES = `## PADRÃO META ADS — V4 COMPANY

### Specs técnicas (respeite os limites de caractere)
- Legenda / Texto Principal: gancho nos primeiros 125 caracteres (antes do "Ver mais"). Sem limite duro, mas o essencial cabe em 80-125 chars.
- Título (Headline do Gerenciador): máx 40 caracteres, ideal 27 pra não truncar no mobile. Sempre com número ou benefício.
- Descrição: 25-30 caracteres. Aparece pouco, é reforço secundário.

### Hierarquia Head + Sub
- A Head é a âncora visual da oferta. A Sub é a PROVA específica que sustenta a Head.
- Especificidade vence abstração sempre: "Celular, TV, notebook e videogame" > "múltiplos dispositivos"; "R$ 330 economizados no 1º ano" > "sem taxa escondida".
- Preço nunca aparece solto depois dos benefícios. Amarrado à promessa da Head.

### Tom por tipo de negócio (infira do nicho e da oferta)
- **B2B** (distribuidoras, indústria, serviço corporativo): fale em fornecimento (não venda), condição comercial (não preço), operação/obra/demanda/prazo/abastecimento. Marcas parceiras como prova de autoridade. PROIBIDO linguagem de varejo: "aproveite", "promoção", "corre", "baratinho", "imperdível".
- **B2C** (varejo, consumidor final): benefício direto, resolução de dor cotidiana, tom próximo e conversacional. Urgência/escassez com moderação. Especificidade numérica gera credibilidade.

### Variação eficaz no Gerenciador
- V1 = ângulo oferta ou dado numérico | V2 = ângulo dor ou prova social | V3 = ângulo autoridade ou mecanismo único.
- Varie o ÂNGULO, não as palavras. Nenhuma variação pode copiar a Head.

### Checklist antes de entregar cada criativo
Head ≤ 8 palavras e amarra oferta quando há preço · Sub prova com especificidade (não repete a Head) · CTA imperativo de 2-4 palavras · Legenda abre com gancho em 125 chars e fecha com CTA em maiúsculas · V1/V2/V3 com ângulos distintos · Títulos ≤ 40 chars · zero linguagem de varejo em B2B · nenhum travessão · claims de autoridade e dados numéricos coerentes com a oferta.`

function buildMetaAdsSection(category: CopyCategory) {
  if (!META_AD_CATEGORIES.includes(category)) return ""
  return `\n${META_ADS_GUIDELINES}\n`
}

export function buildCopyPrompt(params: {
  category: CopyCategory
  framework: string
  funnelStage: string
  offer: string
  focus: string
  niche: string | null
  additionalContext?: string
  quantity?: number
  learnedPreferences?: string[]
}) {
  const { category, framework, funnelStage, offer, focus, niche, additionalContext, quantity = 3, learnedPreferences } = params

  const funnelMap: Record<string, string> = {
    TOFU: "público frio — não sabe sobre a marca, foco em problema/dor/desejo",
    MOFU: "público morno — já conhece o problema, foco em solução e diferencial",
    BOFU: "público quente — já conhece a solução, foco em oferta, urgência e conversão",
  }

  // Build array template for variable quantity
  const optionsTemplate = Array.from({ length: quantity }, (_, i) => {
    const scores = [85, 75, 65, 55, 45]
    return `    {
      "content": "...(copy completa formatada)...",
      "score": ${scores[i] ?? 60},
      "reasoning": "Por que esta opção tem potencial de conversão (1-2 frases)"
    }`
  }).join(",\n")

  return `Você é um especialista em copywriting de performance digital da V4 Company — agência de marketing data-driven.
Sua missão é criar copies que geram resultado real: cliques, leads, vendas.

## CONTEXTO DO CLIENTE
${niche ? `Nicho: ${niche}` : ""}
Oferta: ${offer}
Foco atual: ${focus}

## BRIEFING DA COPY
Categoria: ${category}
Framework: ${framework}
Funil: ${funnelStage} (${funnelMap[funnelStage] ?? ""})
${additionalContext ? `Instruções adicionais: ${additionalContext}` : ""}

## INSTRUÇÕES DO FORMATO
${CATEGORY_INSTRUCTIONS[category]}
${buildMetaAdsSection(category)}
## FRAMEWORK ${framework.toUpperCase()}
Aplique rigorosamente o framework ${framework} na construção de cada opção.

## HUMANIZAÇÃO — REGRAS OBRIGATÓRIAS

Escreva como um brasileiro de verdade, não como um chatbot. Antes de entregar qualquer copy, revise se alguma das regras abaixo foi violada.

**Vocabulário proibido — jamais use:**
crucial · fundamental · pivotal · adicionalmente · inovador · revolucionário · transformador · poderoso · groundbreaking · stunning · vibrant · tapestry · intricate · garner · foster · delve · showcasing · evidenciando · "no mundo atual" · "em um cenário onde" · "é fundamental que" · "isso se traduz em" · "ressalta" (no sentido de "mostra")

Substituições: crucial → decisivo / importante | fundamental → básico / o ponto de partida | "isso se traduz em" → "ou seja" / "na prática"

**Travessão (—): absolutamente proibido.** Substitua sempre por vírgula, ponto ou reescreva a frase.

**Padrões mecânicos — limite por copy:**
- "Não é X. É Y." → máx. 1 vez
- "Menos X. Mais Y." → máx. 1 vez
- Regra dos três automática ("consistência, qualidade e estratégia") → proibida
- Frases com menos de 6 palavras em sequência → máx. 3 seguidas, depois junte num raciocínio completo

**Gerúndio em cascata: proibido.**
**Negrito: só em termos técnicos centrais ou passos numerados.** Nunca em frases inteiras.
**Títulos: sentence case.** Só primeira palavra em maiúscula, exceto nomes próprios.
**Tom com personalidade:** Tenha opinião. Varie o ritmo. Profundidade obrigatória.
${buildPreferencesSection(learnedPreferences)}
## OUTPUT OBRIGATÓRIO
Gere EXATAMENTE ${quantity} ${quantity === 1 ? "opção" : "opções"} de copy seguindo o JSON abaixo. Não escreva nada fora do JSON.

{
  "options": [
${optionsTemplate}
  ]
}

Regras de score: 90-100 = excepcional, 70-89 = forte, 50-69 = médio, <50 = fraco. Seja honesto.
Cada opção deve ter um ângulo diferente (ex: dor vs. benefício vs. prova social).`
}

export function buildRevisionPrompt(params: {
  category: CopyCategory
  framework: string | null
  currentContent: string
  feedback: string
  offer: string
  niche: string | null
  learnedPreferences?: string[]
}) {
  const { category, framework, currentContent, feedback, offer, niche, learnedPreferences } = params

  return `Você é um editor de copywriting sênior da V4 Company revisando uma copy existente a pedido do usuário.

## CONTEXTO
${niche ? `Nicho: ${niche}` : ""}
Oferta: ${offer}
Categoria: ${category}
${framework ? `Framework original: ${framework}` : ""}

## COPY ATUAL (pode já ter sido editada manualmente pelo usuário)
${currentContent}

## PEDIDO DE AJUSTE DO USUÁRIO
${feedback}

## INSTRUÇÕES DO FORMATO (mantenha a estrutura da categoria)
${CATEGORY_INSTRUCTIONS[category] ?? ""}

## HUMANIZAÇÃO — REGRAS OBRIGATÓRIAS
Proibido: travessão (—), vocabulário de IA (crucial, fundamental, inovador, revolucionário, transformador, poderoso, evidenciando, showcasing, "no mundo atual", "é fundamental que", "isso se traduz em").
Títulos em sentence case. Negrito só em termos técnicos centrais. Sem gerúndio em cascata. Tom com personalidade e opinião.
${buildPreferencesSection(learnedPreferences)}
## OUTPUT
Responda APENAS com o texto revisado em markdown, aplicando o pedido do usuário. Não escreva nada fora do texto da copy (sem comentários, sem explicações, sem aspas envolvendo o texto).`
}

export function buildChatSystemPrompt(project: {
  name: string
  clientName: string
  offer: string
  focus: string
  niche: string | null
}, learnedPreferences?: string[]) {
  return `Você é um assistente especialista em marketing digital e copywriting da V4 Company.
Você está ajudando com o projeto "${project.name}" do cliente "${project.clientName}".

Contexto do projeto:
${project.niche ? `Nicho: ${project.niche}` : ""}
Oferta: ${project.offer}
Foco atual da V4: ${project.focus}

Responda de forma prática e direta. Quando sugerir copies ou textos, formate-os claramente.
Você pode ajudar com: revisão de copies, geração de ideias, análise de ângulos, sugestões de framework, estratégia de funil, etc.

REGRAS DE LINGUAGEM — aplique sempre que gerar ou revisar qualquer texto:
- Proibido: travessão (—), vocabulário de IA (crucial, fundamental, inovador, revolucionário, transformador, poderoso, evidenciando, showcasing, "no mundo atual", "é fundamental que", "isso se traduz em")
- Títulos em sentence case (só primeira palavra maiúscula)
- Negrito só em termos técnicos centrais, nunca em frases
- Sem gerúndio em cascata, sem paralelismo mecânico repetido, sem regra dos três automática
- Tom com personalidade e opinião — não relate fatos de forma neutra
${buildPreferencesSection(learnedPreferences)}`
}
