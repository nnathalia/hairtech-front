import type { Metadata } from "next"

import { AuditSection, AuditSectionSkeleton } from "@/features/audit"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Auditoria" }

/** Telas 31 · 31b · Auditoria e detalhe do evento — RF30 (apenas Administrador). */
export default function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    // Altura da janela: quem rola é a tabela, não a página.
    <div className="flex h-dvh flex-col">
      <PageHeader
        title="Auditoria"
        description="Registro das operações que alteram dados, com autor, módulo e data"
        showSearch
      />
      <div className="flex min-h-0 flex-1 flex-col px-7.5 py-6.5">
        <SuspenseReveal fallback={<AuditSectionSkeleton />}>
          <AuditSection searchParams={searchParams} />
        </SuspenseReveal>
      </div>
    </div>
  )
}
