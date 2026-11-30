import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import type { AppointmentStatus } from "../types/appointment-status"

import {
  AppointmentStatusBadge,
  getAppointmentStatusLabel,
} from "./appointment-status-badge"

const CASES: [AppointmentStatus, string, string][] = [
  ["agendado", "Agendado", "text-st-pending"],
  ["confirmado", "Confirmado", "text-st-confirm"],
  ["em_andamento", "Em andamento", "text-st-progress"],
  ["concluido", "Concluído", "text-st-done"],
  ["cancelado", "Cancelado", "text-st-cancel"],
  ["nao_compareceu", "Não compareceu", "text-st-neutral"],
]

describe("AppointmentStatusBadge", () => {
  it.each(CASES)("exibe %s como “%s” com a cor %s", (status, label, colorClass) => {
    render(<AppointmentStatusBadge status={status} />)

    const badge = screen.getByText(label)
    expect(badge).toHaveAttribute("data-status", status)
    expect(badge).toHaveClass(colorClass)
  })

  it("sempre exibe o ponto indicador", () => {
    render(<AppointmentStatusBadge status="confirmado" />)

    const badge = screen.getByText("Confirmado")
    expect(badge.querySelector("[aria-hidden]")).toBeInTheDocument()
  })

  it("repassa props extras para o badge", () => {
    render(<AppointmentStatusBadge status="cancelado" className="ml-2" title="Status" />)

    const badge = screen.getByTitle("Status")
    expect(badge).toHaveClass("ml-2")
  })
})

describe("getAppointmentStatusLabel", () => {
  it.each(CASES)("%s → %s", (status, label) => {
    expect(getAppointmentStatusLabel(status)).toBe(label)
  })
})
