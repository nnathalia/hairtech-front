import { Suspense } from "react"
import type { Metadata } from "next"

import {
  CategoriesSection,
  CategoriesSectionSkeleton,
  CategoryDialogProvider,
  NewCategoryButton,
} from "@/features/services"
import { AdminOnly } from "@/features/users"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Categorias de Serviço" }

/** Tela 17 · Categorias de serviço — RF14 (apenas Administrador). */
export default function CategoriesPage() {
  return (
    <CategoryDialogProvider>
      {/* Altura da janela: quem rola é a grade de cards, não a página. */}
      <div className="flex h-dvh flex-col">
        <PageHeader
          title="Categorias de Serviço"
          description="Agrupamento dos serviços do catálogo"
          showSearch
          actions={
            <Suspense fallback={null}>
              <AdminOnly>
                <NewCategoryButton />
              </AdminOnly>
            </Suspense>
          }
        />
        <div className="flex min-h-0 flex-1 flex-col px-7.5 py-6.5">
          <SuspenseReveal fallback={<CategoriesSectionSkeleton />}>
            <CategoriesSection />
          </SuspenseReveal>
        </div>
      </div>
    </CategoryDialogProvider>
  )
}
