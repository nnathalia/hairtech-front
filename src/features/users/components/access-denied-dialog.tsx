"use client"

import Link from "next/link"
import { ArrowLeft, Lock } from "lucide-react"

// Import direto: componente cliente, e o index da auth carrega módulos server-only.
import type { UserRole } from "@/features/auth/types/auth"
import { getRoleLabel } from "@/features/auth/utils/role-label"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogIcon,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog"
import { Avatar } from "@/shared/components/ui/avatar"
import { buttonVariants } from "@/shared/components/ui/button"
import { cn } from "@/shared/utils/cn"

type AccessDeniedDialogProps = {
  /** Nome da tela recusada, como aparece no texto (ex.: "Relatório de Faturamento"). */
  page: string
  /** Artigo antes do nome da tela: "o Relatório…", "a Matriz…". Padrão: "o". */
  article?: "o" | "a"
  user: { name: string; role: UserRole }
}

/**
 * Telas 08 · 08b — Acesso não autorizado (RF07). Fica aberto e não fecha com
 * Esc nem clique fora: a única saída é voltar para a agenda.
 */
function AccessDeniedDialog({ page, article = "o", user }: AccessDeniedDialogProps) {
  const backLabel = user.role === "PROFESSIONAL" ? "Voltar para minha agenda" : "Voltar para a agenda"

  return (
    <AlertDialog open>
      <AlertDialogContent>
        <AlertDialogIcon tone="danger">
          <Lock />
        </AlertDialogIcon>

        <AlertDialogTitle>Acesso não autorizado</AlertDialogTitle>

        <AlertDialogDescription>
          Seu perfil <strong className="font-semibold text-ink">{getRoleLabel(user.role)}</strong> não tem
          permissão para acessar {article} <strong className="font-semibold text-ink">{page}</strong>.
          Fale com um administrador se precisar deste acesso.
        </AlertDialogDescription>

        <div className="mt-4.5 flex w-full items-center gap-3 rounded-lg border border-border bg-canvas px-3.75 py-3 text-left">
          <Avatar name={user.name} className="ring-0" />
          <span className="flex min-w-0 flex-col gap-px">
            <span className="truncate text-[13.5px] font-semibold text-ink">Conectado como {user.name}</span>
            <span className="text-xs text-subtle">Perfil: {getRoleLabel(user.role)}</span>
          </span>
        </div>

        <AlertDialogFooter className="grid-cols-1">
          <Link href="/agenda" className={cn(buttonVariants(), "bg-green-d hover:bg-green-d/90")}>
            <ArrowLeft aria-hidden />
            {backLabel}
          </Link>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { AccessDeniedDialog }
