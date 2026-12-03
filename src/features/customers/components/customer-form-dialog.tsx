"use client"

import * as React from "react"
import { Cake, Check, CircleCheck, LoaderCircle, Pencil, Phone, UserPlus } from "lucide-react"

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

import { saveCustomerAction } from "../actions/customer-actions"
import type { Customer, CustomerFormErrors, CustomerFormField } from "../types/customer"
import {
  hasErrors,
  initialCustomerValues,
  NOTES_MAX_LENGTH,
  todayInEstablishment,
  validateCustomerForm,
} from "../utils/customer-form"
import { formatPhone, isValidPhone } from "../utils/phone"

/** Ordem dos campos na tela, para focar o primeiro com erro. */
const FIELD_ORDER: CustomerFormField[] = ["name", "birthDate", "phone", "notes"]

type CustomerFormDialogProps = {
  open: boolean
  /** Muda a cada abertura (veja `CustomerDialogProvider`): o formulário remonta e começa limpo. */
  session: number
  /** Cliente em edição; `null` para um novo cadastro. */
  customer: Customer | null
  /** Pedido de fechamento; `session` identifica a abertura que pediu. */
  onClose: (session: number) => void
}

/** Tela 13 · Cadastro (e edição) de cliente — RF08. */
function CustomerFormDialog({ open, session, customer, onClose }: CustomerFormDialogProps) {
  const [pending, setPending] = React.useState(false)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Enquanto salva, Esc e clique fora não fecham: a resposta ainda vai chegar.
        if (!next && !pending) onClose(session)
      }}
    >
      <DialogContent className="w-115">
        <CustomerForm
          key={session}
          customer={customer}
          onPendingChange={setPending}
          onDone={() => onClose(session)}
        />
      </DialogContent>
    </Dialog>
  )
}

type CustomerFormProps = {
  customer: Customer | null
  onPendingChange: (pending: boolean) => void
  onDone: () => void
}

function CustomerForm({ customer, onPendingChange, onDone }: CustomerFormProps) {
  const toast = useToast()
  const editing = customer !== null
  const [original] = React.useState(() => initialCustomerValues(customer))
  const [values, setValues] = React.useState(original)
  const [errors, setErrors] = React.useState<CustomerFormErrors>({})
  const [message, setMessage] = React.useState<string>()
  const [pending, startTransition] = React.useTransition()
  const [today] = React.useState(todayInEstablishment)
  const fieldId = React.useId()

  React.useEffect(() => onPendingChange(pending), [pending, onPendingChange])

  const ids = {
    name: `${fieldId}-name`,
    nameError: `${fieldId}-name-error`,
    birthDate: `${fieldId}-birth-date`,
    birthDateError: `${fieldId}-birth-date-error`,
    phone: `${fieldId}-phone`,
    phoneHelp: `${fieldId}-phone-help`,
    notes: `${fieldId}-notes`,
    notesHelp: `${fieldId}-notes-help`,
    message: `${fieldId}-message`,
  }

  const focusTarget: Record<CustomerFormField, string> = {
    name: ids.name,
    birthDate: ids.birthDate,
    phone: ids.phone,
    notes: ids.notes,
  }

  const phoneOk = isValidPhone(values.phone) && !errors.phone

  /** Mostra os erros e põe o foco no primeiro deles. */
  function showErrors(nextErrors: CustomerFormErrors) {
    setErrors(nextErrors)
    const first = FIELD_ORDER.find((field) => nextErrors[field])
    if (first) requestAnimationFrame(() => document.getElementById(focusTarget[first])?.focus())
  }

  function update(field: CustomerFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit() {
    const nextErrors = validateCustomerForm(values, today)
    if (hasErrors(nextErrors)) return showErrors(nextErrors)

    setMessage(undefined)
    startTransition(async () => {
      const result = await saveCustomerAction({
        values,
        edit: customer ? { customerId: customer.id, original } : undefined,
      })

      if (result.status === "error") {
        setMessage(result.message)
        showErrors(result.fieldErrors ?? {})
        return
      }

      onDone()
      const name = values.name.trim()
      toast.success(
        editing
          ? { title: "Cliente atualizado", description: `Os dados de ${name} foram salvos.` }
          : { title: "Cliente cadastrado", description: `${name} já pode ser agendado.` }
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
        leading={
          <span
            aria-hidden
            className="flex size-9.5 shrink-0 items-center justify-center rounded-[10px] bg-green-tint text-green [&_svg]:size-4.5"
          >
            {editing ? <Pencil /> : <UserPlus />}
          </span>
        }
      >
        <DialogTitle>{editing ? "Editar cliente" : "Novo cliente"}</DialogTitle>
        <DialogDescription>
          {editing ? "Dados de contato e observações do cliente." : "Cadastro de cliente no sistema."}
        </DialogDescription>
      </DialogHeader>

      <DialogBody>
        <Field className="gap-1.75">
          <FieldLabel htmlFor={ids.name} required>
            Nome completo
          </FieldLabel>
          <Input
            id={ids.name}
            autoComplete="off"
            autoFocus
            required
            aria-required
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? ids.nameError : undefined}
          />
          {errors.name && <FieldError id={ids.nameError}>{errors.name}</FieldError>}
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field className="gap-1.75">
            <FieldLabel htmlFor={ids.birthDate}>Data de nascimento</FieldLabel>
            <Input
              id={ids.birthDate}
              type="date"
              min="1900-01-01"
              max={today}
              icon={<Cake />}
              value={values.birthDate}
              onChange={(event) => update("birthDate", event.target.value)}
              aria-invalid={errors.birthDate ? true : undefined}
              aria-describedby={errors.birthDate ? ids.birthDateError : undefined}
            />
            {errors.birthDate && <FieldError id={ids.birthDateError}>{errors.birthDate}</FieldError>}
          </Field>

          <Field className="gap-1.75">
            <FieldLabel htmlFor={ids.phone} required>
              Telefone / WhatsApp
            </FieldLabel>
            <Input
              id={ids.phone}
              type="tel"
              inputMode="tel"
              autoComplete="off"
              required
              aria-required
              placeholder="(69) 99988-7766"
              icon={<Phone />}
              trailing={phoneOk ? <CircleCheck aria-label="Telefone válido" className="text-green" /> : undefined}
              value={values.phone}
              onChange={(event) => update("phone", formatPhone(event.target.value))}
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={ids.phoneHelp}
              className={cn(phoneOk && "border-green")}
            />
            {errors.phone ? (
              <FieldError id={ids.phoneHelp}>{errors.phone}</FieldError>
            ) : (
              <FieldDescription id={ids.phoneHelp}>Formato: (DDD) 9XXXX-XXXX</FieldDescription>
            )}
          </Field>
        </div>

        <Field className="gap-1.75">
          <FieldLabel htmlFor={ids.notes}>Observações</FieldLabel>
          <Textarea
            id={ids.notes}
            rows={3}
            maxLength={NOTES_MAX_LENGTH}
            placeholder="Preferências, alergias, cuidados com o cabelo…"
            value={values.notes}
            onChange={(event) => update("notes", event.target.value)}
            aria-invalid={errors.notes ? true : undefined}
            aria-describedby={errors.notes ? ids.notesHelp : undefined}
            className="min-h-19 resize-none"
          />
          {errors.notes && <FieldError id={ids.notesHelp}>{errors.notes}</FieldError>}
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
          {editing ? "Salvar alterações" : "Salvar cliente"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export { CustomerFormDialog }
