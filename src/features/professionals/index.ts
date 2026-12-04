// API pública da feature de profissionais (GET /professionals).
// Outras partes da aplicação devem importar apenas daqui.
export { listProfessionals } from "./services/professionals-api"
export type { Professional } from "./types/professional"
