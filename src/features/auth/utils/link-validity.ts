/**
 * Validade dos links enviados por e-mail, conforme a API
 * (`access-token.service.ts`): convite = 72 h, recuperação = 1 h, ambos de uso único.
 */
export const INVITE_LINK_VALIDITY = "72 horas"
export const RESET_LINK_VALIDITY = "1 hora"
