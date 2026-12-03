import type { BillingPeriod } from "../types/billing"

/**
 * Nome do PDF, lido do `Content-Disposition` da API
 * (`attachment; filename="faturamento-2026-05-01-a-2026-05-31.pdf"`).
 * Sem o cabeçalho, monta o mesmo nome a partir do período.
 */
export function reportFileName(contentDisposition: string | null, { dateFrom, dateTo }: BillingPeriod) {
  const match = contentDisposition?.match(/filename="?([^";]+)"?/i)
  const name = match?.[1]?.trim()
  // Só o nome: nada de caminhos vindos do cabeçalho.
  if (name && !/[\\/]/.test(name)) return name
  return `faturamento-${dateFrom}-a-${dateTo}.pdf`
}
