"use client"

import * as React from "react"
import { CalendarDays, Check, ChevronLeft, ChevronRight, Info, LoaderCircle, Scissors } from "lucide-react"

import { Avatar } from "@/shared/components/ui/avatar"
import { Button } from "@/shared/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/shared/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field"
import { SearchSelect, type SearchSelectOption } from "@/shared/components/ui/search-select"
import { Textarea } from "@/shared/components/ui/textarea"
import { useToast } from "@/shared/components/ui/toast"
import { cn } from "@/shared/utils/cn"

import { createAppointmentAction, loadSlotsAction, updateAppointmentAction } from "../actions/appointment-actions"
import type { AgendaCustomer, AgendaProfessional, AgendaService, Appointment, AvailableSlots } from "../types/appointment"
import { addDays, formatShortDate, weekdayOf, weekdayShort } from "../utils/agenda-date"
import { bookingDays, endTimeOf, groupSlots, NOTES_MAX_LENGTH, previousBookingDays } from "../utils/booking"
import { formatPrice } from "../utils/format"
import { useAppointmentDialog } from "./appointment-dialog-context"

type AppointmentFormDialogProps = {
  customers: AgendaCustomer[]
  /** Todos os serviços; só os ativos são oferecidos (na edição, o atual também, mesmo inativo). */
  services: (AgendaService & { active: boolean })[]
  professionals: AgendaProfessional[]
  /** Hoje (AAAA-MM-DD): não dá para agendar antes. */
  today: string
  /** Dia e profissional em foco na agenda, sugeridos no novo agendamento. */
  defaultDate: string
  defaultProfessionalId: string | null
  /** O agendamento como ficou depois de salvar. */
  onSaved: (appointment: Appointment, mode: "create" | "edit") => void
}

/** Telas 19 · Novo agendamento (RF19 + RF20) e 20c · Editar e reagendar (RF21). */
function AppointmentFormDialog(props: AppointmentFormDialogProps) {
  const { state, close } = useAppointmentDialog()
  const [pending, setPending] = React.useState(false)

  return (
    <Dialog
      open={state.open}
      onOpenChange={(next) => {
        // Enquanto salva, Esc e clique fora não fecham: a resposta ainda vai chegar.
        if (!next && !pending) close(state.session)
      }}
    >
      <DialogContent className="w-188">
        <AppointmentForm
          key={state.session}
          {...props}
          appointment={state.appointment}
          preset={state.preset}
          onPendingChange={setPending}
          onDone={() => close(state.session)}
        />
      </DialogContent>
    </Dialog>
  )
}

type AppointmentFormProps = AppointmentFormDialogProps & {
  appointment: Appointment | null
  preset: { customerId?: string; professionalId?: string; date?: string }
  onPendingChange: (pending: boolean) => void
  onDone: () => void
}

type FormField = "customerId" | "serviceId" | "professionalId" | "startTime"
type FormErrors = Partial<Record<FormField, string>>

/** Resposta dos horários para uma combinação de profissional, serviço e data (`key`). */
type SlotsState = { status: "ready"; key: string; data: AvailableSlots } | { status: "error"; key: string; message: string }

