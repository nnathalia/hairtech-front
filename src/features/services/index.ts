// API pública da feature de catálogo: serviços (RF15) e categorias (RF14).
// Outras partes da aplicação devem importar apenas daqui.
export { CategoriesSection, CategoriesSectionSkeleton } from "./components/categories-section"
export { CategoryDialogProvider, NewCategoryButton } from "./components/category-dialog-context"
export { NewServiceButton, ServiceDialogProvider } from "./components/service-dialog-context"
export { ServicesSection, ServicesSectionSkeleton } from "./components/services-section"
export { listServices } from "./services/services-api"
export type { Category, Service } from "./types/service"
