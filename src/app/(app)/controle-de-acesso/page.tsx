import { Suspense } from "react"
import type { Metadata } from "next"

import { AccessControlSection, AccessControlSectionSkeleton } from "@/features/users"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Controle de acesso" }

/** Tela 07 · Matriz de permissões — RF07 (apenas Administrador). */
export default function AccessControlPage() {
  return (
    // Altura da janela: quem rola é a matriz, não a página.
    <div className="flex h-dvh flex-col">
      <PageHeader
        title="Controle de acesso"
        description="Permissões por perfil, verificadas no servidor a cada requisição"
      />
      {/* Em telas estreitas (matriz e cards empilhados) a área de conteúdo rola. */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-7.5 py-6.5">
        <Suspense fallback={<AccessControlSectionSkeleton />}>
          <AccessControlSection />
        </Suspense>
      </div>
    </div>
  )
}
