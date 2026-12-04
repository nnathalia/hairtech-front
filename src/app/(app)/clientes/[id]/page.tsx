import { Suspense } from "react"
import type { Metadata } from "next"

import {
  CustomerDialogProvider,
  CustomerProfileSection,
  CustomerProfileSkeleton,
  NewAppointmentLink,
} from "@/features/customers"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../../_components/page-header"

export const metadata: Metadata = { title: "Cliente" }

/** Tela 14 · Perfil do cliente + histórico — RF11. */
export default function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <CustomerDialogProvider>
      {/* Altura da janela: no desktop quem rola é o histórico, não a página. */}
      <div className="flex h-dvh flex-col">
        <PageHeader
          title="Clientes"
          description="Detalhes do cliente"
          showSearch
          actions={
            <Suspense fallback={null}>
              <NewAppointmentLink params={params} />
            </Suspense>
          }
        />
        {/* Em telas estreitas (cartões empilhados) a área de conteúdo rola. */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-7.5 py-6.5">
          <SuspenseReveal fallback={<CustomerProfileSkeleton />}>
            <CustomerProfileSection params={params} />
          </SuspenseReveal>
        </div>
      </div>
    </CustomerDialogProvider>
  )
}
