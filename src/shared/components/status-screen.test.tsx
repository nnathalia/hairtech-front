import { render, screen } from "@testing-library/react"
import { Compass } from "lucide-react"
import { describe, expect, it } from "vitest"

import { LoadingScreen, StatusScreen } from "./status-screen"

describe("StatusScreen", () => {
  it("exibe título, descrição, eyebrow e ações", () => {
    render(
      <StatusScreen
        eyebrow="Erro 404"
        title="Página não encontrada"
        description="Confira o link."
        actions={<button type="button">Voltar</button>}
      />
    )

    expect(screen.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeInTheDocument()
    expect(screen.getByText("Erro 404")).toHaveClass("ht-eyebrow")
    expect(screen.getByText("Confira o link.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument()
  })

  it("no modo seção usa o título menor e não mostra a marca", () => {
    render(<StatusScreen title="Cliente não encontrado" />)

    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("ht-h2")
    expect(screen.queryByRole("img", { name: /HairTech/ })).not.toBeInTheDocument()
    expect(screen.queryByRole("main")).not.toBeInTheDocument()
  })

  it("no modo página vira o main, com a marca e o título maior", () => {
    render(<StatusScreen size="page" title="Página não encontrada" />)

    expect(screen.getByRole("main")).toBeInTheDocument()
    expect(screen.getByRole("img", { name: /HairTech/ })).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("ht-h1")
  })

  it("aplica o tom no tile do ícone", () => {
    render(<StatusScreen tone="danger" title="Erro" icon={<Compass data-testid="icon" />} />)

    expect(screen.getByTestId("icon").parentElement).toHaveClass("bg-st-cancel-bg", "text-st-cancel")
  })
})

describe("LoadingScreen", () => {
  it("anuncia o carregamento para leitores de tela", () => {
    render(<LoadingScreen size="section" label="Carregando agenda…" />)

    expect(screen.getByRole("status")).toHaveTextContent("Carregando agenda…")
  })
})
