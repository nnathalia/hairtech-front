import { NextResponse, type NextRequest } from "next/server"

import { HOME_PATH, LOGIN_PATH, SESSION_COOKIE } from "@/features/auth/constants"
import { getMe } from "@/features/auth/services/auth-api"
import { ApiError, isInactiveAccountError } from "@/features/auth/utils/api-error"

/**
 * Destino de `getCurrentUser()` quando a API recusa o token (expirado, logout
 * em outro lugar, senha redefinida). Apaga o cookie — o que não é possível
 * durante a renderização de uma página — e volta ao login com um aviso.
 *
 * Por ser um GET, qualquer site poderia apontar para cá. Por isso o cookie só
 * é apagado depois de a API confirmar que o token já não vale: com uma sessão
 * válida, nada muda e o usuário volta ao início.
 */
export async function GET(request: NextRequest) {
  const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url))
  const token = request.cookies.get(SESSION_COOKIE)?.value

  if (!token) return redirectTo(LOGIN_PATH)

  try {
    await getMe(token)
    return redirectTo(HOME_PATH)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      const status = isInactiveAccountError(error) ? "conta-inativa" : "sessao-expirada"
      const response = redirectTo(`${LOGIN_PATH}?status=${status}`)
      response.cookies.delete(SESSION_COOKIE)
      return response
    }
    // API indisponível: não dá para confirmar; mantém o cookie e deixa a
    // página inicial mostrar o erro (error.tsx).
    return redirectTo(HOME_PATH)
  }
}
