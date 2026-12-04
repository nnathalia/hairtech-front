"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { Button } from "@/shared/components/ui/button"

import type { Category } from "../types/service"
import { CategoryFormDialog } from "./category-form-dialog"

/**
 * Modal de cadastro: `category` é `null` para uma nova. Ao fechar, `category`
 * é mantida para o conteúdo não trocar durante a animação de saída. `session`
 * muda a cada abertura: o formulário remonta por ela (começa limpo) e um
 * salvamento só fecha o modal se ainda for da mesma sessão.
 */
type CategoryDialogState = { open: boolean; category: Category | null; session: number }

type CategoryDialogContextValue = {
  openCreate: () => void
  openEdit: (category: Category) => void
}

const CategoryDialogContext = React.createContext<CategoryDialogContextValue | null>(null)

/** Liga "Nova categoria" (cabeçalho) e o lápis dos cards ao mesmo modal (tela 18). */
function CategoryDialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<CategoryDialogState>({ open: false, category: null, session: 0 })

  const value = React.useMemo<CategoryDialogContextValue>(
    () => ({
      openCreate: () => setState((current) => ({ open: true, category: null, session: current.session + 1 })),
      openEdit: (category) => setState((current) => ({ open: true, category, session: current.session + 1 })),
    }),
    []
  )

  const close = React.useCallback(
    (session: number) =>
      setState((current) => (session === current.session ? { ...current, open: false } : current)),
    []
  )

  return (
    <CategoryDialogContext value={value}>
      {children}
      <CategoryFormDialog open={state.open} session={state.session} category={state.category} onClose={close} />
    </CategoryDialogContext>
  )
}

function useCategoryDialog() {
  const context = React.use(CategoryDialogContext)
  if (!context) throw new Error("useCategoryDialog deve ser usado dentro de <CategoryDialogProvider>")
  return context
}

/** Ação principal da tela 17 (só para o Administrador; veja `AdminOnly`). */
function NewCategoryButton() {
  const { openCreate } = useCategoryDialog()
  return (
    <Button onClick={openCreate}>
      <Plus aria-hidden />
      Nova categoria
    </Button>
  )
}

export { CategoryDialogProvider, NewCategoryButton, useCategoryDialog }
