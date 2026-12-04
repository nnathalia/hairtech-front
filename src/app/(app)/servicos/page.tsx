import { Suspense } from "react"
import type { Metadata } from "next"

import { NewServiceButton, ServiceDialogProvider, ServicesSection, ServicesSectionSkeleton } from "@/features/services"
import { AdminOnly } from "@/features/users"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Serviços" }

/** Tela 15 · Catálogo de serviços — RF15 (apenas Administrador). */
export default function ServicesPage() {
  return (
    <ServiceDialogProvider>
      {/* Altura da janela: quem rola é a tabela, não a página. */}
      <div className="flex h-dvh flex-col">
        <PageHeader
          title="Serviços"
          description="Catálogo com categoria, especialidade exigida, duração e preço"
          showSearch
          actions={
            <Suspense fallback={null}>
              <AdminOnly>
                <NewServiceButton />
              </AdminOnly>
            </Suspense>
          }
        />
        <div className="flex min-h-0 flex-1 flex-col px-7.5 py-6.5">
          <SuspenseReveal fallback={<ServicesSectionSkeleton />}>
            <ServicesSection />
          </SuspenseReveal>
        </div>
      </div>
    </ServiceDialogProvider>
  )
}
