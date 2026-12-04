/**
 * Regra de nome dos cadastros do catálogo (especialidade, categoria e
 * serviço), igual à da API (hairtech-back: is-catalog-name). Validar aqui só
 * adianta o aviso; a API valida de novo, inclusive o nome repetido (409).
 */
export const CATALOG_NAME_MIN_LENGTH = 2

/** Letras, números, espaços e & / - + . , ( ) ’ — com ao menos uma letra. */
const CATALOG_NAME_PATTERN = /^(?=.*\p{L})[\p{L}\p{M}\p{N} '’.,&/()+-]+$/u

/** Como a API: acentos normalizados (NFC), sem espaços nas pontas nem repetidos. */
export function normalizeCatalogName(name: string) {
  return name.normalize("NFC").trim().replace(/\s+/g, " ")
}

type CatalogNameRules = {
  maxLength: number
  /** Mensagem do campo vazio ("Informe o nome do serviço."). */
  requiredMessage: string
}

export function validateCatalogName(rawName: string, { maxLength, requiredMessage }: CatalogNameRules) {
  const name = normalizeCatalogName(rawName)
  if (!name) return requiredMessage
  if (name.length < CATALOG_NAME_MIN_LENGTH) return `O nome deve ter pelo menos ${CATALOG_NAME_MIN_LENGTH} caracteres.`
  if (name.length > maxLength) return `O nome deve ter no máximo ${maxLength} caracteres.`
  if (!CATALOG_NAME_PATTERN.test(name)) return "Use letras, números, espaços e os símbolos & / - + . , ( )."
  return undefined
}
