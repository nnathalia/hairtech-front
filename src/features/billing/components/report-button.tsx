"use client"

import * as React from "react"
import { LoaderCircle } from "lucide-react"

import { Button } from "@/shared/components/ui/button"
import { useToast } from "@/shared/components/ui/toast"

import type { BillingPeriod } from "../types/billing"
import { reportHref } from "../utils/billing-period"
import { periodLabel } from "../utils/format"
import { reportFileName } from "../utils/report-file"

const ERROR_TITLE = "Não foi possível gerar o relatório"

/**
 * Tela 25b · Gera o relatório de faturamento em PDF (RF26) e baixa o arquivo.
 * O PDF vem do Route Handler `/faturamento/relatorio`, que leva o token da
 * sessão até a API; cada emissão fica registrada na auditoria.
 */
function ReportButton({ period }: { period: BillingPeriod }) {
  const toast = useToast()
  const [pending, setPending] = React.useState(false)

  async function generate() {
    setPending(true)
    try {
      const response = await fetch(reportHref(period), { cache: "no-store" })
      // Sessão ausente ou revogada: o servidor mandou para o login.
      if (response.redirected) {
        window.location.assign(response.url)
        return
      }
      if (!response.ok) {
        const data: { message?: string } | null = await response.json().catch(() => null)
        toast.error({ title: ERROR_TITLE, description: data?.message ?? "Tente novamente em instantes." })
        return
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = reportFileName(response.headers.get("Content-Disposition"), period)
      link.click()
      // Dá tempo ao navegador de iniciar o download antes de liberar o arquivo.
      setTimeout(() => URL.revokeObjectURL(url), 1000)

      toast.success({ title: "Relatório gerado", description: `O PDF de ${periodLabel(period)} foi baixado.` })
    } catch {
      toast.error({ title: ERROR_TITLE, description: "Não foi possível conectar ao servidor. Tente novamente." })
    } finally {
      setPending(false)
    }
  }

  return (
    <Button onClick={generate} disabled={pending} aria-busy={pending}>
      {pending && <LoaderCircle aria-hidden className="animate-spin" />}
      {pending ? "Gerando…" : "Gerar relatório"}
    </Button>
  )
}

export { ReportButton }
