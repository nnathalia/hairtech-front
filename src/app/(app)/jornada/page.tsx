import type { Metadata } from "next"

import { WorkScheduleSection, WorkScheduleSectionSkeleton } from "@/features/work-schedule"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Jornada de trabalho" }

/** Tela 09 · Jornada de trabalho · consulta — RF17 (Administrador e Recepcionista). */
export default function WorkSchedulePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="Jornada de trabalho"
        description="Consulta das faixas de atendimento informadas por cada profissional"
        showSearch
      />
      <div className="flex flex-1 flex-col px-7.5 py-6.5">
        <SuspenseReveal fallback={<WorkScheduleSectionSkeleton />}>
          <WorkScheduleSection />
        </SuspenseReveal>
      </div>
    </div>
  )
}
