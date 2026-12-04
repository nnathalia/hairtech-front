import type { Metadata } from "next"

import { DefaultShiftSection, DefaultShiftSectionSkeleton } from "@/features/default-shift"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../../_components/page-header"
import { SettingsNav } from "../_components/settings-nav"

export const metadata: Metadata = { title: "Turno padrão · Configurações" }

/** Tela 28b · Configurações · aba Turno padrão — RF18 (apenas Administrador). */
export default function DefaultShiftPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="Configurações"
        description="Turno padrão aplicado aos dias autorizados sem jornada própria"
        showSearch
      />
      <SettingsNav />
      <div className="flex flex-1 flex-col px-7.5 py-6.5">
        <SuspenseReveal fallback={<DefaultShiftSectionSkeleton />}>
          <DefaultShiftSection />
        </SuspenseReveal>
      </div>
    </div>
  )
}
