import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { AppIcon, Logo, LogoSymbol } from "./logo"

describe("Logo", () => {
  it("é exposto como imagem com nome acessível", () => {
    render(<Logo />)

    expect(screen.getByRole("img", { name: "HairTech versão 1.0" })).toBeInTheDocument()
  })

  it("exibe a marca e a versão por padrão", () => {
    render(<Logo />)

    expect(screen.getByText("HairTech")).toBeInTheDocument()
    expect(screen.getByText("Versão 1.0")).toBeInTheDocument()
  })

  it("oculta a versão com showVersion={false}", () => {
    render(<Logo showVersion={false} />)

    expect(screen.queryByText("Versão 1.0")).not.toBeInTheDocument()
  })

  it("usa texto branco no tom inverse", () => {
    render(<Logo tone="inverse" />)

    expect(screen.getByText("HairTech")).toHaveClass("text-white")
  })

  it("renderiza o lockup empilhado", () => {
    render(<Logo variant="stacked" />)

    expect(screen.getByRole("img")).toHaveClass("flex-col")
  })
})

describe("LogoSymbol", () => {
  it("usa o traço 2.2 da marca e fica oculto para leitores de tela", () => {
    const { container } = render(<LogoSymbol size={32} />)
    const svg = container.querySelector("svg")

    expect(svg).toHaveAttribute("stroke-width", "2.2")
    expect(svg).toHaveAttribute("width", "32")
    expect(svg).toHaveAttribute("aria-hidden")
  })
})

describe("AppIcon", () => {
  it("aplica o tamanho e o raio proporcionais", () => {
    render(<AppIcon size={48} />)

    const icon = screen.getByRole("img", { name: "HairTech" })
    expect(icon).toHaveStyle({ width: "48px", height: "48px", borderRadius: "12px" })
  })
})
