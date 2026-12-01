"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Check,
  CircleCheck,
  Clock,
  LoaderCircle,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  User as UserIcon,
  type LucideIcon,
} from "lucide-react"

import type { UserRole } from "@/features/auth"
import { Avatar } from "@/shared/components/ui/avatar"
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
import { useToast } from "@/shared/components/ui/toast"
import { cn } from "@/shared/utils/cn"

import { saveUserAction } from "../actions/user-actions"
import {
  WEEK_DAYS,
  type DefaultShift,
  type User,
  type UserFormErrors,
  type UserFormField,
  type UserFormValues,
  type UserSpecialty,
  type WeekDay,
} from "../types/user"
import {
  hasErrors,
  isValidEmail,
  validateProfessionalStep,
  validateUserStep,
  WEEK_DAY_SHORT_LABELS,
} from "../utils/user-form"
import { SpecialtySelect } from "./specialty-select"

const ROLE_OPTIONS: { value: UserRole; label: string; description: string; icon: LucideIcon }[] = [
  { value: "ADMIN", label: "Administrador", description: "Acesso total ao sistema", icon: ShieldCheck },
  {
    value: "RECEPTIONIST",
    label: "Recepcionista",
    description: "Clientes e agenda, sem acesso administrativo",
    icon: UserIcon,
  },
  {
    value: "PROFESSIONAL",
    label: "Profissional",
    description: "Acessa apenas a própria agenda",
    icon: UserIcon,
  },
]

/** Ordem dos campos na tela, para focar o primeiro com erro. */
const FIELD_ORDER: UserFormField[] = ["name", "email", "role", "specialtyIds", "workDays", "defaultShiftId"]
const USER_STEP_FIELDS: UserFormField[] = ["name", "email", "role"]

type Step = "user" | "professional"

/** Valores iniciais: vazio no cadastro; os dados do usuário na edição. */
function initialValues(user: User | null, shifts: DefaultShift[]): UserFormValues {
  const onlyShift = shifts.length === 1 ? shifts[0].id : null
  if (!user) {
    return { name: "", email: "", role: null, specialtyIds: [], workDays: [], defaultShiftId: onlyShift }
  }
  const professional = user.professional
  return {
    name: user.name,
    email: user.email,
    role: user.role,
    specialtyIds: professional?.specialties.map((specialty) => specialty.id) ?? [],
    workDays: professional?.workDays ?? [],
    defaultShiftId:
      professional?.workSchedule.find((day) => day.defaultShift)?.defaultShift?.id ?? onlyShift,
  }
}

/** Especialidades da API + as do usuário em edição (caso fiquem fora da primeira página). */
function specialtyOptions(specialties: UserSpecialty[], user: User | null) {
  const own = user?.professional?.specialties ?? []
  const known = new Set(specialties.map((specialty) => specialty.id))
  const missing = own.filter((specialty) => !known.has(specialty.id))
  if (missing.length === 0) return specialties
  return [...specialties, ...missing].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
}

type UserFormDialogProps = {
  open: boolean
  /** Muda a cada abertura (veja `useUserDialog`): o formulário remonta e começa limpo. */
  session: number
  /** Pedido de fechamento; `session` identifica a abertura que pediu. */
  onClose: (session: number) => void
  /** Usuário em edição; `null` para um novo cadastro. */
  user: User | null
  specialties: UserSpecialty[]
  shifts: DefaultShift[]
}

/** Telas 05 · 06 · 06b — Cadastro (e edição) de usuário. RF05 / RF13 / RF16. */
function UserFormDialog({ open, session, onClose, user, specialties, shifts }: UserFormDialogProps) {
  const [pending, setPending] = React.useState(false)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // Enquanto salva, Esc e clique fora não fecham: a resposta ainda vai chegar.
        if (!next && !pending) onClose(session)
      }}
    >
      <DialogContent>
        <UserForm
          key={session}
          user={user}
          specialties={specialties}
          shifts={shifts}
          onPendingChange={setPending}
          onDone={() => onClose(session)}
        />
      </DialogContent>
    </Dialog>
  )
}

type UserFormProps = {
  user: User | null
  specialties: UserSpecialty[]
  shifts: DefaultShift[]
  onPendingChange: (pending: boolean) => void
  onDone: () => void
}

