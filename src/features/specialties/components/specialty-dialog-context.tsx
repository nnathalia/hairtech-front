"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { Button } from "@/shared/components/ui/button"

import type { Specialty } from "../types/specialty"
import { SpecialtyFormDialog } from "./specialty-form-dialog"

/**
 * Modal de cadastro: `specialty` é `null` para uma nova. Ao fechar,
 * `specialty` é mantida para o conteúdo não trocar durante a animação de saída.
 * `session` muda a cada abertura: o formulário remonta por ela (começa limpo)
 * e um salvamento só fecha o modal se ainda for da mesma sessão.
 */
type SpecialtyDialogState = { open: boolean; specialty: Specialty | null; session: number }

type SpecialtyDialogContextValue = {
  openCreate: () => void
  openEdit: (specialty: Specialty) => void
}

const SpecialtyDialogContext = React.createContext<SpecialtyDialogContextValue | null>(null)

/** Liga "Nova especialidade" (cabeçalho) e o lápis da lista ao mesmo modal (tela 11). */
function SpecialtyDialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<SpecialtyDialogState>({ open: false, specialty: null, session: 0 })

  const value = React.useMemo<SpecialtyDialogContextValue>(
    () => ({
      openCreate: () => setState((current) => ({ open: true, specialty: null, session: current.session + 1 })),
      openEdit: (specialty) => setState((current) => ({ open: true, specialty, session: current.session + 1 })),
    }),
    []
  )

  const close = React.useCallback(
    (session: number) =>
      setState((current) => (session === current.session ? { ...current, open: false } : current)),
    []
  )

  return (
    <SpecialtyDialogContext value={value}>
      {children}
      <SpecialtyFormDialog
        open={state.open}
        session={state.session}
        specialty={state.specialty}
        onClose={close}
      />
    </SpecialtyDialogContext>
  )
}

function useSpecialtyDialog() {
  const context = React.use(SpecialtyDialogContext)
  if (!context) throw new Error("useSpecialtyDialog deve ser usado dentro de <SpecialtyDialogProvider>")
  return context
}

/** Ação principal da tela 10 (só para o Administrador; veja `AdminOnly`). */
function NewSpecialtyButton() {
  const { openCreate } = useSpecialtyDialog()
  return (
    <Button onClick={openCreate}>
      <Plus aria-hidden />
      Nova especialidade
    </Button>
  )
}

export { NewSpecialtyButton, SpecialtyDialogProvider, useSpecialtyDialog }
