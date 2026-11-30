import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import { Input } from "./input"

describe("Field", () => {
  it("associa o rótulo ao campo pelo htmlFor", () => {
    render(
      <Field>
        <FieldLabel htmlFor="email">E-mail</FieldLabel>
        <Input id="email" />
      </Field>
    )

    expect(screen.getByLabelText("E-mail")).toBeInTheDocument()
  })

  it("exibe o asterisco de obrigatório oculto para leitores de tela", () => {
    render(<FieldLabel required>Nome</FieldLabel>)

    const asterisk = screen.getByText("*")
    expect(asterisk).toHaveAttribute("aria-hidden")
  })

  it("não exibe asterisco quando o campo é opcional", () => {
    render(<FieldLabel>Observações</FieldLabel>)

    expect(screen.queryByText("*")).not.toBeInTheDocument()
  })

  it("liga o texto de ajuda ao campo via aria-describedby", () => {
    render(
      <Field>
        <FieldLabel htmlFor="tel">Telefone</FieldLabel>
        <Input id="tel" aria-describedby="tel-help" />
        <FieldDescription id="tel-help">Com DDD.</FieldDescription>
      </Field>
    )

    expect(screen.getByLabelText("Telefone")).toHaveAccessibleDescription("Com DDD.")
  })

  it("anuncia a mensagem de erro como alerta", () => {
    render(<FieldError>Informe um horário válido.</FieldError>)

    expect(screen.getByRole("alert")).toHaveTextContent("Informe um horário válido.")
  })
})
