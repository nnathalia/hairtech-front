import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import type { NextRequest } from "next/server"

import { ApiError, toUserMessage } from "@/features/auth"
import { getBillingReport, parseBillingPeriod, todayInTimeZone } from "@/features/billing"

/**
 * Tela 25b · Relatório de faturamento (RF26). Repassa o PDF de
 * `GET /billing/report`: o token fica num cookie httpOnly, então o navegador
 * não chama a API direto. Sem sessão (ou com ela revogada), `apiFetchFile`
 * redireciona para o login.
 */
export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams)
  // A data de hoje muda a cada requisição: fica fora de qualquer prerender.
  await io()
  const period = parseBillingPeriod(params, todayInTimeZone())

  try {
    const file = await getBillingReport(period)
    return new Response(file.body, {
      headers: {
        "Content-Type": file.contentType,
        "Content-Disposition":
          file.contentDisposition ?? `attachment; filename="faturamento-${period.dateFrom}-a-${period.dateTo}.pdf"`,
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    unstable_rethrow(error)
    const status = error instanceof ApiError ? error.status : 502
    const message = toUserMessage(error, {
      403: "Apenas administradores podem gerar o relatório de faturamento.",
    })
    return Response.json({ message }, { status, headers: { "Cache-Control": "no-store" } })
  }
}
