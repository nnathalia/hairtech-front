import { describe, expect, it } from "vitest"

import {
  APPOINTMENT_STATUSES,
  isFinalAppointmentStatus,
  type AppointmentStatus,
} from "./appointment-status"

describe("estados do agendamento", () => {
  it("contempla os 6 estados do HairTech 1.0", () => {
    expect(APPOINTMENT_STATUSES).toEqual([
      "agendado",
      "confirmado",
      "em_andamento",
      "concluido",
      "cancelado",
      "nao_compareceu",
    ])
  })

  it.each<AppointmentStatus>(["concluido", "cancelado", "nao_compareceu"])(
    "%s é um estado final",
    (status) => {
      expect(isFinalAppointmentStatus(status)).toBe(true)
    }
  )

  it.each<AppointmentStatus>(["agendado", "confirmado", "em_andamento"])(
    "%s não é um estado final",
    (status) => {
      expect(isFinalAppointmentStatus(status)).toBe(false)
    }
  )
})
