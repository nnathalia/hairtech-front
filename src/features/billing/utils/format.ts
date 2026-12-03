import type { BillingPeriod } from "../types/billing"
import { isWholeMonth } from "./billing-period"

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
const moneyShort = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const count = new Intl.NumberFormat("pt-BR")

/** Intl separa "R$" do número com espaço sem quebra; o protótipo usa espaço comum. */
const plainSpace = (text: string) => text.replace(/ /g, " ")

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]
const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
]

const parts = (date: string) => {
  const [year, month, day] = date.split("-")
  return { year, month: Number(month) - 1, day }
}

/** 18430 → "R$ 18.430,00" (indicadores e totais). */
export const formatMoney = (value: number) => plainSpace(money.format(value))

/** 6160 → "R$ 6.160" (gráfico e lista por serviço). */
export const formatMoneyShort = (value: number) => plainSpace(moneyShort.format(value))

/** 5.3 → "5,3%". */
export const formatPercent = (value: number) => `${decimal.format(value)}%`

/** 1284 → "1.284". */
export const formatCount = (value: number) => count.format(value)

/** Variação com sinal: 12.4 → "+12,4%", -0.9 → "−0,9%" (sinal de menos tipográfico). */
export function formatChange(value: number, unit: "%" | "" = "%") {
  const text = unit === "%" ? decimal.format(Math.abs(value)) : count.format(Math.abs(value))
  const sign = value > 0 ? "+" : value < 0 ? "−" : ""
  return `${sign}${text}${unit}`
}

/** "2026-05-01" → "01 mai 2026" (campos de data). */
export function formatDayShort(date: string) {
  const { year, month, day } = parts(date)
  return `${day} ${MONTHS[month]} ${year}`
}

/** "2026-05-01" → "01/05/2026". */
export function formatDay(date: string) {
  const { year, month, day } = parts(date)
  return `${day}/${String(month + 1).padStart(2, "0")}/${year}`
}

/** "2026-04-01" → "abr" (comparação: "+19 vs. abr"). */
export const monthShort = (date: string) => MONTHS[parts(date).month]

/** "Maio · 2026" para um mês inteiro; "01/05/2026 – 15/05/2026" para os demais períodos. */
export function periodLabel(period: BillingPeriod) {
  if (isWholeMonth(period)) {
    const { year, month } = parts(period.dateFrom)
    return `${MONTH_NAMES[month]} · ${year}`
  }
  if (period.dateFrom === period.dateTo) return formatDay(period.dateFrom)
  return `${formatDay(period.dateFrom)} – ${formatDay(period.dateTo)}`
}

/** Com quem os números são comparados: "vs. abr" ou "vs. período anterior". */
export function comparisonLabel(current: BillingPeriod, previous: BillingPeriod) {
  return isWholeMonth(current) ? `vs. ${monthShort(previous.dateFrom)}` : "vs. período anterior"
}

/** Descrição completa da comparação, para leitores de tela e o `title`. */
export function comparisonDescription(current: BillingPeriod, previous: BillingPeriod) {
  if (isWholeMonth(current)) {
    const { year, month } = parts(previous.dateFrom)
    return `em relação a ${MONTH_NAMES[month].toLowerCase()} de ${year}`
  }
  return `em relação ao período anterior (${formatDay(previous.dateFrom)} a ${formatDay(previous.dateTo)})`
}
