/** Faixa de horário, "HH:MM" (24 horas). */
export type TimeRange = { startTime: string; endTime: string }

/** Turno padrão do estabelecimento (RF18), como devolvido por `GET /default-shift`. */
export type DefaultShift = {
  /** Faixas em ordem; vazia enquanto o turno não foi configurado. */
  timeRanges: TimeRange[]
}

/** Agendamento futuro que ficaria fora das novas faixas (corpo do 409 de `PUT /default-shift`). */
export type ShiftConflictAppointment = {
  id: string
  /** AAAA-MM-DD */
  date: string
  /** HH:MM */
  startTime: string
  status: "SCHEDULED" | "CONFIRMED"
  customer: { name: string }
  service: { name: string }
  professional: { name: string }
}

export type SaveDefaultShiftResult =
  | { status: "success"; timeRanges: TimeRange[] }
  | { status: "conflict"; message: string; appointments: ShiftConflictAppointment[] }
  | { status: "error"; message: string }
