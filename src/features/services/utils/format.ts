const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Intl separa "R$" do número com espaço sem quebra; o protótipo usa espaço comum. */
const plainSpace = (text: string) => text.replace(/ /g, " ")

/** 220 → "R$ 220,00". */
export const formatPrice = (value: number) => plainSpace(money.format(value))

/** 90 → "90 min". */
export const formatDuration = (minutes: number) => `${minutes} min`

/** Maior preço aceito (numeric(10,2) na API). */
export const PRICE_MAX = 99_999_999.99

/** Dígitos que cabem no preço: 8 de reais e 2 de centavos. */
const PRICE_MAX_DIGITS = 10

/** 120 → "120,00" (valor inicial do campo de preço na edição). */
export const priceToInput = (value: number) => decimal.format(value)

/**
 * Máscara do campo de preço: os dígitos entram pela direita, como centavos.
 * "1" → "0,01", "12000" → "120,00", "123456" → "1.234,56". Só zeros: "000"
 * vira "0,00" (serviço gratuito), e menos de três zeros esvazia — assim o
 * backspace em "0,00" limpa o campo.
 */
export function maskPrice(text: string) {
  const raw = text.replace(/\D/g, "")
  const digits = raw.replace(/^0+/, "").slice(0, PRICE_MAX_DIGITS)
  if (!digits) return raw.length >= 3 ? "0,00" : ""
  return priceToInput(Number(digits) / 100)
}

/** "1.234,50" → 1234.5; `null` se não for um preço no formato da tela. */
export function parsePrice(text: string): number | null {
  const value = text.trim()
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(value)) return null
  return Number(value.replace(/\./g, "").replace(",", "."))
}
