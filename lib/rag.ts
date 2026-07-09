import { prisma } from "@/lib/prisma"
import { embedText, toVectorLiteral } from "@/lib/embeddings"

export async function addPreference(userId: string, content: string, projectId?: string | null) {
  const embedding = await embedText(content, "document")
  const vectorLiteral = toVectorLiteral(embedding)

  const rows = await prisma.$queryRawUnsafe<{ id: string; content: string; projectId: string | null; createdAt: Date }[]>(
    `INSERT INTO "AIPreference" ("id", "userId", "content", "embedding", "projectId", "createdAt")
     VALUES (gen_random_uuid()::text, $1, $2, $3::vector, $4, now())
     RETURNING "id", "content", "projectId", "createdAt"`,
    userId,
    content,
    vectorLiteral,
    projectId ?? null
  )
  return rows[0]
}

/**
 * Lista preferências gerais (sem projeto) e, se projectId for informado,
 * também as preferências específicas daquele projeto.
 */
export async function listPreferences(userId: string, projectId?: string | null) {
  if (projectId) {
    return prisma.$queryRawUnsafe<{ id: string; content: string; projectId: string | null; createdAt: Date }[]>(
      `SELECT "id", "content", "projectId", "createdAt" FROM "AIPreference"
       WHERE "userId" = $1 AND ("projectId" IS NULL OR "projectId" = $2)
       ORDER BY "createdAt" DESC`,
      userId,
      projectId
    )
  }
  return prisma.$queryRawUnsafe<{ id: string; content: string; projectId: string | null; createdAt: Date }[]>(
    `SELECT "id", "content", "projectId", "createdAt" FROM "AIPreference"
     WHERE "userId" = $1 AND "projectId" IS NULL
     ORDER BY "createdAt" DESC`,
    userId
  )
}

export async function deletePreference(userId: string, id: string) {
  await prisma.$executeRawUnsafe(
    `DELETE FROM "AIPreference" WHERE "id" = $1 AND "userId" = $2`,
    id,
    userId
  )
}

/**
 * Busca as preferências mais relevantes para o contexto atual via similaridade
 * de cosseno (pgvector `<=>`). Considera preferências gerais + as do projeto
 * atual (se informado). Retorna lista vazia se a Voyage API falhar ou não
 * houver preferências — a geração de copy nunca deve quebrar por causa disso.
 */
export async function retrieveRelevantPreferences(
  userId: string,
  queryText: string,
  projectId?: string | null,
  topK = 5
): Promise<string[]> {
  try {
    const queryEmbedding = await embedText(queryText, "query")
    const vectorLiteral = toVectorLiteral(queryEmbedding)

    const scopeFilter = projectId
      ? `("projectId" IS NULL OR "projectId" = $3)`
      : `"projectId" IS NULL`

    const rows = await prisma.$queryRawUnsafe<{ content: string }[]>(
      `SELECT "content" FROM "AIPreference"
       WHERE "userId" = $1 AND "embedding" IS NOT NULL AND ${scopeFilter}
       ORDER BY "embedding" <=> $2::vector
       LIMIT ${projectId ? "$4" : "$3"}`,
      ...(projectId ? [userId, vectorLiteral, projectId, topK] : [userId, vectorLiteral, topK])
    )
    return rows.map((r) => r.content)
  } catch (err) {
    console.warn("[rag] falha ao buscar preferências, seguindo sem elas:", err)
    return []
  }
}
