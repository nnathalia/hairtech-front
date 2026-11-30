import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Badge } from "./badge"

describe("Badge", () => {
  it("usa o tom neutro por padrão", () => {
    render(<Badge>Inativo</Badge>)

    expect(screen.getByText("Inativo")).toHaveClass("bg-st-neutral-bg", "text-st-neutral")
  })

  it.each([
    ["success", "bg-st-confirm-bg"],
    ["done", "bg-st-done-bg"],
    ["info", "bg-st-progress-bg"],
    ["danger", "bg-st-cancel-bg"],
    ["pending", "bg-st-pending-bg"],
    ["gold", "bg-gold"],
  ] as const)("aplica o tom %s", (tone, expectedClass) => {
    render(<Badge tone={tone}>Status</Badge>)

    expect(screen.getByText("Status")).toHaveClass(expectedClass)
  })

  it("não exibe o ponto indicador por padrão", () => {
    render(<Badge>Sem ponto</Badge>)

    expect(screen.getByText("Sem ponto").querySelector("[aria-hidden]")).toBeNull()
  })

  it("exibe o ponto indicador com dot", () => {
    render(<Badge dot>Com ponto</Badge>)

    expect(screen.getByText("Com ponto").querySelector("[aria-hidden]")).toBeInTheDocument()
  })
})