function UserForm({ user, specialties, shifts, onPendingChange, onDone }: UserFormProps) {
  const toast = useToast()
  const editing = user !== null
  const [original] = React.useState(() => initialValues(user, shifts))
  const [values, setValues] = React.useState(original)
  const [errors, setErrors] = React.useState<UserFormErrors>({})
  const [message, setMessage] = React.useState<string>()
  const [step, setStep] = React.useState<Step>("user")
  const [pending, startTransition] = React.useTransition()
  const fieldId = React.useId()
  const options = React.useMemo(() => specialtyOptions(specialties, user), [specialties, user])

  React.useEffect(() => onPendingChange(pending), [pending, onPendingChange])

  const ids = {
    name: `${fieldId}-name`,
    nameError: `${fieldId}-name-error`,
    email: `${fieldId}-email`,
    emailHelp: `${fieldId}-email-help`,
    role: `${fieldId}-role`,
    roleHelp: `${fieldId}-role-help`,
    specialties: `${fieldId}-specialties`,
    specialtiesHelp: `${fieldId}-specialties-help`,
    days: `${fieldId}-days`,
    daysHelp: `${fieldId}-days-help`,
    shift: `${fieldId}-shift`,
    shiftHelp: `${fieldId}-shift-help`,
    message: `${fieldId}-message`,
  }

  /** Elemento que recebe o foco quando o campo tem erro. */
  const focusTarget: Record<UserFormField, string> = {
    name: ids.name,
    email: ids.email,
    role: `${ids.role}-${values.role ?? ROLE_OPTIONS[0].value}`,
    specialtyIds: ids.specialties,
    workDays: `${ids.days}-${WEEK_DAYS[0]}`,
    defaultShiftId: ids.shift,
  }

  const isProfessional = values.role === "PROFESSIONAL"
  const emailOk = isValidEmail(values.email) && !errors.email

  /** Mostra os erros, vai para a etapa do primeiro deles e põe o foco nele. */
  function showErrors(nextErrors: UserFormErrors) {
    setErrors(nextErrors)
    const first = FIELD_ORDER.find((field) => nextErrors[field])
    if (!first) return
    setStep(USER_STEP_FIELDS.includes(first) ? "user" : "professional")
    requestAnimationFrame(() => document.getElementById(focusTarget[first])?.focus())
  }

  function update<K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function goToProfessional() {
    const stepErrors = validateUserStep(values)
    if (hasErrors(stepErrors)) showErrors(stepErrors)
    else setStep("professional")
  }

  function submit() {
    const userErrors = validateUserStep(values)
    if (hasErrors(userErrors)) return showErrors(userErrors)
    if (isProfessional) {
      const professionalErrors = validateProfessionalStep(values, editing ? original : undefined)
      if (hasErrors(professionalErrors)) return showErrors(professionalErrors)
    }

    setMessage(undefined)
    startTransition(async () => {
      const result = await saveUserAction({
        values,
        edit: user ? { userId: user.id, original } : undefined,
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
          ? { title: "Usuário atualizado", description: `Os dados de ${name} foram salvos.` }
          : {
              title: "Convite enviado",
              description: result.devLink ? (
                <Link href={result.devLink} className="font-semibold text-green underline">
                  Abrir link de primeiro acesso (somente em desenvolvimento)
                </Link>
              ) : (
                `${name} vai receber por e-mail o link para definir a senha.`
              ),
              timeout: result.devLink ? 0 : undefined,
            }
      )
    })
  }

  const footerLabel = !isProfessional
    ? "Etapa única"
    : step === "user"
      ? "Etapa 1 de 2 · Usuário"
      : "Etapa 2 de 2 · Profissional"

  const saveLabel = editing ? "Salvar alterações" : "Salvar e enviar convite"
  const singleShift = shifts.length === 1 ? shifts[0] : null

  return (
    <form
      noValidate
      aria-describedby={message ? ids.message : undefined}
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        if (isProfessional && step === "user") goToProfessional()
        else submit()
      }}
    >
      <DialogHeader
        closeDisabled={pending}
        leading={
          values.name.trim() ? (
            <Avatar name={values.name} size="lg" className="text-[17px] ring-0" />
          ) : (
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-a3 text-white">
              <UserIcon className="size-5" />
            </span>
          )
        }
      >
        <DialogTitle>{editing ? "Editar usuário" : "Novo usuário"}</DialogTitle>
        <DialogDescription>
          {editing ? "Dados de acesso e perfil do usuário." : "Cadastro de usuário no sistema."}
        </DialogDescription>
      </DialogHeader>

      <nav aria-label="Etapas do cadastro" className="shrink-0 border-b border-border px-6.5">
        <ol className="flex gap-6.5">
          <StepButton icon={Lock} label="Usuário e acesso" current={step === "user"} onSelect={() => setStep("user")} />
          {isProfessional && (
            <StepButton
              icon={UserIcon}
              label="Profissional"
              current={step === "professional"}
              onSelect={goToProfessional}
            />
          )}
        </ol>
      </nav>

      <DialogBody>
        {step === "user" ? (
          <>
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

            <Field className="gap-1.75">
              <FieldLabel htmlFor={ids.email} required>
                E-mail
              </FieldLabel>
              <Input
                id={ids.email}
                type="email"
                autoComplete="off"
                required
                aria-required
                icon={<Mail />}
                trailing={emailOk ? <CircleCheck aria-label="E-mail válido" className="text-green" /> : undefined}
                value={values.email}
                onChange={(event) => update("email", event.target.value)}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={ids.emailHelp}
                className={cn(emailOk && "border-green")}
              />
              {errors.email ? (
                <FieldError id={ids.emailHelp}>{errors.email}</FieldError>
              ) : (
                <FieldDescription id={ids.emailHelp}>
                  E-mail obrigatório e único: não é possível usar um e-mail já cadastrado.
                </FieldDescription>
              )}
            </Field>

            <fieldset
              aria-required
              aria-invalid={errors.role ? true : undefined}
              aria-describedby={errors.role || editing ? ids.roleHelp : undefined}
              className="flex flex-col gap-1.75"
            >
              <legend className="mb-1.75 flex items-center gap-1.5 text-[13px] leading-none font-semibold text-ink">
                Perfil de acesso
                <span aria-hidden className="text-st-cancel">*</span>
              </legend>
              <div className="flex flex-col gap-2.5">
                {ROLE_OPTIONS.map((option) => (
                  <RoleCard
                    key={option.value}
                    {...option}
                    id={`${ids.role}-${option.value}`}
                    name={ids.role}
                    checked={values.role === option.value}
                    // A API não permite trocar o perfil de um usuário existente.
                    disabled={editing && values.role !== option.value}
                    onSelect={() => update("role", option.value)}
                  />
                ))}
              </div>
              {errors.role ? (
                <FieldError id={ids.roleHelp}>{errors.role}</FieldError>
              ) : (
                editing && (
                  <FieldDescription id={ids.roleHelp}>
                    O perfil de acesso não pode ser alterado depois do cadastro.
                  </FieldDescription>
                )
              )}
            </fieldset>

            {!editing && (
              <Note icon={Send}>
                {isProfessional
                  ? "O perfil Profissional exige especialidades e dias de atendimento, informados na aba Profissional."
                  : "Ao salvar, um link de definição de senha é enviado ao e-mail informado. A senha é definida pelo próprio usuário no primeiro acesso."}
              </Note>
            )}
          </>
        ) : (
          <>
            <Field className="gap-2.25">
              <FieldLabel htmlFor={ids.specialties} required>
                Especialidades
              </FieldLabel>
              <SpecialtySelect
                id={ids.specialties}
                specialties={options}
                value={values.specialtyIds}
                onValueChange={(next) => update("specialtyIds", next)}
                invalid={Boolean(errors.specialtyIds)}
                describedBy={ids.specialtiesHelp}
              />
              {errors.specialtyIds ? (
                <FieldError id={ids.specialtiesHelp}>{errors.specialtyIds}</FieldError>
              ) : (
                <FieldDescription id={ids.specialtiesHelp}>
                  {options.length === 0
                    ? "Nenhuma especialidade cadastrada. Cadastre em Especialidades antes de continuar."
                    : "Selecione uma ou mais especialidades."}
                </FieldDescription>
              )}
            </Field>

            <fieldset
              aria-required
              aria-invalid={errors.workDays ? true : undefined}
              aria-describedby={ids.daysHelp}
              className="flex flex-col gap-1.75"
            >
              <legend className="mb-1.75 flex items-center gap-1.5 text-[13px] leading-none font-semibold text-ink">
                Dias de atendimento
                <span aria-hidden className="text-st-cancel">*</span>
              </legend>
              <div className="grid grid-cols-7 gap-1.75">
                {WEEK_DAYS.map((day) => (
                  <DayToggle
                    key={day}
                    id={`${ids.days}-${day}`}
                    day={day}
                    pressed={values.workDays.includes(day)}
                    onToggle={(pressed) =>
                      update(
                        "workDays",
                        pressed
                          ? WEEK_DAYS.filter((d) => d === day || values.workDays.includes(d))
                          : values.workDays.filter((d) => d !== day)
                      )
                    }
                  />
                ))}
              </div>
              {errors.workDays ? (
                <FieldError id={ids.daysHelp}>{errors.workDays}</FieldError>
              ) : (
                <FieldDescription id={ids.daysHelp}>
                  As faixas de horário são informadas em Minha Jornada de Trabalho.
                </FieldDescription>
              )}
            </fieldset>

            {singleShift ? (
              // Com um único turno ele é usado direto; só informamos qual.
              <p className="flex items-center gap-2 text-xs text-subtle">
                <Clock aria-hidden className="size-3.5 shrink-0" />
                Turno padrão: {singleShift.name} · {singleShift.startTime}–{singleShift.endTime}
              </p>
            ) : (
              <Field className="gap-1.75">
                <FieldLabel htmlFor={ids.shift} required>
                  Turno padrão
                </FieldLabel>
                <select
                  id={ids.shift}
                  required
                  aria-required
                  value={values.defaultShiftId ?? ""}
                  onChange={(event) => update("defaultShiftId", event.target.value || null)}
                  aria-invalid={errors.defaultShiftId ? true : undefined}
                  aria-describedby={ids.shiftHelp}
                  className="h-10.5 w-full rounded-sm border border-input bg-surface px-3.25 text-sm text-ink shadow-sm outline-none focus-visible:border-green focus-visible:ring-3 focus-visible:ring-green/15 aria-invalid:border-st-cancel"
                >
                  <option value="">
                    {shifts.length === 0 ? "Nenhum turno padrão cadastrado" : "Selecione o turno"}
                  </option>
                  {shifts.map((shift) => (
                    <option key={shift.id} value={shift.id}>
                      {shift.name} · {shift.startTime}–{shift.endTime}
                    </option>
                  ))}
                </select>
                {errors.defaultShiftId ? (
                  <FieldError id={ids.shiftHelp}>{errors.defaultShiftId}</FieldError>
                ) : (
                  <FieldDescription id={ids.shiftHelp}>
                    Horário dos novos dias de atendimento até o profissional informar o seu.
                  </FieldDescription>
                )}
              </Field>
            )}
          </>
        )}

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

      <DialogFooter>
        <span className="mr-auto text-xs text-subtle">{footerLabel}</span>
        {step === "professional" ? (
          <Button type="button" variant="outline" onClick={() => setStep("user")} disabled={pending}>
            Voltar
          </Button>
        ) : (
          <DialogClose render={<Button type="button" variant="outline" />} disabled={pending}>
            Cancelar
          </DialogClose>
        )}
        {/* Ícones como no protótipo: ✓ na etapa 1 e → ao salvar na etapa 2. */}
        <Button type="submit" disabled={pending}>
          {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : step === "user" && <Check aria-hidden />}
          {isProfessional && step === "user" ? "Próximo: profissional" : saveLabel}
          {step === "professional" && !pending && <ArrowRight aria-hidden />}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** Indicador de etapa clicável (padrão "stepper", não abas). */
function StepButton({
  icon: Icon,
  label,
  current,
  onSelect,
}: {
  icon: LucideIcon
  label: string
  current: boolean
  onSelect: () => void
}) {
  return (
    <li>
      <button
        type="button"
        aria-current={current ? "step" : undefined}
        onClick={onSelect}
        className={cn(
          "-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-1 pb-3.25 text-[13.5px] font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/25 [&_svg]:size-4",
          current ? "border-green text-green" : "border-transparent text-subtle hover:text-ink"
        )}
      >
        <Icon aria-hidden />
        {label}
      </button>
    </li>
  )
}

/** Card de perfil: um radio nativo (setas do teclado funcionam) com visual de card. */
function RoleCard({
  id,
  name,
  label,
  description,
  icon: Icon,
  checked,
  disabled,
  onSelect,
}: {
  id: string
  name: string
  label: string
  description: string
  icon: LucideIcon
  checked: boolean
  disabled?: boolean
  onSelect: () => void
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-3.25 py-3 text-left transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/25 has-disabled:cursor-not-allowed has-disabled:opacity-50",
        checked
          ? "border-[1.5px] border-green bg-green-tint"
          : "border border-border bg-surface hover:border-green-border"
      )}
    >
      <input
        id={id}
        type="radio"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
        className="sr-only"
      />
      <Icon aria-hidden className={cn("mt-px size-4.5 shrink-0", checked ? "text-green-d" : "text-subtle")} />
      <span className="flex flex-col gap-0.5">
        <span className={cn("text-[13px]", checked ? "font-bold text-green-d" : "font-semibold text-ink")}>
          {label}
        </span>
        <span className={cn("text-[11.5px] leading-[1.35]", checked ? "text-green" : "text-subtle")}>
          {description}
        </span>
      </span>
    </label>
  )
}

function DayToggle({
  id,
  day,
  pressed,
  onToggle,
}: {
  id: string
  day: WeekDay
  pressed: boolean
  onToggle: (pressed: boolean) => void
}) {
  return (
    <button
      id={id}
      type="button"
      aria-pressed={pressed}
      onClick={() => onToggle(!pressed)}
      className={cn(
        "cursor-pointer rounded-[9px] border py-2.25 text-[12.5px] font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/25",
        pressed
          ? "border-green bg-green text-white hover:bg-green-d"
          : "border-border bg-surface text-subtle-2 hover:border-green-border hover:text-ink"
      )}
    >
      {WEEK_DAY_SHORT_LABELS[day]}
    </button>
  )
}

function Note({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2.5 rounded-lg bg-green-tint px-3.5 py-3 text-xs leading-[1.45] text-green-d">
      <Icon aria-hidden className="mt-px size-4.25 shrink-0" />
      {children}
    </p>
  )
}

export { UserFormDialog }
