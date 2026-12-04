/** Minúsculas e sem acentos: "Coloração" e "coloracao" se encontram. */
export function foldText(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
}

/** Se o texto contém o termo, ignorando maiúsculas e acentos (termo vazio casa com tudo). */
export function includesFolded(text: string | null | undefined, query: string) {
  const term = foldText(query.trim())
  return !term || foldText(text ?? "").includes(term)
}

/** 1 → "1 serviço"; 3 → "3 serviços". */
export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
