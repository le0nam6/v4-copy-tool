const VOYAGE_API_URL = "https://api.voyageai.com/v1/embeddings"
const MODEL = "voyage-3"

export async function embedText(text: string, inputType: "document" | "query" = "document"): Promise<number[]> {
  const apiKey = process.env.VOYAGE_API_KEY
  if (!apiKey) throw new Error("VOYAGE_API_KEY não configurada")

  const res = await fetch(VOYAGE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      input: [text],
      model: MODEL,
      input_type: inputType,
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Voyage API error (${res.status}): ${errText}`)
  }

  const json = await res.json()
  return json.data[0].embedding as number[]
}

export function toVectorLiteral(embedding: number[]): string {
  return `[${embedding.join(",")}]`
}
