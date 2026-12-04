import { includesFolded } from "@/shared/utils/text"

import type { Specialty } from "../types/specialty"

export { pluralize } from "@/shared/utils/text"

/** Busca por parte do nome ou da descrição, ignorando maiúsculas e acentos. */
export function searchSpecialties<T extends Specialty>(specialties: T[], query: string): T[] {
  if (!query.trim()) return specialties
  return specialties.filter(
    (specialty) => includesFolded(specialty.name, query) || includesFolded(specialty.description, query)
  )
}
