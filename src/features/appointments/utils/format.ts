const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

/** "R$ 220,00". O espaço do Intl vira espaço comum, para busca e testes. */
export function formatPrice(value: number) {
  return currency.format(value).replace(/\s/g, " ")
}

/** "69994317788" → "(69) 99431-7788"; fixo com 10 dígitos → "(69) 3221-4455". */
export function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, "")
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return phone
}

/** "Rosabelle Wolff" → "Rosabelle W." (cards da agenda semanal). */
export function shortName(name: string) {
  const [first, ...rest] = name.trim().split(/\s+/)
  const last = rest.at(-1)
  return last ? `${first} ${last[0].toUpperCase()}.` : first
}

/** "James Kent" → "James" (linha do tempo). */
export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name
}
