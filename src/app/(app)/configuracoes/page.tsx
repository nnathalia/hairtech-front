import type { Metadata } from "next"

import { MyProfileSection, MyProfileSectionSkeleton } from "@/features/auth"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"
import { SettingsNav } from "./_components/settings-nav"

export const metadata: Metadata = { title: "Configurações" }

/** Tela 28 · Configurações · aba Meu Perfil — RF31 + RF32 (qualquer usuário logado). */
export default function SettingsPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="Configurações"
        description="Meu Perfil: dados cadastrais e alteração da própria senha"
        showSearch
      />
      <SettingsNav />
      <div className="flex flex-1 flex-col px-7.5 py-6.5">
        <SuspenseReveal fallback={<MyProfileSectionSkeleton />}>
          <MyProfileSection />
        </SuspenseReveal>
      </div>
    </div>
  )
}
