"use client"

import { useSearchParams } from "next/navigation"

/**
 * Repassa o `?next=` da URL para a Server Action de login, que valida o
 * caminho e redireciona para ele depois de entrar.
 */
function LoginNextInput() {
  const next = useSearchParams().get("next")
  return next ? <input type="hidden" name="next" value={next} /> : null
}

export { LoginNextInput }
