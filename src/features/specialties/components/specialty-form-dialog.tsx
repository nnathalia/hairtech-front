"use client"

import * as React from "react"
import { Award, Check, CircleCheck, LoaderCircle } from "lucide-react"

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
import { cn } from "@/shared/utils/cn"

import { saveSpecialtyAction } from "../actions/specialty-actions"
import type { Specialty, SpecialtyFormErrors, SpecialtyFormField } from "../types/specialty"
import {
  DESCRIPTION_MAX_LENGTH,
  hasErrors,
  initialSpecialtyValues,
  NAME_MAX_LENGTH,
  normalizeName,
  validateName,
  validateSpecialtyForm,
} from "../utils/specialty-form"
import { SpecialtyIcon } from "./specialty-icon"

/** Ordem dos campos na tela, para focar o primeiro com erro. */
const FIELD_ORDER: SpecialtyFormField[] = ["name", "description"]

type SpecialtyFormDialogProps = {
  open: boolean
  /** Muda a cada abertura (veja `SpecialtyDialogProvider`): o formulário remonta e começa limpo. */
  session: number
  /** Especialidade em edição; `null` para um novo cadastro. */
  specialty: Specialty | null
  /** Pedido de fechamento; `session` identifica a abertura que pediu. */
  onClose: (session: number) => void
}

/** Tela 11 · Cadastro (e edição) de especialidade — RF12. */
function SpecialtyFormDialog({ open, session, specialty, onClose }: SpecialtyFormDialogProps) {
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
        <SpecialtyForm
          key={session}
          specialty={specialty}
          onPendingChange={setPending}
          onDone={() => onClose(session)}
        />
      </DialogContent>
    </Dialog>
  )
}

type SpecialtyFormProps = {
  specialty: Specialty | null
  onPendingChange: (pending: boolean) => void
  onDone: () => void
}

function SpecialtyForm({ specialty, onPendingChange, onDone }: SpecialtyFormProps) {
  const toast = useToast()
  const editing = specialty !== null
  const [original] = React.useState(() => initialSpecialtyValues(specialty))
  const [values, setValues] = React.useState(original)
  const [errors, setErrors] = React.useState<SpecialtyFormErrors>({})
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

  const focusTarget: Record<SpecialtyFormField, string> = { name: ids.name, description: ids.description }
  const nameOk = !errors.name && validateName(values.name) === undefined

  /** Mostra os erros e põe o foco no primeiro deles. */
  function showErrors(nextErrors: SpecialtyFormErrors) {
    setErrors(nextErrors)
    const first = FIELD_ORDER.find((field) => nextErrors[field])
    if (first) requestAnimationFrame(() => document.getElementById(focusTarget[first])?.focus())
  }

  function update(field: SpecialtyFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit() {
    const nextErrors = validateSpecialtyForm(values)
    if (hasErrors(nextErrors)) return showErrors(nextErrors)

    setMessage(undefined)
    startTransition(async () => {
      const result = await saveSpecialtyAction({
        values,
        edit: specialty ? { specialtyId: specialty.id, original } : undefined,
      })

      if (result.status === "error") {
        setMessage(result.message)
        showErrors(result.fieldErrors ?? {})
        return
      }

      onDone()
      const name = normalizeName(values.name)
      toast.success(
        editing
          ? { title: "Especialidade atualizada", description: `Os dados de ${name} foram salvos.` }
          : { title: "Especialidade cadastrada", description: `${name} já pode ser atribuída aos profissionais.` }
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
        leading={<SpecialtyIcon className="size-9.5 rounded-[10px] [&_svg]:size-4.5" />}
      >
        <DialogTitle>{editing ? "Editar especialidade" : "Nova especialidade"}</DialogTitle>
        <DialogDescription>Pode ser atribuída a vários profissionais.</DialogDescription>
      </DialogHeader>

      <DialogBody>
        <Field className="gap-1.75">
          <FieldLabel htmlFor={ids.name} required>
            Nome
          </FieldLabel>
          <Input
            id={ids.name}
            autoComplete="off"
            autoFocus
            required
            aria-required
            maxLength={NAME_MAX_LENGTH}
            placeholder="Ex.: Colorimetria"
            icon={<Award />}
            trailing={nameOk ? <CircleCheck aria-label="Nome válido" className="text-green" /> : undefined}
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={ids.nameHelp}
            className={cn(nameOk && "border-green")}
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
            maxLength={DESCRIPTION_MAX_LENGTH}
            placeholder="Técnicas e serviços que fazem parte desta especialidade…"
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
          {editing ? "Salvar alterações" : "Salvar especialidade"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export { SpecialtyFormDialog }
