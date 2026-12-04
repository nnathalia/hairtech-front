import { Suspense } from "react"
import type { Metadata } from "next"

import {
  NewSpecialtyButton,
  SpecialtiesSection,
  SpecialtiesSectionSkeleton,
  SpecialtyDialogProvider,
} from "@/features/specialties"
import { AdminOnly } from "@/features/users"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Especialidades" }

/** Tela 10 · Lista de especialidades — RF12 (apenas Administrador). */
export default function SpecialtiesPage() {
  return (
    <SpecialtyDialogProvider>
      {/* Altura da janela: quem rola é a tabela, não a página. */}
      <div className="flex h-dvh flex-col">
        <PageHeader
          title="Especialidades"
          description="Competências exigidas pelos serviços e atribuídas aos profissionais"
          showSearch
          actions={
            <Suspense fallback={null}>
              <AdminOnly>
                <NewSpecialtyButton />
              </AdminOnly>
            </Suspense>
          }
        />
        <div className="flex min-h-0 flex-1 flex-col px-7.5 py-6.5">
          <SuspenseReveal fallback={<SpecialtiesSectionSkeleton />}>
            <SpecialtiesSection />
          </SuspenseReveal>
        </div>
      </div>
    </SpecialtyDialogProvider>
  )
}
