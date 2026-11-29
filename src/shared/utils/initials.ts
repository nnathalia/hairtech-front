/**
 * Extrai até duas iniciais de um nome: primeira letra do primeiro e do último nome.
 * Ignora partículas comuns em nomes brasileiros (da, de, do, dos, das, e).
 *
 * getInitials("Juliana Pereira")        → "JP"
 * getInitials("Maria da Silva Santos")  → "MS"
 * getInitials("Fernanda")               → "FE"
 */
const PARTICLES = new Set(["da", "de", "do", "das", "dos", "e"])

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => part && !PARTICLES.has(part.toLowerCase()))

  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
