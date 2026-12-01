"use client"

import * as React from "react"
import { Combobox } from "@base-ui/react/combobox"
import { Check, ChevronDown, Search, X } from "lucide-react"

import { cn } from "@/shared/utils/cn"

import type { UserSpecialty } from "../types/user"

type SpecialtySelectProps = {
  id: string
  specialties: UserSpecialty[]
  value: string[]
  onValueChange: (ids: string[]) => void
  invalid?: boolean
  describedBy?: string
}

/**
 * Busca com seleção múltipla; as escolhidas aparecem como chips removíveis
 * abaixo do campo (tela 06b).
 */
function SpecialtySelect({
  id,
  specialties,
  value,
  onValueChange,
  invalid,
  describedBy,
}: SpecialtySelectProps) {
  const items = React.useMemo(
    () =>
      Combobox.createItems(specialties, {
        getValue: (specialty) => specialty.id,
        getLabel: (specialty) => specialty.name,
      }),
    [specialties]
  )
  const nameById = React.useMemo(
    () => new Map(specialties.map((specialty) => [specialty.id, specialty.name])),
    [specialties]
  )

  return (
    <Combobox.Root items={items} multiple value={value} onValueChange={onValueChange}>
      <Combobox.InputGroup
        aria-invalid={invalid || undefined}
        className="flex h-10.5 w-full items-center gap-2.5 rounded-sm border border-input bg-surface px-3.25 shadow-sm transition-[border-color,box-shadow] focus-within:border-green focus-within:ring-3 focus-within:ring-green/15 aria-invalid:border-st-cancel aria-invalid:ring-3 aria-invalid:ring-st-cancel/12"
      >
        <Search aria-hidden className="size-4 shrink-0 text-subtle-2" />
        <Combobox.Input
          id={id}
          aria-describedby={describedBy}
          placeholder="Buscar e selecionar especialidade…"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-subtle-2"
        />
        <Combobox.Trigger
          aria-label="Ver especialidades"
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-subtle-2 hover:text-ink"
        >
          <ChevronDown aria-hidden className="size-4" />
        </Combobox.Trigger>
      </Combobox.InputGroup>

      {value.length > 0 && (
        <Combobox.Chips aria-label="Especialidades selecionadas" className="flex flex-wrap gap-2">
          {value.map((specialtyId) => {
            const name = nameById.get(specialtyId) ?? "Especialidade"
            return (
              <Combobox.Chip
                key={specialtyId}
                aria-label={name}
                className="flex h-7.5 items-center gap-1.75 rounded-full border border-green-border bg-green-tint pr-1.5 pl-3 text-[13px] font-semibold text-green-d outline-none focus-within:ring-3 focus-within:ring-ring/25"
              >
                {name}
                <Combobox.ChipRemove
                  aria-label={`Remover ${name}`}
                  className="flex size-4.5 cursor-pointer items-center justify-center rounded-full bg-green/12 text-green-d hover:bg-green/25"
                >
                  <X aria-hidden className="size-2.75" />
                </Combobox.ChipRemove>
              </Combobox.Chip>
            )
          })}
        </Combobox.Chips>
      )}

      <Combobox.Portal>
        <Combobox.Positioner className="z-50 outline-none" sideOffset={4}>
          <Combobox.Popup className="max-h-[min(var(--available-height),16rem)] w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-lg border border-border bg-surface p-1 shadow-md transition-[scale,opacity] duration-100 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
            <Combobox.Empty>
              <p className="px-3 py-2 ht-sub">Nenhuma especialidade encontrada.</p>
            </Combobox.Empty>
            <Combobox.List>
              {(specialty: UserSpecialty) => (
                <Combobox.Item
                  key={specialty.id}
                  value={specialty.id}
                  className={cn(
                    "grid cursor-pointer grid-cols-[1rem_1fr] items-center gap-2 rounded-sm py-2 pr-3 pl-2 text-[13px] text-ink outline-none select-none",
                    "data-highlighted:bg-green-tint data-highlighted:text-green-d"
                  )}
                >
                  <Combobox.ItemIndicator className="col-start-1 text-green">
                    <Check className="size-3.5" />
                  </Combobox.ItemIndicator>
                  <span className="col-start-2">{specialty.name}</span>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

export { SpecialtySelect }
