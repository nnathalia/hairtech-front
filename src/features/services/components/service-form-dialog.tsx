"use client"

import * as React from "react"
import { Check, Clock, LoaderCircle } from "lucide-react"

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
import { SearchSelect, type SearchSelectOption } from "@/shared/components/ui/search-select"
import { useToast } from "@/shared/components/ui/toast"
import { normalizeCatalogName } from "@/shared/utils/catalog-name"

import { saveServiceAction } from "../actions/service-actions"
import type { Service, ServiceFormErrors, ServiceFormField } from "../types/service"
import { maskPrice } from "../utils/format"
import {
  DURATION_MAX,
  hasErrors,
  initialServiceValues,
  SERVICE_NAME_MAX_LENGTH,
  validateServiceForm,
} from "../utils/service-form"
import { ServiceIcon } from "./catalog-icons"
import { useServiceDialog } from "./service-dialog-context"

/** Ordem dos campos na tela, para focar o primeiro com erro. */
const FIELD_ORDER: ServiceFormField[] = ["name", "categoryId", "specialtyId", "duration", "price"]

type ServiceFormDialogProps = {
  categories: SearchSelectOption[]
  specialties: SearchSelectOption[]
}

/** Tela 16 · Cadastro (e edição) de serviço — RF15. */
function ServiceFormDialog({ categories, specialties }: ServiceFormDialogProps) {
  const { state, close } = useServiceDialog()
  const [pending, setPending] = React.useState(false)

  return (
    <Dialog
      open={state.open}
      onOpenChange={(next) => {
        // Enquanto salva, Esc e clique fora não fecham: a resposta ainda vai chegar.
        if (!next && !pending) close(state.session)
      }}
    >
      <DialogContent className="w-110">
        <ServiceForm
          key={state.session}
          service={state.service}
          categories={categories}
          specialties={specialties}
          onPendingChange={setPending}
          onDone={() => close(state.session)}
        />
      </DialogContent>
    </Dialog>
  )
}

type ServiceFormProps = ServiceFormDialogProps & {
  service: Service | null
  onPendingChange: (pending: boolean) => void
  onDone: () => void
}

