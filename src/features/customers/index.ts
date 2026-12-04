// API pública da feature de clientes (RF08 / RF09 / RF10 / RF11).
// Outras partes da aplicação devem importar apenas daqui.
export { CustomerDialogProvider, NewCustomerButton } from "./components/customer-dialog-context"
export { CustomerProfileSkeleton } from "./components/customer-profile"
export { CustomerProfileSection, NewAppointmentLink } from "./components/customer-profile-section"
export { CanManageCustomers, CustomersSection, CustomersSectionSkeleton } from "./components/customers-section"
export { listCustomers } from "./services/customers-api"
export type { Customer } from "./types/customer"
