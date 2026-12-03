import { Suspense } from "react"
import type { Metadata } from "next"

import { AuditSection, AuditSectionSkeleton } from "@/features/audit"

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
        <Suspense fallback={<AuditSectionSkeleton />}>
          <AuditSection searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  )
}
