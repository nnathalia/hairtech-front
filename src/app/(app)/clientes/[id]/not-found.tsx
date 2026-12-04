import Link from "next/link"
import { ArrowLeft, UserX } from "lucide-react"

import { StatusScreen } from "@/shared/components/status-screen"
import { buttonVariants } from "@/shared/components/ui/button"

/** Cliente inexistente, ID inválido ou (para o Profissional) cliente que ele não atendeu. */
export default function CustomerNotFound() {
  return (
    <StatusScreen
      className="h-dvh"
      icon={<UserX />}
      title="Cliente não encontrado"
      description="O cadastro pode ter sido excluído, ou o link está incorreto."
      actions={
        <Link href="/clientes" className={buttonVariants({ variant: "outline" })}>
          <ArrowLeft aria-hidden />
          Voltar para clientes
        </Link>
      }
    />
  )
}
