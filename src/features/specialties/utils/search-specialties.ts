import type { Specialty } from "../types/specialty"

/** Minúsculas e sem acentos: "Coloração" e "coloracao" se encontram. */
function fold(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
}

/** Busca por parte do nome ou da descrição, ignorando maiúsculas e acentos. */
export function searchSpecialties<T extends Specialty>(specialties: T[], query: string): T[] {
  const term = fold(query.trim())
  if (!term) return specialties
  return specialties.filter(
    (specialty) => fold(specialty.name).includes(term) || fold(specialty.description ?? "").includes(term)
  )
}

export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
