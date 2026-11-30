import { HOME_PATH, LOGIN_PATH, SIGN_OUT_PATH } from "../constants"

/**
 * Regras de acesso por rota, usadas pelo `src/proxy.ts`.
 * É uma checagem otimista (só olha se o cookie existe); a validação real da
 * sessão acontece no servidor, em `getCurrentUser()`.
 */

/** Só fazem sentido para quem NÃO está logado: com sessão, vão para o início. */
const GUEST_ONLY_PATHS = [LOGIN_PATH, "/recuperar-senha"]

/** Abertas para todos, logados ou não. */
const PUBLIC_PATHS = [
  ...GUEST_ONLY_PATHS,
  "/definir-senha",
  "/redefinir-senha",
  SIGN_OUT_PATH,
  "/style-guide",
]

function matches(pathname: string, paths: string[]) {
  return paths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

export function isPublicPath(pathname: string) {
  return matches(pathname, PUBLIC_PATHS)
}

/**
 * Valida o destino pós-login vindo de `?next=`. Aceita apenas caminhos
 * internos para evitar open redirect (`//evil.com`, `https://…`, `/\evil`).
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return HOME_PATH
  }
  const pathname = next.split(/[?#]/)[0]
  if (matches(pathname, GUEST_ONLY_PATHS) || pathname === SIGN_OUT_PATH) return HOME_PATH
  return next
}

/** Retorna o caminho para onde redirecionar, ou `null` para seguir normalmente. */
export function resolveAuthRedirect(
  pathname: string,
  search: string,
  hasSession: boolean
): string | null {
  if (hasSession && matches(pathname, GUEST_ONLY_PATHS)) return HOME_PATH

  if (!hasSession && !isPublicPath(pathname)) {
    if (pathname === HOME_PATH) return LOGIN_PATH
    return `${LOGIN_PATH}?${new URLSearchParams({ next: `${pathname}${search}` })}`
  }

  return null
}
