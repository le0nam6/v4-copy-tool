import { NextResponse } from "next/server"

/**
 * Rate limiting simples em memória (best-effort).
 * Em serverless o estado é por instância e reseta em cold start, mas ainda
 * contém rajadas de abuso dentro de uma instância quente. Para limite forte
 * e distribuído, migrar depois para Upstash Redis.
 */
const buckets = new Map<string, number[]>()

export function checkRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): NextResponse | null {
  const now = Date.now()
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)

  if (hits.length >= limit) {
    const retryAfter = Math.ceil((windowMs - (now - hits[0])) / 1000)
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em instantes." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    )
  }

  hits.push(now)
  buckets.set(key, hits)
  return null
}
