// API pública da feature de clientes (RF08 / RF09 / RF10).
// Outras partes da aplicação devem importar apenas daqui.
export { CustomerDialogProvider, NewCustomerButton } from "./components/customer-dialog-context"
export { CanManageCustomers, CustomersSection, CustomersSectionSkeleton } from "./components/customers-section"
export type { Customer } from "./types/customer"
