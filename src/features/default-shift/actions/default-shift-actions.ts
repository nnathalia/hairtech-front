"use server"

import { refresh } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, toUserMessage } from "@/features/auth"
import {
  isTimeRangeList,
  parseConflictAppointments,
  sortRanges,
  validateRanges,
  type TimeRange,
} from "@/shared/utils/time-ranges"

import { setDefaultShift } from "../services/default-shift-api"
import type { SaveDefaultShiftResult } from "../types/default-shift"

const INVALID_REQUEST = "Não foi possível ler as faixas. Recarregue a página e tente de novo."
const FORBIDDEN = "Só o Administrador pode alterar o turno padrão."

/**
 * RF18 — Tela 28b · Salva as faixas do turno padrão. Os dados vêm do
 * navegador, então as regras são conferidas de novo aqui; a permissão
 * (apenas Administrador) e os agendamentos afetados são verificados pela API.
 */
export async function saveDefaultShiftAction(timeRanges: TimeRange[]): Promise<SaveDefaultShiftResult> {
  if (!isTimeRangeList(timeRanges)) return { status: "error", message: INVALID_REQUEST }

  const ranges = sortRanges(timeRanges.map(({ startTime, endTime }) => ({ startTime, endTime })))
  const problem = validateRanges(ranges)
  if (problem) return { status: "error", message: problem }

  try {
    const saved = await setDefaultShift(ranges)
    refresh()
    return { status: "success", timeRanges: saved.timeRanges }
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ApiError && error.status === 409) {
      return {
        status: "conflict",
        message: toUserMessage(error),
        appointments: parseConflictAppointments(error.body),
      }
    }
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }
}
