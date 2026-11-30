"use client"

import { CircleCheck } from "lucide-react"
import { useSearchParams } from "next/navigation"

const NOTICES: Record<string, string> = {
  "senha-definida": "Senha criada com sucesso. Entre com seu e-mail e a nova senha.",
  "senha-redefinida":
    "Senha redefinida com sucesso. As sessões abertas em outros dispositivos foram encerradas.",
  saiu: "Você saiu da sua conta.",
  "sessao-expirada": "Sua sessão expirou ou foi encerrada. Entre novamente para continuar.",
  "conta-inativa": "Sua conta foi desativada. Fale com o administrador do salão.",}

/** Confirmação exibida no login após definir ou redefinir a senha (`?status=`). */
function LoginStatusNotice() {
  const status = useSearchParams().get("status")
  const message = status ? NOTICES[status] : undefined
  if (!message) return null

  return (
    <div
      role="status"
      className="mt-5 flex items-start gap-2.5 rounded-lg border border-st-confirm-bg bg-success-bg px-3.75 py-3.25 text-[12.5px] leading-[1.45] text-success-ink"
    >
      <CircleCheck aria-hidden size={18} className="shrink-0 text-green" />
      <p className="flex-1">{message}</p>
    </div>
  )
}

export { LoginStatusNotice }
