// API pública da feature de autenticação.
// Outras partes da aplicação devem importar apenas daqui.
// Exceção: `src/proxy.ts` importa `constants` e `utils/route-access` direto, para não carregar componentes.
// Exceção: componentes cliente importam utils puros (ex.: `utils/role-label`) direto, pois este
// index também exporta serviços `server-only`. Tipos podem vir daqui com `import type`.
export { AuthBrandPanel, AuthShell, LoginBrandPanel } from "./components/auth-shell"
export { CurrentUserCard, CurrentUserCardSkeleton } from "./components/current-user-card"
export { ForgotPasswordForm } from "./components/forgot-password-form"
export { InvalidLinkNotice } from "./components/invalid-link-notice"
export { LoginForm } from "./components/login-form"
export { LoginStatusNotice } from "./components/login-status-notice"
export { LogoutButton } from "./components/logout-button"
export { MyProfileSection, MyProfileSectionSkeleton } from "./components/my-profile-section"
export { SetPasswordForm } from "./components/set-password-form"
export { apiFetch, apiFetchCached, apiFetchFile } from "./services/api-fetch"
export { getCurrentUser, type CurrentUser } from "./services/current-user"
export { INVITE_LINK_VALIDITY, RESET_LINK_VALIDITY } from "./utils/link-validity"
export { readLinkParams } from "./utils/link-params"
export { getRoleLabel } from "./utils/role-label"
export { ApiError, toUserMessage } from "./utils/api-error"
export type { AuthUser, UserRole } from "./types/auth"
