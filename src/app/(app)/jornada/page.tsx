import { Suspense } from "react"
import type { Metadata } from "next"

import { WorkScheduleSection, WorkScheduleSectionSkeleton } from "@/features/work-schedule"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Jornada de trabalho" }

/** Tela 09 · Jornada de trabalho · consulta — RF17 (apenas Administrador). */
export default function WorkSchedulePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="Jornada de trabalho"
        description="Consulta das faixas de atendimento informadas por cada profissional"
        showSearch
      />
      <div className="flex flex-1 flex-col px-7.5 py-6.5">
        <Suspense fallback={<WorkScheduleSectionSkeleton />}>
          <WorkScheduleSection />
        </Suspense>
      </div>
    </div>
  )
}
