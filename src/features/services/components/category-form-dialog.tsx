"use client"

import * as React from "react"
import { Check, LoaderCircle } from "lucide-react"

import { Button } from "@/shared/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import { Textarea } from "@/shared/components/ui/textarea"
import { useToast } from "@/shared/components/ui/toast"
import { normalizeCatalogName } from "@/shared/utils/catalog-name"

import { saveCategoryAction } from "../actions/category-actions"
import type { Category, CategoryFormErrors, CategoryFormField } from "../types/service"
import {
  CATEGORY_DESCRIPTION_MAX_LENGTH,
  CATEGORY_NAME_MAX_LENGTH,
  initialCategoryValues,
  validateCategoryForm,
} from "../utils/category-form"
import { hasErrors } from "../utils/service-form"
import { CategoryIcon } from "./catalog-icons"

/** Ordem dos campos na tela, para focar o primeiro com erro. */
const FIELD_ORDER: CategoryFormField[] = ["name", "description"]

type CategoryFormDialogProps = {
  open: boolean
  /** Muda a cada abertura (veja `CategoryDialogProvider`): o formulário remonta e começa limpo. */
  session: number
  /** Categoria em edição; `null` para um novo cadastro. */
  category: Category | null
  /** Pedido de fechamento; `session` identifica a abertura que pediu. */
  onClose: (session: number) => void
}

/** Tela 18 · Cadastro (e edição) de categoria — RF14. */
function CategoryFormDialog({ open, session, category, onClose }: CategoryFormDialogProps) {
  const [pending, setPending] = React.useState(false)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Enquanto salva, Esc e clique fora não fecham: a resposta ainda vai chegar.
        if (!next && !pending) onClose(session)
      }}
    >
      <DialogContent className="w-100">
        <CategoryForm
          key={session}
          category={category}
          onPendingChange={setPending}
          onDone={() => onClose(session)}
        />
      </DialogContent>
    </Dialog>
  )
}

type CategoryFormProps = {
  category: Category | null
  onPendingChange: (pending: boolean) => void
  onDone: () => void
}

function CategoryForm({ category, onPendingChange, onDone }: CategoryFormProps) {
  const toast = useToast()
  const editing = category !== null
  const [original] = React.useState(() => initialCategoryValues(category))
  const [values, setValues] = React.useState(original)
  const [errors, setErrors] = React.useState<CategoryFormErrors>({})
  const [message, setMessage] = React.useState<string>()
  const [pending, startTransition] = React.useTransition()
  const fieldId = React.useId()

  React.useEffect(() => onPendingChange(pending), [pending, onPendingChange])

  const ids = {
    name: `${fieldId}-name`,
    nameHelp: `${fieldId}-name-help`,
    description: `${fieldId}-description`,
    descriptionError: `${fieldId}-description-error`,
    message: `${fieldId}-message`,
  }

  /** Mostra os erros e põe o foco no primeiro deles. */
  function showErrors(nextErrors: CategoryFormErrors) {
    setErrors(nextErrors)
    const first = FIELD_ORDER.find((field) => nextErrors[field])
    if (first) requestAnimationFrame(() => document.getElementById(ids[first])?.focus())
  }

  function update(field: CategoryFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit() {
    const nextErrors = validateCategoryForm(values)
    if (hasErrors(nextErrors)) return showErrors(nextErrors)

    setMessage(undefined)
    startTransition(async () => {
      const result = await saveCategoryAction({
        values,
        edit: category ? { categoryId: category.id, original } : undefined,
      })

      if (result.status === "error") {
        setMessage(result.message)
        showErrors(result.fieldErrors ?? {})
        return
      }

      onDone()
      const name = normalizeCatalogName(values.name)
      toast.success(
        editing
          ? { title: "Categoria atualizada", description: `Os dados de ${name} foram salvos.` }
          : { title: "Categoria cadastrada", description: `${name} já pode agrupar serviços.` }
      )
    })
  }

  return (
    <form
      noValidate
      aria-describedby={message ? ids.message : undefined}
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <DialogHeader
        closeDisabled={pending}
        className="border-b border-border"
        leading={<CategoryIcon className="size-9.5 rounded-[10px] [&_svg]:size-4.5" />}
      >
        <DialogTitle>{editing ? "Editar categoria" : "Nova categoria"}</DialogTitle>
        <DialogDescription>Agrupa serviços semelhantes no catálogo.</DialogDescription>
      </DialogHeader>

      <DialogBody>
        <Field className="gap-1.75">
          <FieldLabel htmlFor={ids.name} required>
            Nome da categoria
          </FieldLabel>
          <Input
            id={ids.name}
            autoComplete="off"
            autoFocus
            required
            aria-required
            maxLength={CATEGORY_NAME_MAX_LENGTH}
            placeholder="Ex.: Barbearia"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={ids.nameHelp}
          />
          {errors.name ? (
            <FieldError id={ids.nameHelp}>{errors.name}</FieldError>
          ) : (
            <FieldDescription id={ids.nameHelp}>Não pode repetir um nome já cadastrado.</FieldDescription>
          )}
        </Field>

        <Field className="gap-1.75">
          <FieldLabel htmlFor={ids.description}>Descrição</FieldLabel>
          <Textarea
            id={ids.description}
            rows={3}
            maxLength={CATEGORY_DESCRIPTION_MAX_LENGTH}
            placeholder="Serviços que fazem parte desta categoria…"
            value={values.description}
            onChange={(event) => update("description", event.target.value)}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? ids.descriptionError : undefined}
            className="min-h-19 resize-none"
          />
          {errors.description && <FieldError id={ids.descriptionError}>{errors.description}</FieldError>}
        </Field>

        {message && (
          <p
            id={ids.message}
            role="alert"
            className="rounded-lg bg-st-cancel-bg px-3.5 py-3 text-xs font-medium text-st-cancel"
          >
            {message}
          </p>
        )}
      </DialogBody>

      <DialogFooter className="justify-end">
        <DialogClose render={<Button type="button" variant="outline" />} disabled={pending}>
          Cancelar
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <Check aria-hidden />}
          {editing ? "Salvar alterações" : "Salvar categoria"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export { CategoryFormDialog }
