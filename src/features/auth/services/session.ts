import "server-only"

import { cookies } from "next/headers"

/**
 * Sessão do painel: o JWT devolvido pela API fica num cookie httpOnly,
 * inacessível ao JavaScript do navegador, com a mesma validade do token.
 */
export const SESSION_COOKIE = "ht_session"

export async function createSession(accessToken: string, expiresIn: number) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: expiresIn,
  })
}

export async function getSessionToken() {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE)?.value
}

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}
