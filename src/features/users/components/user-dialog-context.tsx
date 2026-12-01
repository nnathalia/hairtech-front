"use client"

import * as React from "react"
import { UserPlus } from "lucide-react"

import { Button } from "@/shared/components/ui/button"

import type { User } from "../types/user"

/**
 * Modal de cadastro: `user` é `null` para um novo usuário. Ao fechar, `user`
 * é mantido para o conteúdo não trocar durante a animação de saída.
 * `session` muda a cada abertura: o formulário remonta por ela (começa limpo)
 * e um salvamento só fecha o modal se ainda for da mesma sessão.
 */
type UserDialogState = { open: boolean; user: User | null; session: number }

type UserDialogContextValue = {
  state: UserDialogState
  openCreate: () => void
  openEdit: (user: User) => void
  /** Fecha; com `session`, só se o modal ainda for daquela abertura. */
  close: (session?: number) => void
}

const UserDialogContext = React.createContext<UserDialogContextValue | null>(null)

/**
 * Liga o botão "Novo usuário" (no cabeçalho, renderizado de imediato) ao modal,
 * que fica junto da lista porque depende dos dados carregados da API.
 */
function UserDialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<UserDialogState>({ open: false, user: null, session: 0 })

  const value = React.useMemo<UserDialogContextValue>(
    () => ({
      state,
      openCreate: () => setState((current) => ({ open: true, user: null, session: current.session + 1 })),
      openEdit: (user) => setState((current) => ({ open: true, user, session: current.session + 1 })),
      close: (session) =>
        setState((current) =>
          session === undefined || session === current.session ? { ...current, open: false } : current
        ),
    }),
    [state]
  )

  return <UserDialogContext value={value}>{children}</UserDialogContext>
}

function useUserDialog() {
  const context = React.use(UserDialogContext)
  if (!context) throw new Error("useUserDialog deve ser usado dentro de <UserDialogProvider>")
  return context
}

/** Ação principal da tela 04 (só aparece para o Administrador; veja `AdminOnly`). */
function NewUserButton() {
  const { openCreate } = useUserDialog()
  return (
    <Button onClick={openCreate}>
      <UserPlus aria-hidden />
      Novo usuário
    </Button>
  )
}

export { NewUserButton, UserDialogProvider, useUserDialog }
