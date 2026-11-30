import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CircleCheck, Mail } from "lucide-react"
import { describe, expect, it } from "vitest"

import { Input } from "./input"

describe("Input", () => {
  it("renderiza o campo sem wrapper quando não há ícone nem afixo", () => {
    const { container } = render(<Input aria-label="Nome" />)

    expect(container.querySelector("[data-slot=input-group]")).not.toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveClass("h-[42px]")
  })

  it("exibe o ícone à esquerda e reserva espaço para ele", () => {
    const { container } = render(<Input aria-label="E-mail" icon={<Mail data-testid="icon" />} />)

    expect(container.querySelector("[data-slot=input-group]")).toBeInTheDocument()
    expect(screen.getByTestId("icon")).toBeInTheDocument()
    expect(screen.getByRole("textbox")).toHaveClass("pl-10")
  })

  it("exibe o afixo à direita e reserva espaço para ele", () => {
    render(
      <Input aria-label="Telefone" trailing={<CircleCheck data-testid="valid" />} />
    )

    expect(screen.getByTestId("valid")).toBeInTheDocument()
    expect(screen.getByRole("textbox")).toHaveClass("pr-10")
  })

  it("aplica className no próprio input, não no wrapper", () => {
    render(<Input aria-label="Busca" icon={<Mail />} className="max-w-xs" />)

    expect(screen.getByRole("textbox")).toHaveClass("max-w-xs")
  })

  it("aceita digitação", async () => {
    render(<Input aria-label="Cliente" />)

    await userEvent.type(screen.getByRole("textbox"), "Juliana")

    expect(screen.getByRole("textbox")).toHaveValue("Juliana")
  })

  it("marca o campo como inválido via aria-invalid", () => {
    render(<Input aria-label="Horário" aria-invalid />)

    expect(screen.getByRole("textbox")).toBeInvalid()
  })

  it("respeita o estado desabilitado", () => {
    render(<Input aria-label="Perfil" disabled />)

    expect(screen.getByRole("textbox")).toBeDisabled()
  })
})