function AppointmentForm({
  customers,
  services,
  professionals,
  today,
  defaultDate,
  defaultProfessionalId,
  onSaved,
  appointment,
  preset,
  onPendingChange,
  onDone,
}: AppointmentFormProps) {
  const toast = useToast()
  const editing = appointment !== null
  const fieldId = React.useId()
  const [pending, startTransition] = React.useTransition()
  React.useEffect(() => onPendingChange(pending), [pending, onPendingChange])

  const firstDate = (date: string | undefined) => (date && date >= today ? date : today)

  const [customerId, setCustomerId] = React.useState(
    () => appointment?.customer.id ?? (customers.some((c) => c.id === preset.customerId) ? preset.customerId! : "")
  )
  const [serviceId, setServiceId] = React.useState(appointment?.service.id ?? "")
  const [professionalId, setProfessionalId] = React.useState(
    () =>
      appointment?.professional.id ??
      [preset.professionalId, defaultProfessionalId].find((id) => professionals.some((p) => p.id === id)) ??
      ""
  )
  const [date, setDate] = React.useState(() => (appointment ? appointment.date : firstDate(preset.date ?? defaultDate)))
  const [windowStart, setWindowStart] = React.useState(() => firstDate(appointment?.date ?? preset.date ?? defaultDate))
  const [startTime, setStartTime] = React.useState(appointment?.startTime ?? "")
  const [notes, setNotes] = React.useState(appointment?.notes ?? "")
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [message, setMessage] = React.useState<string>()
  const [slots, setSlots] = React.useState<SlotsState | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  const service = services.find((item) => item.id === serviceId) ?? null
  const professional = professionals.find((item) => item.id === professionalId) ?? null
  const customer = customers.find((item) => item.id === customerId) ?? appointment?.customer ?? null
  // Na edição, enquanto o serviço for o original, valem a duração e o preço copiados no agendamento.
  const sameService = appointment !== null && serviceId === appointment.service.id

  // Serviço inativo não é oferecido (RF15-NF07); na edição, o atual continua na lista para ser mantido.
  const originalServiceId = appointment?.service.id
  const serviceOptions = React.useMemo<SearchSelectOption[]>(
    () =>
      services
        .filter((item) => item.active || item.id === originalServiceId)
        .map(({ id, name, durationMinutes, price, active }) => ({
          id,
          name,
          description: `${durationMinutes} min · ${formatPrice(price)}${active ? "" : " · inativo"}`,
        })),
    [services, originalServiceId]
  )
  const customerOptions = React.useMemo<SearchSelectOption[]>(
    () => customers.map(({ id, name }) => ({ id, name })),
    [customers]
  )
  // Só quem tem a especialidade exigida pelo serviço (ao editar sem trocar o serviço, o atual continua na lista).
  const professionalOptions = professionals
    .filter(
      (item) =>
        !service ||
        item.specialtyIds.includes(service.specialtyId) ||
        (sameService && item.id === appointment?.professional.id)
    )
    .map(({ id, name }) => ({ id, name }))

  const workDays = professional?.workDays ?? []
  const days = bookingDays(windowStart, workDays)
  const previousStart = previousBookingDays(windowStart, workDays, today)
  const nextStart = days.length > 0 ? addDays(days[days.length - 1], 1) : null

  // Horários do dia: dependem do profissional, do serviço e da data.
  const slotsKey = professionalId && serviceId && date ? `${professionalId}|${serviceId}|${date}|${reloadKey}` : null
  React.useEffect(() => {
    if (!slotsKey) return
    let active = true
    loadSlotsAction({ professionalId, serviceId, date, ignoreAppointmentId: appointment?.id }).then((result) => {
      if (!active) return
      setSlots(
        result.status === "success"
          ? { status: "ready", key: slotsKey, data: result.data }
          : { status: "error", key: slotsKey, message: result.message }
      )
    })
    return () => {
      active = false
    }
    // A chave já reúne profissional, serviço, data e o pedido de recarga.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotsKey])

  function clearError(field: FormField) {
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function chooseService(id: string) {
    setServiceId(id)
    setStartTime("")
    clearError("serviceId")
    // O profissional escolhido precisa fazer o novo serviço.
    const next = services.find((item) => item.id === id)
    if (next && professional && !professional.specialtyIds.includes(next.specialtyId)) setProfessionalId("")
  }

  function chooseProfessional(id: string) {
    setProfessionalId(id)
    setStartTime("")
    clearError("professionalId")
    // Se ele não atende no dia escolhido, vai para o próximo dia de atendimento dele.
    const next = professionals.find((item) => item.id === id)
    if (next && next.workDays.length > 0 && !next.workDays.includes(weekdayOf(date))) {
      const [nextDay] = bookingDays(date < today ? today : date, next.workDays, 1)
      if (nextDay) {
        setDate(nextDay)
        setWindowStart(nextDay)
      }
    }
  }

  function chooseDate(next: string) {
    setDate(next)
    setStartTime("")
  }

  function submit() {
    const nextErrors: FormErrors = {}
    if (!customerId) nextErrors.customerId = "Selecione o cliente."
    if (!serviceId) nextErrors.serviceId = "Selecione o serviço."
    if (!professionalId) nextErrors.professionalId = "Selecione o profissional."
    if (!startTime) nextErrors.startTime = "Escolha um horário disponível."
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors)
      const first = (["customerId", "serviceId", "professionalId"] as const).find((field) => nextErrors[field])
      if (first) requestAnimationFrame(() => document.getElementById(`${fieldId}-${first}`)?.focus())
      return
    }

    setMessage(undefined)
    startTransition(async () => {
      const result = appointment
        ? await updateAppointmentAction({
            appointmentId: appointment.id,
            changes: {
              ...(serviceId !== appointment.service.id && { serviceId }),
              ...(professionalId !== appointment.professional.id && { professionalId }),
              ...(date !== appointment.date && { date }),
              ...(startTime !== appointment.startTime && { startTime }),
              ...(notes.trim() !== (appointment.notes ?? "").trim() && { notes: notes.trim() || null }),
            },
          })
        : await createAppointmentAction({ customerId, serviceId, professionalId, date, startTime, notes })

      if (result.status === "error") {
        if (result.field === "slot") {
          setStartTime("")
          setErrors({ startTime: result.message })
          setReloadKey((key) => key + 1)
        } else {
          setMessage(result.message)
        }
        return
      }

      onDone()
      onSaved(result.appointment, editing ? "edit" : "create")
      const saved = result.appointment
      const when = `${formatShortDate(saved.date, { withYear: false })} às ${saved.startTime}`
      toast.success(
        editing
          ? { title: "Agendamento atualizado", description: `${saved.service.name} de ${saved.customer.name}: ${when}.` }
          : { title: "Agendamento criado", description: `${saved.customer.name} · ${saved.service.name}, ${when}.` }
      )
    })
  }

  // "Salvar" sem mudança nenhuma só fecha.
  const unchanged =
    appointment !== null &&
    sameService &&
    professionalId === appointment.professional.id &&
    date === appointment.date &&
    startTime === appointment.startTime &&
    notes.trim() === (appointment.notes ?? "").trim()

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        if (unchanged) onDone()
        else submit()
      }}
    >
      <div className="flex min-h-0 flex-1 overflow-y-auto">
        {/* Coluna da esquerda: quem, o quê e com quem. */}
        <div className="flex w-1/2 shrink-0 flex-col gap-4 px-6.5 pt-5.5 pb-6">
          <div className="flex flex-col gap-0.5">
            <DialogTitle>{editing ? "Editar agendamento" : "Novo agendamento"}</DialogTitle>
            <DialogDescription>
              {editing ? "Altere serviço, data, horário ou profissional." : "Vincule cliente, serviço e profissional."}
            </DialogDescription>
          </div>

          <Field className="gap-1.75">
            <FieldLabel htmlFor={`${fieldId}-customerId`} required={!editing}>
              Cliente
            </FieldLabel>
            {editing ? (
              <ReadOnlyField id={`${fieldId}-customerId`}>
                <Avatar name={appointment.customer.name} className="size-6 text-[9.5px] ring-0" />
                <span className="truncate text-sm font-medium text-ink">{appointment.customer.name}</span>
              </ReadOnlyField>
            ) : (
              <SearchSelect
                id={`${fieldId}-customerId`}
                options={customerOptions}
                value={customerId}
                onValueChange={(id) => {
                  setCustomerId(id)
                  clearError("customerId")
                }}
                placeholder="Buscar cliente…"
                listLabel="Ver clientes"
                emptyMessage={customers.length === 0 ? "Nenhum cliente cadastrado ainda." : "Nenhum cliente encontrado."}
                invalid={Boolean(errors.customerId)}
                describedBy={errors.customerId ? `${fieldId}-customerId-error` : undefined}
                leading={(option) => option && <Avatar name={option.name} className="size-6 text-[9.5px] ring-0" />}
              />
            )}
            {errors.customerId && <FieldError id={`${fieldId}-customerId-error`}>{errors.customerId}</FieldError>}
          </Field>

          <Field className="gap-1.75">
            <FieldLabel htmlFor={`${fieldId}-serviceId`} required>
              Serviço
            </FieldLabel>
            <SearchSelect
              id={`${fieldId}-serviceId`}
              options={serviceOptions}
              value={serviceId}
              onValueChange={chooseService}
              placeholder="Buscar serviço…"
              listLabel="Ver serviços"
              emptyMessage={serviceOptions.length === 0 ? "Nenhum serviço ativo." : "Nenhum serviço encontrado."}
              invalid={Boolean(errors.serviceId)}
              describedBy={errors.serviceId ? `${fieldId}-serviceId-error` : undefined}
              leading={(option) => option && <ServiceTile />}
            />
            {errors.serviceId && <FieldError id={`${fieldId}-serviceId-error`}>{errors.serviceId}</FieldError>}
          </Field>

          <Field className="gap-1.75">
            <FieldLabel htmlFor={`${fieldId}-professionalId`} required>
              Profissional
            </FieldLabel>
            <SearchSelect
              id={`${fieldId}-professionalId`}
              options={professionalOptions}
              value={professionalId}
              onValueChange={chooseProfessional}
              placeholder={service ? "Buscar profissional…" : "Escolha o serviço primeiro"}
              listLabel="Ver profissionais"
              emptyMessage={
                service ? "Nenhum profissional com a especialidade deste serviço." : "Nenhum profissional encontrado."
              }
              invalid={Boolean(errors.professionalId)}
              describedBy={errors.professionalId ? `${fieldId}-professionalId-error` : undefined}
              leading={(option) => option && <Avatar name={option.name} className="size-6 text-[9.5px] ring-0" />}
            />
            {errors.professionalId && (
              <FieldError id={`${fieldId}-professionalId-error`}>{errors.professionalId}</FieldError>
            )}
          </Field>

          <Field className="gap-1.75">
            <FieldLabel htmlFor={`${fieldId}-notes`}>Observações</FieldLabel>
            <Textarea
              id={`${fieldId}-notes`}
              rows={2}
              maxLength={NOTES_MAX_LENGTH}
              placeholder="Opcional"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="min-h-0 resize-none"
            />
          </Field>

          <p className="flex items-start gap-2.5 rounded-lg bg-green-tint px-3.5 py-3 text-xs leading-[1.45] text-green-d">
            <Info aria-hidden className="mt-px size-4 shrink-0" />
            <span>
              {editing
                ? "Podem ser alterados o serviço, a data, o horário e o profissional; o cliente não é editável. Ao trocar o serviço, a duração e o preço passam a ser os do novo serviço. A disponibilidade é revalidada ao salvar e o horário atual permanece reservado até a confirmação."
                : "Os horários ao lado são calculados automaticamente conforme a duração do serviço."}
            </span>
          </p>

          {message && (
            <p role="alert" className="rounded-lg bg-st-cancel-bg px-3.5 py-3 text-xs font-medium text-st-cancel">
              {message}
            </p>
          )}
        </div>

        {/* Coluna da direita: data e horários. */}
        <div className="flex w-1/2 shrink-0 flex-col gap-4.5 border-l border-border bg-canvas px-5.5 pt-5.5 pb-6">
          <fieldset className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <legend className="text-[13px] font-semibold text-ink">Data</legend>
              <span className="flex gap-1">
                <WindowButton
                  label="Dias anteriores"
                  disabled={!previousStart}
                  onClick={() => previousStart && setWindowStart(previousStart)}
                >
                  <ChevronLeft />
                </WindowButton>
                <WindowButton label="Próximos dias" disabled={!nextStart} onClick={() => nextStart && setWindowStart(nextStart)}>
                  <ChevronRight />
                </WindowButton>
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {days.map((day) => {
                const selected = day === date
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={selected}
                    aria-label={formatShortDate(day)}
                    onClick={() => chooseDate(day)}
                    className={cn(
                      "flex h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg border shadow-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/25",
                      selected
                        ? "border-green bg-green text-white"
                        : "border-border bg-surface text-ink hover:border-green-border hover:bg-green-tint"
                    )}
                  >
                    <span className={cn("text-[10px] font-semibold uppercase", selected ? "text-white/80" : "text-subtle")}>
                      {weekdayShort(day)}
                    </span>
                    <span className="font-heading text-[17px] leading-none font-bold tabular-nums">
                      {Number(day.slice(8))}
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-2.5" aria-describedby={errors.startTime ? `${fieldId}-slot-error` : undefined}>
            <div className="flex items-center justify-between">
              <legend className="text-[13px] font-semibold text-ink">Horários disponíveis</legend>
              <span aria-hidden className="flex items-center gap-3 text-[11px] text-subtle">
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full border border-subtle-2 bg-surface" />
                  Livre
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-border" />
                  Ocupado
                </span>
              </span>
            </div>
            {errors.startTime && (
              <FieldError id={`${fieldId}-slot-error`} role="alert">
                {errors.startTime}
              </FieldError>
            )}
            <SlotPicker
              state={slots}
              currentKey={slotsKey}
              professionalName={professional?.name ?? null}
              hasSelection={Boolean(serviceId && professionalId)}
              value={startTime}
              originalTime={
                appointment && sameService && date === appointment.date && professionalId === appointment.professional.id
                  ? appointment.startTime
                  : null
              }
              onChange={(time) => {
                setStartTime(time)
                clearError("startTime")
              }}
            />
          </fieldset>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4 border-t border-border px-6.5 py-4">
        <BookingSummary
          date={date}
          startTime={startTime}
          serviceName={service?.name ?? appointment?.service.name ?? null}
          durationMinutes={sameService && appointment ? appointment.durationMinutes : (service?.durationMinutes ?? null)}
          price={sameService && appointment ? appointment.price : (service?.price ?? null)}
          customerName={customer?.name ?? null}
        />
        <div className="ml-auto flex items-center gap-2.5">
          <DialogClose render={<Button type="button" variant="outline" />} disabled={pending}>
            {editing ? "Voltar" : "Cancelar"}
          </DialogClose>
          <Button type="submit" disabled={pending}>
            {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <Check aria-hidden />}
            {editing ? "Salvar alterações" : "Criar agendamento"}
          </Button>
        </div>
      </div>
    </form>
  )
}

function ReadOnlyField({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div
      id={id}
      tabIndex={-1}
      aria-readonly
      className="flex h-10.5 w-full items-center gap-2.5 rounded-lg border border-transparent bg-muted px-3.25 outline-none"
    >
      {children}
    </div>
  )
}

function ServiceTile() {
  return (
    <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-green-tint text-green">
      <Scissors className="size-3.5" />
    </span>
  )
}

function WindowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-6 cursor-pointer items-center justify-center rounded-sm text-subtle outline-none hover:bg-surface hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-35 [&_svg]:size-4"
    >
      {children}
    </button>
  )
}

