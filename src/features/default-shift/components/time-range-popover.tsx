"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"

import { Button } from "@/shared/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"

import type { TimeRange } from "../types/default-shift"
import { validateRange } from "../utils/time-ranges"

type TimeRangePopoverProps = {
  /** Elemento que abre o popover (renderizado como `Popover.Trigger`). */
  trigger: React.ReactElement
  /** Faixa em edição; sem ela, o popover cria uma nova. */
  range?: TimeRange
  /** Faixa sugerida ao criar (ex.: logo depois da última). */
  suggestion?: TimeRange
  /** Confere a faixa contra as outras; devolve a mensagem de erro ou `null`. */
  check?: (range: TimeRange) => string | null
  onSubmit: (range: TimeRange) => void
}

/** Popover com início e fim de uma faixa, para adicionar ou editar. */
function TimeRangePopover({ trigger, range, suggestion, check, onSubmit }: TimeRangePopoverProps) {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<TimeRange>(range ?? suggestion ?? { startTime: "", endTime: "" })
  const [error, setError] = React.useState<string | null>(null)
  const id = React.useId()

  function handleOpenChange(next: boolean) {
    if (next) {
      setDraft(range ?? suggestion ?? { startTime: "", endTime: "" })
      setError(null)
    }
    setOpen(next)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const problem = validateRange(draft) ?? check?.(draft) ?? null
    if (problem) {
      setError(problem)
      return
    }
    onSubmit(draft)
    setOpen(false)
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger render={trigger} />
      <Popover.Portal>
        <Popover.Positioner className="z-50 outline-none" sideOffset={6} align="start">
          <Popover.Popup className="w-64 origin-(--transform-origin) rounded-lg border border-border bg-surface p-3.5 shadow-md outline-none transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
            <Popover.Title className="mb-3 text-[13px] font-semibold text-ink">
              {range ? "Editar faixa" : "Nova faixa"}
            </Popover.Title>
            <form onSubmit={submit} noValidate className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2.5">
                <Field className="gap-1.5">
                  <FieldLabel htmlFor={`${id}-start`} className="text-[12.5px] font-medium">
                    Início
                  </FieldLabel>
                  <Input
                    id={`${id}-start`}
                    type="time"
                    required
                    value={draft.startTime}
                    onChange={(event) => setDraft((current) => ({ ...current, startTime: event.target.value }))}
                    aria-invalid={error ? true : undefined}
                    className="h-10 px-2.5"
                  />
                </Field>
                <Field className="gap-1.5">
                  <FieldLabel htmlFor={`${id}-end`} className="text-[12.5px] font-medium">
                    Fim
                  </FieldLabel>
                  <Input
                    id={`${id}-end`}
                    type="time"
                    required
                    value={draft.endTime}
                    onChange={(event) => setDraft((current) => ({ ...current, endTime: event.target.value }))}
                    aria-invalid={error ? true : undefined}
                    className="h-10 px-2.5"
                  />
                </Field>
              </div>
              {error && <FieldError>{error}</FieldError>}
              <Button type="submit" size="sm">
                {range ? "Atualizar faixa" : "Adicionar faixa"}
              </Button>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

export { TimeRangePopover }
