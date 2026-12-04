import { Suspense } from "react"
import type { Metadata } from "next"

import {
  CanManageCustomers,
  CustomerDialogProvider,
  CustomersSection,
  CustomersSectionSkeleton,
  NewCustomerButton,
} from "@/features/customers"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Clientes" }

/** Tela 12 · Lista de clientes — RF09. */
export default function CustomersPage() {
  return (
    <CustomerDialogProvider>
      {/* Altura da janela: quem rola é a tabela, não a página. */}
      <div className="flex h-dvh flex-col">
        <PageHeader
          title="Clientes"
          description="Cadastro de clientes e histórico dos atendimentos concluídos"
          showSearch
          actions={
            <Suspense fallback={null}>
              <CanManageCustomers>
                <NewCustomerButton />
              </CanManageCustomers>
            </Suspense>
          }
        />
        <div className="flex min-h-0 flex-1 flex-col px-7.5 py-6.5">
          <SuspenseReveal fallback={<CustomersSectionSkeleton />}>
            <CustomersSection />
          </SuspenseReveal>
        </div>
      </div>
    </CustomerDialogProvider>
  )
}
