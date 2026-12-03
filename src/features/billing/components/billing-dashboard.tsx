"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { cn } from "@/shared/utils/cn"

import type { Billing, BillingPeriod } from "../types/billing"
import { billingHref } from "../utils/billing-period"
import { BillingBreakdown } from "./billing-breakdown"
import { BillingPeriodBar } from "./billing-period-bar"
import { BillingStats } from "./billing-stats"
import { WeeklyChart } from "./weekly-chart"

type BillingDashboardProps = {
  billing: Billing
  /** Hoje (AAAA-MM-DD), para os atalhos de período. */
  today: string
}

/** Tela 25 · Faturamento e relatório — RF25 / RF26. */
function BillingDashboard({ billing, today }: BillingDashboardProps) {
  const router = useRouter()
  const [navigating, startTransition] = React.useTransition()

  function changePeriod(period: BillingPeriod) {
    startTransition(() => router.push(billingHref(period, today), { scroll: false }))
  }

  return (
    <div className="flex flex-col gap-5">
      <BillingPeriodBar period={billing.period} today={today} onPeriodChange={changePeriod} />

      <div
        aria-busy={navigating}
        className={cn("flex flex-col gap-5 transition-opacity", navigating && "opacity-60")}
      >
        <BillingStats billing={billing} />
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_--spacing(109)]">
          <WeeklyChart period={billing.period} weeks={billing.weeks} />
          <BillingBreakdown billing={billing} />
        </div>
      </div>
    </div>
  )
}

export { BillingDashboard }
