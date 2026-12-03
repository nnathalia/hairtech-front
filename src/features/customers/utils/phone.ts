/**
 * Telefone brasileiro, nas mesmas regras da API (hairtech-back:
 * is-phone-br.decorator): DDD 11–99 e número fixo (8 dígitos) ou celular
 * (9 dígitos começando com 9). A API grava só os dígitos.
 */
const PHONE_PATTERN = /^[1-9][1-9](?:9\d{8}|[2-8]\d{7})$/
const MOBILE_PATTERN = /^[1-9][1-9]9\d{8}$/

/** Só os dígitos, sem o código do país (+55) na frente de um número completo. */
export function phoneDigits(value: string) {
  let digits = value.replace(/\D/g, "")
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) digits = digits.slice(2)
  return digits.slice(0, 11)
}

export function isValidPhone(value: string) {
  return PHONE_PATTERN.test(phoneDigits(value))
}

/** Celular: o único tipo de número que pode ter WhatsApp. */
export function isMobilePhone(value: string) {
  return MOBILE_PATTERN.test(phoneDigits(value))
}

/**
 * Máscara aplicada enquanto se digita: "(69) 9998", "(69) 3221-1234",
 * "(69) 99988-7766".
 */
export function formatPhone(value: string) {
  const digits = phoneDigits(value)
  if (digits.length === 0) return ""
  if (digits.length <= 2) return `(${digits}`

  const ddd = digits.slice(0, 2)
  const number = digits.slice(2)
  if (number.length <= 4) return `(${ddd}) ${number}`
  // Até 8 dígitos o número ainda pode ser fixo (4 + 4); com 9, é celular (5 + 4).
  const split = number.length === 9 ? 5 : 4
  return `(${ddd}) ${number.slice(0, split)}-${number.slice(split)}`
}

/** Conversa no WhatsApp (wa.me), só para celulares. */
export function whatsappUrl(value: string) {
  return isMobilePhone(value) ? `https://wa.me/55${phoneDigits(value)}` : null
}
