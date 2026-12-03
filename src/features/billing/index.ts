// API pública da feature de faturamento (RF25 · RF26).
// Outras partes da aplicação devem importar apenas daqui.
export { BillingSection, BillingSectionSkeleton } from "./components/billing-section"
export { getBillingReport } from "./services/billing-api"
export { parseBillingPeriod, todayInTimeZone } from "./utils/billing-period"
export type { Billing, BillingPeriod } from "./types/billing"
