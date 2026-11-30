/** Cookie httpOnly que guarda o JWT da API. */
export const SESSION_COOKIE = "ht_session"

export const LOGIN_PATH = "/login"
/** Para onde o usuário vai depois de entrar. Trocar pelo painel quando ele existir. */
export const HOME_PATH = "/"
/** Route handler que apaga uma sessão revogada e volta para o login. */
export const SIGN_OUT_PATH = "/sair"
