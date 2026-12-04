import type { Metadata } from "next"

import { MyWorkScheduleSection, MyWorkScheduleSectionSkeleton } from "@/features/work-schedule"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Minha Jornada" }

/** Tela 29 · Minha Jornada de Trabalho — RF17 (apenas Profissional). */
export default function MyWorkSchedulePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="Minha Jornada de Trabalho"
        description="Informe suas faixas de atendimento nos dias autorizados"
        showSearch
      />
      <div className="flex flex-1 flex-col px-7.5 py-6.5">
        <SuspenseReveal fallback={<MyWorkScheduleSectionSkeleton />}>
          <MyWorkScheduleSection />
        </SuspenseReveal>
      </div>
    </div>
  )
}
