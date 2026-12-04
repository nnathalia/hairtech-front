import type { ScheduleConflictAppointment, TimeRange } from "@/shared/utils/time-ranges"

export type { TimeRange }

/** Turno padrão do estabelecimento (RF18), como devolvido por `GET /default-shift`. */
export type DefaultShift = {
  /** Faixas em ordem; vazia enquanto o turno não foi configurado. */
  timeRanges: TimeRange[]
}

export type SaveDefaultShiftResult =
  | { status: "success"; timeRanges: TimeRange[] }
  | { status: "conflict"; message: string; appointments: ScheduleConflictAppointment[] }
  | { status: "error"; message: string }
