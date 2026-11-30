import { render, screen } from "@testing-library/react"
import { CalendarDays } from "lucide-react"
import { describe, expect, it } from "vitest"

import { StatCard } from "./stat-card"

describe("StatCard", () => {
  it("exibe o rótulo e o valor", () => {
    render(<StatCard label="Agendamentos hoje" value="19" />)

    expect(screen.getByText("Agendamentos hoje")).toBeInTheDocument()
    expect(screen.getByText("19")).toHaveClass("ht-stat")
  })

  it("exibe o ícone quando informado", () => {
    render(
      <StatCard label="Hoje" value="19" icon={<CalendarDays data-testid="icon" />} />
    )

    expect(screen.getByTestId("icon")).toBeInTheDocument()
  })

  it("mostra variação positiva com sinal de + e tom de sucesso", () => {
    render(<StatCard label="Hoje" value="19" trend={12} />)

    const trend = screen.getByText("+12%")
    expect(trend).toHaveClass("text-success")
  })

  it("trata variação zero como positiva", () => {
    render(<StatCard label="Hoje" value="19" trend={0} />)

    expect(screen.getByText("+0%")).toBeInTheDocument()
  })

  it("mostra variação negativa sem + e com tom de cancelado", () => {
    render(<StatCard label="Faturamento" value="R$ 8.420" trend={-4} />)

    const trend = screen.getByText("-4%")
    expect(trend).toHaveClass("text-st-cancel")
  })

  it("omite a variação quando não informada", () => {
    render(<StatCard label="Clientes" value="142" />)

    expect(screen.queryByText(/%$/)).not.toBeInTheDocument()
  })
})
