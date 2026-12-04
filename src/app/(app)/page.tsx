import { Suspense } from "react"
import type { Metadata } from "next"

import {
  AgendaSection,
  AgendaSectionSkeleton,
  AppointmentDialogProvider,
  CanScheduleAppointments,
  NewAppointmentButton,
} from "@/features/appointments"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "./_components/page-header"

export const metadata: Metadata = { title: "Agenda" }

/**
 * Tela principal: telas 22 · 23 · 24 · Agenda (RF24), com o novo agendamento
 * (19), o detalhe (20 · 20a · 20b), a edição (20c) e o cancelamento (21).
 */
export default function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    <AppointmentDialogProvider>
      {/* Altura da janela: quem rola é a grade da agenda, não a página. */}
      <div className="flex h-dvh flex-col">
        <PageHeader
          title="Agenda"
          description="Visão diária e semanal dos atendimentos, organizada por profissional"
          showSearch
          actions={
            <Suspense fallback={null}>
              <CanScheduleAppointments>
                <NewAppointmentButton />
              </CanScheduleAppointments>
            </Suspense>
          }
        />
        <div className="flex min-h-0 flex-1 flex-col px-7.5 py-5.5">
          <SuspenseReveal fallback={<AgendaSectionSkeleton />}>
            <AgendaSection searchParams={searchParams} />
          </SuspenseReveal>
        </div>
      </div>
    </AppointmentDialogProvider>
  )
}