function ServiceForm({ service, categories, specialties, onPendingChange, onDone }: ServiceFormProps) {
  const toast = useToast()
  const editing = service !== null
  const [original] = React.useState(() => initialServiceValues(service))
  const [values, setValues] = React.useState(original)
  const [errors, setErrors] = React.useState<ServiceFormErrors>({})
  const [message, setMessage] = React.useState<string>()
  const [pending, startTransition] = React.useTransition()
  const fieldId = React.useId()

  React.useEffect(() => onPendingChange(pending), [pending, onPendingChange])

  const ids: Record<ServiceFormField, string> & Record<`${ServiceFormField}Help` | "message", string> = {
    name: `${fieldId}-name`,
    nameHelp: `${fieldId}-name-help`,
    categoryId: `${fieldId}-category`,
    categoryIdHelp: `${fieldId}-category-help`,
    specialtyId: `${fieldId}-specialty`,
    specialtyIdHelp: `${fieldId}-specialty-help`,
    duration: `${fieldId}-duration`,
    durationHelp: `${fieldId}-duration-help`,
    price: `${fieldId}-price`,
    priceHelp: `${fieldId}-price-help`,
    message: `${fieldId}-message`,
  }

  /** Mostra os erros e põe o foco no primeiro deles. */
  function showErrors(nextErrors: ServiceFormErrors) {
    setErrors(nextErrors)
    const first = FIELD_ORDER.find((field) => nextErrors[field])
    if (first) requestAnimationFrame(() => document.getElementById(ids[first])?.focus())
  }

  function update(field: ServiceFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function submit() {
    const nextErrors = validateServiceForm(values)
    if (hasErrors(nextErrors)) return showErrors(nextErrors)

    setMessage(undefined)
    startTransition(async () => {
      const result = await saveServiceAction({
        values,
        edit: service ? { serviceId: service.id, original } : undefined,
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
          ? { title: "Serviço atualizado", description: `Os dados de ${name} foram salvos.` }
          : { title: "Serviço cadastrado", description: `${name} já pode ser agendado.` }
      )
    })
  }

  /** Erro do campo, ou o texto de ajuda dele. */
  function help(field: ServiceFormField, hint?: string) {
    const id = ids[`${field}Help`]
    if (errors[field]) return <FieldError id={id}>{errors[field]}</FieldError>
    return hint ? <FieldDescription id={id}>{hint}</FieldDescription> : null
  }

  const describedBy = (field: ServiceFormField, hasHint = false) =>
    errors[field] || hasHint ? ids[`${field}Help`] : undefined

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
        leading={<ServiceIcon className="size-9.5 rounded-[10px] [&_svg]:size-4.5" />}
      >
        <DialogTitle>{editing ? "Editar serviço" : "Novo serviço"}</DialogTitle>
        <DialogDescription>Defina duração e preço do atendimento.</DialogDescription>
      </DialogHeader>

      <DialogBody>
        <Field className="gap-1.75">
          <FieldLabel htmlFor={ids.name} required>
            Nome do serviço
          </FieldLabel>
          <Input
            id={ids.name}
            autoComplete="off"
            autoFocus
            required
            aria-required
            maxLength={SERVICE_NAME_MAX_LENGTH}
            placeholder="Ex.: Corte + Escova"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("name")}
          />
          {help("name")}
        </Field>

        <Field className="gap-1.75">
          <FieldLabel htmlFor={ids.categoryId} required>
            Categoria
          </FieldLabel>
          <SearchSelect
            id={ids.categoryId}
            options={categories}
            value={values.categoryId}
            onValueChange={(id) => update("categoryId", id)}
            placeholder="Buscar e selecionar categoria…"
            listLabel="Ver categorias"
            emptyMessage={categories.length === 0 ? "Nenhuma categoria cadastrada ainda." : "Nenhuma categoria encontrada."}
            invalid={Boolean(errors.categoryId)}
            describedBy={describedBy("categoryId")}
          />
          {help("categoryId")}
        </Field>

        <Field className="gap-1.75">
          <FieldLabel htmlFor={ids.specialtyId} required>
            Especialidade necessária
          </FieldLabel>
          <SearchSelect
            id={ids.specialtyId}
            options={specialties}
            value={values.specialtyId}
            onValueChange={(id) => update("specialtyId", id)}
            placeholder="Buscar e selecionar especialidade…"
            listLabel="Ver especialidades"
            emptyMessage={
              specialties.length === 0 ? "Nenhuma especialidade cadastrada ainda." : "Nenhuma especialidade encontrada."
            }
            invalid={Boolean(errors.specialtyId)}
            describedBy={describedBy("specialtyId")}
          />
          {help("specialtyId")}
        </Field>

        <div className="grid grid-cols-2 gap-3.5">
          <Field className="gap-1.75">
            <FieldLabel htmlFor={ids.duration} required>
              Duração
            </FieldLabel>
            <Input
              id={ids.duration}
              inputMode="numeric"
              autoComplete="off"
              required
              aria-required
              maxLength={String(DURATION_MAX).length}
              placeholder="60"
              icon={<Clock />}
              trailing={<span className="text-[12.5px] text-subtle-2">min</span>}
              value={values.duration}
              onChange={(event) => update("duration", event.target.value.replace(/\D/g, ""))}
              aria-invalid={errors.duration ? true : undefined}
              aria-describedby={describedBy("duration", true)}
            />
            {help("duration", "Apenas números positivos")}
          </Field>

          <Field className="gap-1.75">
            <FieldLabel htmlFor={ids.price} required>
              Preço
            </FieldLabel>
            <Input
              id={ids.price}
              inputMode="numeric"
              autoComplete="off"
              required
              aria-required
              placeholder="0,00"
              icon={<span className="text-[13px] font-medium text-subtle-2">R$</span>}
              value={values.price}
              onChange={(event) => update("price", maskPrice(event.target.value))}
              aria-invalid={errors.price ? true : undefined}
              aria-describedby={describedBy("price", true)}
            />
            {help("price", "Formato R$ 0,00")}
          </Field>
        </div>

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
          {editing ? "Salvar alterações" : "Salvar serviço"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export { ServiceFormDialog }
