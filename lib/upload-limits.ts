export const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB por arquivo
export const MAX_TRANSCRIPTS = 10

const CSV_EXT = [".csv"]
const TRANSCRIPT_EXT = [".txt", ".pdf", ".doc", ".docx", ".md"]

function hasAllowedExt(name: string, allowed: string[]) {
  const lower = name.toLowerCase()
  return allowed.some((ext) => lower.endsWith(ext))
}

/** Retorna null se válido, ou uma mensagem de erro. */
export function validateUpload(
  file: File,
  kind: "csv" | "transcript"
): string | null {
  if (file.size === 0) return `Arquivo "${file.name}" está vazio`
  if (file.size > MAX_FILE_BYTES) {
    return `Arquivo "${file.name}" excede o limite de 5 MB`
  }
  const allowed = kind === "csv" ? CSV_EXT : TRANSCRIPT_EXT
  if (!hasAllowedExt(file.name, allowed)) {
    return `Tipo de arquivo não permitido: "${file.name}"`
  }
  return null
}
