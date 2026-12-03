"use client"

import * as React from "react"
import { Pencil, UserPlus } from "lucide-react"

import { Button } from "@/shared/components/ui/button"

import type { Customer } from "../types/customer"
import { CustomerFormDialog } from "./customer-form-dialog"

/**
 * Modal de cadastro: `customer` é `null` para um novo cliente. Ao fechar,
 * `customer` é mantido para o conteúdo não trocar durante a animação de saída.
 * `session` muda a cada abertura: o formulário remonta por ela (começa limpo)
 * e um salvamento só fecha o modal se ainda for da mesma sessão.
 */
type CustomerDialogState = { open: boolean; customer: Customer | null; session: number }

type CustomerDialogContextValue = {
  openCreate: () => void
  openEdit: (customer: Customer) => void
}

const CustomerDialogContext = React.createContext<CustomerDialogContextValue | null>(null)

/**
 * Liga os botões "Novo cliente" (cabeçalho), lápis da lista e "Editar
 * cadastro" (perfil) ao mesmo modal (tela 13).
 */
function CustomerDialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<CustomerDialogState>({ open: false, customer: null, session: 0 })

  const value = React.useMemo<CustomerDialogContextValue>(
    () => ({
      openCreate: () => setState((current) => ({ open: true, customer: null, session: current.session + 1 })),
      openEdit: (customer) => setState((current) => ({ open: true, customer, session: current.session + 1 })),
    }),
    []
  )

  const close = React.useCallback(
    (session: number) =>
      setState((current) => (session === current.session ? { ...current, open: false } : current)),
    []
  )

  return (
    <CustomerDialogContext value={value}>
      {children}
      <CustomerFormDialog
        open={state.open}
        session={state.session}
        customer={state.customer}
        onClose={close}
      />
    </CustomerDialogContext>
  )
}

function useCustomerDialog() {
  const context = React.use(CustomerDialogContext)
  if (!context) throw new Error("useCustomerDialog deve ser usado dentro de <CustomerDialogProvider>")
  return context
}

/** Ação principal da tela 12 (só para quem pode cadastrar; veja `CanManageCustomers`). */
function NewCustomerButton() {
  const { openCreate } = useCustomerDialog()
  return (
    <Button onClick={openCreate}>
      <UserPlus aria-hidden />
      Novo cliente
    </Button>
  )
}

/** "Editar cadastro" do perfil (tela 14). */
function EditCustomerButton({ customer }: { customer: Customer }) {
  const { openEdit } = useCustomerDialog()
  return (
    <Button variant="outline" className="w-full" onClick={() => openEdit(customer)}>
      <Pencil aria-hidden />
      Editar cadastro
    </Button>
  )
}

export { CustomerDialogProvider, EditCustomerButton, NewCustomerButton, useCustomerDialog }
