// API pública da feature de autenticação.
// Outras partes da aplicação devem importar apenas daqui.
export { AuthBrandPanel, AuthShell, LoginBrandPanel } from "./components/auth-shell"
export { ForgotPasswordForm } from "./components/forgot-password-form"
export { InvalidLinkNotice } from "./components/invalid-link-notice"
export { LoginForm } from "./components/login-form"
export { LoginStatusNotice } from "./components/login-status-notice"
export { SetPasswordForm } from "./components/set-password-form"
export { INVITE_LINK_VALIDITY, RESET_LINK_VALIDITY } from "./utils/link-validity"
export { readLinkParams } from "./utils/link-params"
export type { AuthUser, UserRole } from "./types/auth"
