import { Suspense } from "react"
import type { Metadata } from "next"

import { BillingSection, BillingSectionSkeleton } from "@/features/billing"

import { PageHeader } from "../_components/page-header"

export const metadata: Metadata = { title: "Faturamento" }

/** Telas 25 · 25b · Faturamento e relatório — RF25 / RF26 (apenas Administrador). */
export default function BillingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  return (
    <div className="flex flex-col">
      <PageHeader
        title="Faturamento"
        description="Apuração do período sobre os atendimentos concluídos"
        showSearch
      />
      <div className="px-7.5 py-6.5">
        <Suspense fallback={<BillingSectionSkeleton />}>
          <BillingSection searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  )
}
