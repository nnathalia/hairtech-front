import { NextResponse, type NextRequest } from "next/server"

// Import direto (e não pelo index da feature) para manter o proxy leve:
// o index também exporta componentes React.
import { SESSION_COOKIE } from "@/features/auth/constants"
import { resolveAuthRedirect } from "@/features/auth/utils/route-access"

/**
 * Proteção de rotas (checagem otimista): sem cookie de sessão, rotas privadas
 * vão para o login; com cookie, o login vai para o início. A validação real do
 * token é feita no servidor por `getCurrentUser()`.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const hasSession = request.cookies.has(SESSION_COOKIE)

  const destination = resolveAuthRedirect(pathname, search, hasSession)
  if (!destination) return NextResponse.next()

  return NextResponse.redirect(new URL(destination, request.url))
}

export const config = {
  // Ignora arquivos estáticos, otimização de imagens e assets de public/.
  matcher: [
    "/((?!_next/static|_next/image|icon\\.svg|favicon\\.ico|auth/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
