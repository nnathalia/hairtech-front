"use server"

import { refresh } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, toUserMessage } from "@/features/auth"
import type { WorkScheduleDay } from "@/features/users"
import {
  isTimeRangeList,
  parseConflictAppointments,
  sortRanges,
  validateRanges,
} from "@/shared/utils/time-ranges"

import { setMyWorkDay } from "../services/work-schedule-api"
import type { SaveWorkScheduleResult, WorkDayChange } from "../types/work-schedule"
import { DAY_LABELS, isWeekDay } from "../utils/week"

const INVALID_REQUEST = "Não foi possível ler as faixas. Recarregue a página e tente de novo."
const FORBIDDEN = "Só o próprio profissional pode alterar a sua jornada."

function isChangeList(value: unknown): value is WorkDayChange[] {
  return (
    Array.isArray(value) &&
    value.every((item) => !!item && typeof item === "object" && isWeekDay(item.dayOfWeek) && isTimeRangeList(item.timeRanges))
  )
}

/**
 * RF17 — Tela 29 · Salva as faixas dos dias alterados da Minha Jornada. A API
 * recebe um dia por vez, então os dias são enviados em ordem e o primeiro
 * problema interrompe o resto (os já salvos voltam em `saved`). A permissão,
 * os dias autorizados e os agendamentos afetados são verificados pela API.
 */
export async function saveMyWorkScheduleAction(changes: WorkDayChange[]): Promise<SaveWorkScheduleResult> {
  if (!isChangeList(changes)) return { status: "error", saved: [], message: INVALID_REQUEST }

  const days = changes.map(({ dayOfWeek, timeRanges }) => ({
    dayOfWeek,
    timeRanges: sortRanges(timeRanges.map(({ startTime, endTime }) => ({ startTime, endTime }))),
  }))

  for (const { dayOfWeek, timeRanges } of days) {
    const problem = validateRanges(timeRanges, { allowEmpty: true })
    if (problem) return { status: "error", saved: [], message: `${DAY_LABELS[dayOfWeek]}: ${problem}` }
  }

  const saved: WorkScheduleDay[] = []
  for (const { dayOfWeek, timeRanges } of days) {
    try {
      saved.push(await setMyWorkDay(dayOfWeek, timeRanges))
    } catch (error) {
      unstable_rethrow(error)
      if (saved.length > 0) refresh()
      const dayLabel = DAY_LABELS[dayOfWeek]
      if (error instanceof ApiError && error.status === 409) {
        return {
          status: "conflict",
          saved,
          dayLabel,
          message: toUserMessage(error),
          appointments: parseConflictAppointments(error.body),
        }
      }
      return { status: "error", saved, message: `${dayLabel}: ${toUserMessage(error, { 403: FORBIDDEN })}` }
    }
  }

  refresh()
  return { status: "success", saved }
}
