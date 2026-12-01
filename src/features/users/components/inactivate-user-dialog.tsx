"use client"

import Link from "next/link"
import { Ban, LoaderCircle, User as UserIcon } from "lucide-react"

// Import direto: componente cliente, e o index da auth carrega módulos server-only.
import { getRoleLabel } from "@/features/auth/utils/role-label"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogIcon,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/shared/components/ui/button"
import { cn } from "@/shared/utils/cn"

import type { FutureAppointmentsSummary, User } from "../types/user"
import { formatFutureAppointments } from "../utils/format-next-appointment"

type InactivateUserDialogProps = {
  open: boolean
  /** Usuário em foco; mantido após fechar para a animação de saída. */
  user: User | null
  /** Preenchido quando a API recusou por atendimentos futuros (tela 04c). */
  blockedBy: FutureAppointmentsSummary | null
  pending: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Ação primária do diálogo: verde profundo, como no protótipo. */
const primaryActionClassName = "bg-green-d hover:bg-green-d/90"

/** Telas 04b (confirmação) e 04c (bloqueado por atendimentos futuros) — RF06. */
function InactivateUserDialog({
  open,
  user,
  blockedBy,
  pending,
  onConfirm,
  onClose,
}: InactivateUserDialogProps) {
  const blocked = blockedBy !== null

  return (
    <AlertDialog
      open={open}
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <AlertDialogContent>
        {user && (
          <>
            <AlertDialogIcon tone={blocked ? "warning" : "success"}>
              <Ban />
            </AlertDialogIcon>

            <AlertDialogTitle>
              {blocked ? "Não é possível inativar" : "Inativar este usuário?"}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {blocked
                ? `${user.name} possui atendimentos futuros nos estados Agendado, Confirmado ou Em andamento. Cancele ou reagende esses atendimentos antes de inativar o profissional.`
                : "O usuário deixa de acessar o sistema, mas o cadastro e todo o histórico de atendimentos são preservados. A inativação pode ser revertida a qualquer momento."}
            </AlertDialogDescription>

            <div className="mt-4.5 flex w-full items-center gap-3 rounded-lg border border-border bg-canvas px-3.75 py-3.25 text-left">
              <span
                aria-hidden
                className="flex size-8.5 shrink-0 items-center justify-center rounded-[9px] bg-gold-l text-st-done"
              >
                <UserIcon className="size-4" />
              </span>
              <span className="flex min-w-0 flex-col gap-px">
                <span className="truncate text-[13.5px] font-semibold text-ink">{user.name}</span>
                <span className="text-[12.5px] text-subtle">
                  {blockedBy ? formatFutureAppointments(blockedBy) : getRoleLabel(user.role)}
                </span>
              </span>
            </div>

            <AlertDialogFooter>
              <AlertDialogClose disabled={pending} render={<Button variant="outline" />}>
                Cancelar
              </AlertDialogClose>
              {blocked ? (
                // A agenda (seção 07) ainda será construída; o filtro já vai no link.
                <Link
                  href={
                    user.professional
                      ? `/agenda?${new URLSearchParams({ profissional: user.professional.id })}`
                      : "/agenda"
                  }
                  className={cn(buttonVariants(), primaryActionClassName)}
                >
                  Ver atendimentos
                </Link>
              ) : (
                <Button
                  onClick={onConfirm}
                  disabled={pending}
                  className={primaryActionClassName}
                >
                  {pending && <LoaderCircle aria-hidden className="animate-spin" />}
                  Sim, inativar
                </Button>
              )}
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { InactivateUserDialog }
