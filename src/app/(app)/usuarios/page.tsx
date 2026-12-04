import { Suspense } from "react"
import type { Metadata } from "next"

import {
  AdminOnly,
  NewUserButton,
  UserDialogProvider,
  UsersSection,
  UsersSectionSkeleton,
} from "@/features/users"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Usuários" }

/** Tela 04 · Lista de usuários — RF05 / RF06 (apenas Administrador). */
export default function UsersPage() {
  return (
    <UserDialogProvider>
      {/* Altura da janela: quem rola é a tabela, não a página. */}
      <div className="flex h-dvh flex-col">
        <PageHeader
          title="Usuários"
          description="Equipe interna, credenciais de acesso e perfil de cada usuário"
          showSearch
          actions={
            <Suspense fallback={null}>
              <AdminOnly>
                <NewUserButton />
              </AdminOnly>
            </Suspense>
          }
        />
        <div className="flex min-h-0 flex-1 flex-col px-7.5 py-6.5">
          <SuspenseReveal fallback={<UsersSectionSkeleton />}>
            <UsersSection />
          </SuspenseReveal>
        </div>
      </div>
    </UserDialogProvider>
  )
}
