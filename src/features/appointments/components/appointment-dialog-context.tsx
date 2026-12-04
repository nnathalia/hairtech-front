"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { Button } from "@/shared/components/ui/button"

import type { Appointment } from "../types/appointment"

/** Valores sugeridos ao abrir o novo agendamento (ex.: o cliente vindo do perfil). */
export type AppointmentPreset = { customerId?: string; professionalId?: string; date?: string }

/**
 * Modal do agendamento: `appointment` é `null` para um novo (tela 19) e o
 * agendamento em edição na tela 20c. Ao fechar, os dados ficam para o conteúdo
 * não trocar durante a animação de saída. `session` muda a cada abertura: o
 * formulário remonta por ela (começa limpo).
 */
type AppointmentDialogState = {
  open: boolean
  appointment: Appointment | null
  preset: AppointmentPreset
  session: number
}

type AppointmentDialogContextValue = {
  state: AppointmentDialogState
  openCreate: (preset?: AppointmentPreset) => void
  openEdit: (appointment: Appointment) => void
  /** Fecha só se o modal ainda for daquela abertura. */
  close: (session: number) => void
}

const AppointmentDialogContext = React.createContext<AppointmentDialogContextValue | null>(null)

/**
 * Liga o botão "Novo agendamento" (no cabeçalho, renderizado de imediato) ao
 * modal, que fica junto da agenda porque precisa de clientes, serviços e
 * profissionais carregados da API.
 */
function AppointmentDialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<AppointmentDialogState>({
    open: false,
    appointment: null,
    preset: {},
    session: 0,
  })

  // Funções estáveis: quem as usa em efeitos (ex.: abrir pelo link do cliente) não roda de novo a cada abertura.
  const actions = React.useMemo(
    () => ({
      openCreate: (preset: AppointmentPreset = {}) =>
        setState((current) => ({ open: true, appointment: null, preset, session: current.session + 1 })),
      openEdit: (appointment: Appointment) =>
        setState((current) => ({ open: true, appointment, preset: {}, session: current.session + 1 })),
      close: (session: number) =>
        setState((current) => (session === current.session ? { ...current, open: false } : current)),
    }),
    []
  )
  const value = React.useMemo<AppointmentDialogContextValue>(() => ({ state, ...actions }), [state, actions])

  return <AppointmentDialogContext value={value}>{children}</AppointmentDialogContext>
}

function useAppointmentDialog() {
  const context = React.use(AppointmentDialogContext)
  if (!context) throw new Error("useAppointmentDialog deve ser usado dentro de <AppointmentDialogProvider>")
  return context
}

/** Ação principal da agenda (só Administrador e Recepcionista; veja `CanScheduleAppointments`). */
function NewAppointmentButton() {
  const { openCreate } = useAppointmentDialog()
  return (
    <Button onClick={() => openCreate()}>
      <Plus aria-hidden />
      Novo agendamento
    </Button>
  )
}

export { AppointmentDialogProvider, NewAppointmentButton, useAppointmentDialog }
