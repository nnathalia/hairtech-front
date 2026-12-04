"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { Button } from "@/shared/components/ui/button"

import type { Service } from "../types/service"

/**
 * Modal de cadastro: `service` é `null` para um novo. Ao fechar, `service` é
 * mantido para o conteúdo não trocar durante a animação de saída. `session`
 * muda a cada abertura: o formulário remonta por ela (começa limpo) e um
 * salvamento só fecha o modal se ainda for da mesma sessão.
 */
type ServiceDialogState = { open: boolean; service: Service | null; session: number }

type ServiceDialogContextValue = {
  state: ServiceDialogState
  openCreate: () => void
  openEdit: (service: Service) => void
  /** Fecha só se o modal ainda for daquela abertura. */
  close: (session: number) => void
}

const ServiceDialogContext = React.createContext<ServiceDialogContextValue | null>(null)

/**
 * Liga o botão "Novo serviço" (no cabeçalho, renderizado de imediato) ao modal,
 * que fica junto da lista porque precisa das categorias e especialidades
 * carregadas da API.
 */
function ServiceDialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<ServiceDialogState>({ open: false, service: null, session: 0 })

  const value = React.useMemo<ServiceDialogContextValue>(
    () => ({
      state,
      openCreate: () => setState((current) => ({ open: true, service: null, session: current.session + 1 })),
      openEdit: (service) => setState((current) => ({ open: true, service, session: current.session + 1 })),
      close: (session) =>
        setState((current) => (session === current.session ? { ...current, open: false } : current)),
    }),
    [state]
  )

  return <ServiceDialogContext value={value}>{children}</ServiceDialogContext>
}

function useServiceDialog() {
  const context = React.use(ServiceDialogContext)
  if (!context) throw new Error("useServiceDialog deve ser usado dentro de <ServiceDialogProvider>")
  return context
}

/** Ação principal da tela 15 (só para o Administrador; veja `AdminOnly`). */
function NewServiceButton() {
  const { openCreate } = useServiceDialog()
  return (
    <Button onClick={openCreate}>
      <Plus aria-hidden />
      Novo serviço
    </Button>
  )
}

export { NewServiceButton, ServiceDialogProvider, useServiceDialog }
