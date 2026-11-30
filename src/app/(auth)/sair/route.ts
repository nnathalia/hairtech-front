import { NextResponse, type NextRequest } from "next/server"

import { SESSION_COOKIE } from "@/features/auth/constants"

/**
 * Destino de `getCurrentUser()` quando a API recusa o token (expirado, logout
 * em outro lugar, senha redefinida). Apaga o cookie — o que não é possível
 * durante a renderização de uma página — e volta ao login com um aviso.
 */
export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login?status=sessao-expirada", request.url))
  response.cookies.delete(SESSION_COOKIE)
  return response
}