type SlotPickerProps = {
  /** Última resposta; enquanto a `key` dela não for a atual, os horários estão carregando. */
  state: SlotsState | null
  currentKey: string | null
  professionalName: string | null
  hasSelection: boolean
  value: string
  /** Horário atual do agendamento em edição: fica reservado para ele. */
  originalTime: string | null
  onChange: (time: string) => void
}

function SlotPicker({ state, currentKey, professionalName, hasSelection, value, originalTime, onChange }: SlotPickerProps) {
  if (!hasSelection) {
    return <SlotNotice>Escolha o serviço e o profissional para ver os horários.</SlotNotice>
  }
  if (!state || state.key !== currentKey) {
    return (
      <div aria-busy className="grid grid-cols-4 gap-2">
        <span className="sr-only">Carregando horários…</span>
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} aria-hidden className="h-9 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    )
  }
  if (state.status === "error") return <SlotNotice tone="error">{state.message}</SlotNotice>

  const { data } = state
  if (!data.workDay) {
    return <SlotNotice>{professionalName ?? "O profissional"} não atende neste dia da semana.</SlotNotice>
  }
  const groups = groupSlots(data.slots)
  if (groups.length === 0) return <SlotNotice>Nenhum horário comporta este serviço neste dia.</SlotNotice>

  return (
    <div className="flex flex-col gap-3">
      {groups.map((group) => (
        <div key={group.label} className="flex flex-col gap-1.75">
          <span className="text-[10.5px] font-bold tracking-[0.08em] text-subtle-2 uppercase">{group.label}</span>
          <div className="grid grid-cols-4 gap-2">
            {group.slots.map((slot) => {
              const selected = slot.startTime === value
              const available = slot.available || slot.startTime === originalTime
              return (
                <button
                  key={slot.startTime}
                  type="button"
                  disabled={!available}
                  aria-pressed={selected}
                  aria-label={`${slot.startTime} às ${slot.endTime}${available ? "" : ", ocupado"}`}
                  onClick={() => onChange(slot.startTime)}
                  className={cn(
                    "h-9 cursor-pointer rounded-lg border text-[13px] font-medium tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed",
                    selected
                      ? "border-green bg-green font-semibold text-white"
                      : available
                        ? "border-green-border bg-surface text-ink hover:bg-green-tint"
                        : "border-transparent bg-muted text-subtle-2 line-through"
                  )}
                >
                  {slot.startTime}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function SlotNotice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "error" }) {
  return (
    <p
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "rounded-lg border border-dashed px-3.5 py-6 text-center text-[12.5px]",
        tone === "error" ? "border-st-cancel-border text-st-cancel" : "border-border text-subtle"
      )}
    >
      {children}
    </p>
  )
}

type BookingSummaryProps = {
  date: string
  startTime: string
  serviceName: string | null
  durationMinutes: number | null
  price: number | null
  customerName: string | null
}

function BookingSummary({ date, startTime, serviceName, durationMinutes, price, customerName }: BookingSummaryProps) {
  const ready = Boolean(startTime && serviceName && durationMinutes)

  return (
    <div aria-live="polite" className="flex min-w-0 items-center gap-6">
      <span className="flex min-w-0 items-center gap-2.5">
        <CalendarDays aria-hidden className="size-4.5 shrink-0 text-subtle" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[13px] font-semibold text-ink">
            {ready
              ? `${formatShortDate(date)} · ${startTime} – ${endTimeOf(startTime, durationMinutes!)}`
              : formatShortDate(date)}
          </span>
          <span className="truncate text-xs text-subtle">
            {ready
              ? `${serviceName} · ${durationMinutes} min`
              : customerName
                ? `Para ${customerName} · escolha o horário`
                : "Escolha o serviço e o horário"}
          </span>
        </span>
      </span>
      {price !== null && (
        <span className="shrink-0 font-heading text-xl font-bold text-green">{formatPrice(price)}</span>
      )}
    </div>
  )
}

export { AppointmentFormDialog }
