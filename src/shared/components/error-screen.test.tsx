import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ErrorScreen, errorDigest } from "./error-screen"

function errorWithDigest(digest: string) {
  return Object.assign(new Error("falhou"), { digest })
}

describe("errorDigest", () => {
  it("lê o digest de um Error do servidor", () => {
    expect(errorDigest(errorWithDigest("abc123"))).toBe("abc123")
  })

  it("ignora valores que não são Error ou não têm digest", () => {
    expect(errorDigest("falhou")).toBeUndefined()
    expect(errorDigest(new Error("falhou"))).toBeUndefined()
    expect(errorDigest({ digest: "abc123" })).toBeUndefined()
  })
})

describe("ErrorScreen", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("tenta de novo ao clicar no botão", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    const retry = vi.fn()
    render(<ErrorScreen error={new Error("falhou")} retry={retry} />)

    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }))

    expect(retry).toHaveBeenCalledOnce()
  })

  it("mostra o código do erro quando há digest e registra o erro no console", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    const error = errorWithDigest("abc123")
    render(<ErrorScreen error={error} retry={() => {}} />)

    expect(screen.getByText("Código do erro: abc123")).toBeInTheDocument()
    expect(log).toHaveBeenCalledWith(error)
  })

  it("omite o código quando não há digest", () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    render(<ErrorScreen error="falhou" retry={() => {}} />)

    expect(screen.queryByText(/Código do erro/)).not.toBeInTheDocument()
  })
})
