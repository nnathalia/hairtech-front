import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { Toaster, useToast, type ToastType } from "./toast"

function Trigger({ type }: { type: ToastType }) {
  const toast = useToast()

  return (
    <button
      type="button"
      onClick={() =>
        toast[type]({
          title: "Agendamento confirmado",
          description: "Sex, 12 jun às 13:00.",
          timeout: 0,
        })
      }
    >
      Disparar
    </button>
  )
}

function renderWithToaster(type: ToastType = "success") {
  return render(
    <Toaster>
      <Trigger type={type} />
    </Toaster>
  )
}

describe("Toaster / useToast", () => {
  it("exibe título e descrição do toast", async () => {
    renderWithToaster()

    await userEvent.click(screen.getByRole("button", { name: "Disparar" }))

    expect(await screen.findByText("Agendamento confirmado")).toBeInTheDocument()
    expect(screen.getByText("Sex, 12 jun às 13:00.")).toBeInTheDocument()
  })

  it.each([
    ["success", "text-success"],
    ["warning", "text-st-pending"],
    ["error", "text-st-cancel"],
    ["info", "text-st-progress"],
  ] as const)("estiliza o ícone do tipo %s", async (type, expectedClass) => {
    renderWithToaster(type)

    await userEvent.click(screen.getByRole("button", { name: "Disparar" }))
    // Toasts de erro têm prioridade alta e o Base UI também os replica num aviso
    // para leitores de tela, por isso o texto pode aparecer mais de uma vez.
    await screen.findAllByText("Agendamento confirmado")

    const icon = document.querySelector("[data-slot=toast-icon]")
    expect(icon).toHaveClass(expectedClass)
  })

  it("fecha o toast pelo botão de fechar", async () => {
    renderWithToaster()

    await userEvent.click(screen.getByRole("button", { name: "Disparar" }))
    await screen.findByText("Agendamento confirmado")

    // O Base UI oculta o botão de fechar da árvore de acessibilidade
    // (o toast é dispensado pelo teclado via F6/Esc), então buscamos pelo aria-label.
    await userEvent.click(screen.getByLabelText("Fechar notificação"))

    await waitFor(() =>
      expect(screen.queryByText("Agendamento confirmado")).not.toBeInTheDocument()
    )
  })
})
