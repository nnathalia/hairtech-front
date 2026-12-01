/**
 * Regras da tela 04c (profissional com atendimentos futuros não pode ser
 * inativado). Quem decide é a API (hairtech-back: user.service.ts); aqui só
 * explicamos o bloqueio com a contagem e o próximo atendimento.
 */

/** Item de `GET /appointments` com os campos usados aqui. */
export type AppointmentSlot = {
  date: string // AAAA-MM-DD
  startTime: string // HH:MM ou HH:MM:SS
  durationMinutes: number
  status: string
}

/** Estados que bloqueiam a inativação. */
const BLOCKING_STATUSES = new Set(["SCHEDULED", "CONFIRMED", "IN_PROGRESS"])

const FUTURE_APPOINTMENTS_PATTERN = /tem (\d+) agendamentos? futuros?/i

/** O 409 é o de atendimentos futuros? (outros 409: edição simultânea etc.) */
export function isFutureAppointmentsConflict(messages: string[]) {
  return messages.some((message) => FUTURE_APPOINTMENTS_PATTERN.test(message))
}

/** Total informado pela própria API: "Este profissional tem 5 agendamentos futuros…". */
export function parseFutureAppointmentsTotal(messages: string[]): number | null {
  for (const message of messages) {
    const match = FUTURE_APPOINTMENTS_PATTERN.exec(message)
    if (match) return Number(match[1])
  }
  return null
}

/** Minutos desde 1970 de uma data (AAAA-MM-DD) + hora (HH:MM), sem fuso. */
function toMinutes(date: string, time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return Date.parse(`${date}T00:00:00Z`) / 60_000 + hours * 60 + minutes
}

/**
 * Atendimentos que ainda bloqueiam, como na API: Agendado/Confirmado que não
 * começaram e Em andamento que não terminaram (o fim é início + duração, então
 * um atendimento que atravessa a meia-noite conta certo). Ordenados por início.
 */
export function upcomingAppointments<T extends AppointmentSlot>(
  items: T[],
  now: { date: string; time: string }
): T[] {
  const nowMinutes = toMinutes(now.date, now.time)
  return items
    .filter((item) => BLOCKING_STATUSES.has(item.status))
    .filter((item) => {
      const start = toMinutes(item.date, item.startTime)
      if (item.status === "IN_PROGRESS") return start + item.durationMinutes > nowMinutes
      return start >= nowMinutes
    })
    .sort((a, b) => toMinutes(a.date, a.startTime) - toMinutes(b.date, b.startTime))
}

/** Data (AAAA-MM-DD) e hora (HH:MM) atuais no fuso informado. */
export function nowInTimeZone(timeZone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ""
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` }
}

/** Soma dias a uma data AAAA-MM-DD. */
export function addDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
