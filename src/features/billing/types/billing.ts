/** Período de apuração: os dois dias incluídos, no formato AAAA-MM-DD. */
export type BillingPeriod = { dateFrom: string; dateTo: string }

/** Atalhos de período da tela 25 ("Personalizado" = qualquer outro intervalo). */
export type BillingPreset = "today" | "week" | "month" | "custom"

/** Agrupamento do card "Por serviço". */
export type BillingGrouping = "byService" | "byProfessional" | "byCategory"

/** Semana do período: blocos de 7 dias a partir do primeiro dia ("Sem 1"). */
export type BillingWeek = BillingPeriod & {
  label: string
  total: number
  completed: number
  /** A semana de maior faturamento (no máximo uma; nenhuma sem atendimentos). */
  best: boolean
}

/** Serviço, profissional ou categoria, do maior para o menor faturamento. */
export type BillingGroup = {
  id: string
  name: string
  completed: number
  total: number
  /** Participação no faturamento do período, em %. */
  share: number
}

/** Resposta de `GET /billing` (RF25 · RN17). */
export type Billing = {
  period: BillingPeriod
  summary: {
    /** Soma dos atendimentos concluídos. */
    total: number
    completed: number
    averageTicket: number
    canceled: number
    /** Todos os agendamentos do período, de qualquer status. */
    appointments: number
    /** Cancelados ÷ agendamentos do período, em %. */
    cancellationRate: number
  }
  comparison: {
    /** Mês anterior quando o período é um mês inteiro; senão, os mesmos dias logo antes. */
    period: BillingPeriod
    /** Variação em %; `null` sem faturamento no período anterior. */
    totalChange: number | null
    /** Diferença de atendimentos concluídos (pode ser negativa). */
    completedChange: number
    /** Variação em %; `null` sem atendimentos no período anterior. */
    averageTicketChange: number | null
  }
  weeks: BillingWeek[]
  byService: BillingGroup[]
  byProfessional: BillingGroup[]
  byCategory: BillingGroup[]
}
