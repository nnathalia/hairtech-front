import Link from "next/link"
import { ArrowLeft, UserX } from "lucide-react"

import { buttonVariants } from "@/shared/components/ui/button"

/** Cliente inexistente, ID inválido ou (para o Profissional) cliente que ele não atendeu. */
export default function CustomerNotFound() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 px-7.5 text-center">
      <span aria-hidden className="flex size-14 items-center justify-center rounded-full bg-st-neutral-bg text-subtle">
        <UserX className="size-6.5" />
      </span>
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-[19px] font-semibold tracking-[-0.02em] text-ink">Cliente não encontrado</h1>
        <p className="max-w-90 ht-sub">
          O cadastro pode ter sido excluído, ou o link está incorreto.
        </p>
      </div>
      <Link href="/clientes" className={buttonVariants({ variant: "outline" })}>
        <ArrowLeft aria-hidden />
        Voltar para clientes
      </Link>
    </div>
  )
}
