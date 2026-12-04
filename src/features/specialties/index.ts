// API pública da feature de especialidades (RF12).
// Outras partes da aplicação devem importar apenas daqui.
export { NewSpecialtyButton, SpecialtyDialogProvider } from "./components/specialty-dialog-context"
export { SpecialtiesSection, SpecialtiesSectionSkeleton } from "./components/specialties-section"
export { listSpecialties } from "./services/specialties-api"
export type { Specialty } from "./types/specialty"
