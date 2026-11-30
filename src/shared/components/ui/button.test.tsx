import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button, buttonVariants } from "./button"

describe("Button", () => {
  it("renderiza um botão com o texto", () => {
    render(<Button>Salvar</Button>)

    expect(screen.getByRole("button", { name: "Salvar" })).toBeInTheDocument()
  })

  it("usa a variante primária e o tamanho de 40px por padrão", () => {
    render(<Button>Salvar</Button>)

    const button = screen.getByRole("button")
    expect(button).toHaveClass("bg-green", "h-10")
  })

  it.each([
    ["gold", "bg-gold"],
    ["outline", "border-border"],
    ["ghost", "text-subtle"],
    ["destructive", "text-st-cancel"],
    ["link", "text-green"],
  ] as const)("aplica a variante %s", (variant, expectedClass) => {
    render(<Button variant={variant}>Ação</Button>)

    expect(screen.getByRole("button")).toHaveClass(expectedClass)
  })

  it("aplica o tamanho pequeno de 34px", () => {
    render(<Button size="sm">Ação</Button>)

    expect(screen.getByRole("button")).toHaveClass("h-[34px]")
  })

  it("chama onClick ao ser clicado", async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Agendar</Button>)

    await userEvent.click(screen.getByRole("button"))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it("não dispara onClick quando desabilitado", async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Agendar
      </Button>
    )

    await userEvent.click(screen.getByRole("button"))

    expect(screen.getByRole("button")).toBeDisabled()
    expect(onClick).not.toHaveBeenCalled()
  })

  it("mescla className personalizada", () => {
    render(<Button className="w-full">Entrar</Button>)

    expect(screen.getByRole("button")).toHaveClass("w-full", "bg-green")
  })

  it("expõe buttonVariants para estilizar links", () => {
    expect(buttonVariants({ variant: "outline", size: "sm" })).toContain("h-[34px]")
  })
})
