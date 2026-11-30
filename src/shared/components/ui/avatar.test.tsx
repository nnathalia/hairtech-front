import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Avatar, getAvatarTone } from "./avatar"

const TONES = ["bg-a1", "bg-a2", "bg-a3", "bg-a4", "bg-a5", "bg-a6"]

describe("getAvatarTone", () => {
  it("retorna sempre um dos 6 tons da paleta", () => {
    for (const name of ["Ana", "Bruno Costa", "Camila Duarte", "Zé", ""]) {
      expect(TONES).toContain(getAvatarTone(name))
    }
  })

  it("é determinístico: o mesmo nome sempre recebe a mesma cor", () => {
    expect(getAvatarTone("Juliana Pereira")).toBe(getAvatarTone("Juliana Pereira"))
  })

  it("ignora caixa e espaços nas pontas", () => {
    expect(getAvatarTone("  juliana pereira ")).toBe(getAvatarTone("Juliana Pereira"))
  })

  it("distribui nomes diferentes entre vários tons", () => {
    const names = Array.from({ length: 30 }, (_, i) => `Cliente ${i}`)
    const used = new Set(names.map(getAvatarTone))

    expect(used.size).toBeGreaterThan(1)
  })
})

describe("Avatar", () => {
  it("exibe as iniciais do nome", () => {
    render(<Avatar name="Fernanda Lima" />)

    expect(screen.getByText("FL")).toBeInTheDocument()
  })

  it("expõe o nome completo como rótulo acessível", () => {
    render(<Avatar name="Fernanda Lima" />)

    expect(screen.getByLabelText("Fernanda Lima")).toBeInTheDocument()
  })

  it("aplica a cor derivada do nome", () => {
    const { container } = render(<Avatar name="Fernanda Lima" />)

    expect(container.firstChild).toHaveClass(getAvatarTone("Fernanda Lima"))
  })

  it.each([
    ["sm", "size-7"],
    ["default", "size-9"],
    ["lg", "size-12"],
  ] as const)("aplica o tamanho %s", (size, expectedClass) => {
    const { container } = render(<Avatar name="Ana" size={size} />)

    expect(container.firstChild).toHaveClass(expectedClass)
  })
})
