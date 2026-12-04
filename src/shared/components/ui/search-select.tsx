"use client"

import * as React from "react"
import { Combobox } from "@base-ui/react/combobox"
import { Check, ChevronDown, Search } from "lucide-react"

import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"
import { includesFolded } from "@/shared/utils/text"

type SearchSelectOption = {
  id: string
  name: string
  /** Detalhe discreto depois do nome, na lista e no campo (ex.: "120 min · R$ 220,00"). */
  description?: string
}

type SearchSelectProps = {
  id: string
  options: SearchSelectOption[]
  /** Id da opção escolhida; `""` quando nenhuma. */
  value: string
  onValueChange: (id: string) => void
  placeholder?: string
  /** Nome do campo, para o botão que abre a lista ("Ver categorias"). */
  listLabel: string
  /** Texto quando a busca não encontra nada (ou não há opções). */
  emptyMessage?: string
  invalid?: boolean
  describedBy?: string
  disabled?: boolean
  /**
   * Elemento à esquerda (ex.: avatar). Recebe a opção escolhida, ou `null`
   * sem escolha; sem ele, aparece a lupa.
   */
  leading?: (option: SearchSelectOption | null) => React.ReactNode
}

/**
 * Campo com busca e seleção de uma opção (ex.: Categoria e Especialidade do
 * cadastro de serviço, tela 16). Digitar filtra a lista ignorando acentos; a
 * opção escolhida aparece no próprio campo.
 */
function SearchSelect({
  id,
  options,
  value,
  onValueChange,
  placeholder = "Buscar e selecionar…",
  listLabel,
  emptyMessage = "Nenhuma opção encontrada.",
  invalid,
  describedBy,
  disabled,
  leading,
}: SearchSelectProps) {
  const selected = options.find((option) => option.id === value) ?? null
  const items = React.useMemo(
    () =>
      Combobox.createItems(options, {
        getValue: (option) => option.id,
        getLabel: (option) => option.name,
      }),
    [options]
  )

  return (
    // O Root renderiza um input oculto ao lado do campo: a div evita que ele conte no `gap` do Field.
    <div className="w-full">
      <Combobox.Root
        items={items}
        value={value || null}
        onValueChange={(next) => onValueChange(next ?? "")}
        filter={(option: SearchSelectOption, query) => includesFolded(option.name, query)}
        autoHighlight
        disabled={disabled}
      >
        <Combobox.InputGroup
          aria-invalid={invalid || undefined}
          className="flex h-10.5 w-full items-center gap-2.5 rounded-lg border border-input bg-surface px-3.25 shadow-sm transition-[border-color,box-shadow] focus-within:border-green focus-within:ring-3 focus-within:ring-green/15 aria-invalid:border-st-cancel aria-invalid:ring-3 aria-invalid:ring-st-cancel/12 data-disabled:cursor-not-allowed data-disabled:bg-muted"
        >
          {leading?.(selected) ?? <Search aria-hidden className="size-4 shrink-0 text-subtle-2" />}
          <Combobox.Input
            id={id}
            // É uma busca na lista: sem sugestões do navegador por cima das opções.
            autoComplete="off"
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            placeholder={placeholder}
            className="h-full min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none placeholder:font-normal placeholder:text-subtle-2 disabled:cursor-not-allowed"
          />
          {selected?.description && (
            <span aria-hidden className="shrink-0 truncate text-xs text-subtle-2">
              {selected.description}
            </span>
          )}
          <Combobox.Trigger
            aria-label={listLabel}
            className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-subtle-2 hover:text-ink disabled:cursor-not-allowed"
          >
            <ChevronDown aria-hidden className="size-4" />
          </Combobox.Trigger>
        </Combobox.InputGroup>

        <Combobox.Portal>
          <Combobox.Positioner className="z-50 outline-none" sideOffset={4}>
            <Combobox.Popup
              className={cn(
                "max-h-[min(var(--available-height),16rem)] w-(--anchor-width) origin-(--transform-origin) overscroll-contain rounded-lg border border-border bg-surface p-1 shadow-md transition-[scale,opacity] duration-100 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0",
                SCROLL_AREA_CLASS
              )}
            >
              <Combobox.Empty className="empty:hidden">
                <p className="px-3 py-2 ht-sub">{emptyMessage}</p>
              </Combobox.Empty>
              <Combobox.List>
                {(option: SearchSelectOption) => (
                  <Combobox.Item
                    key={option.id}
                    value={option.id}
                    className="grid cursor-pointer grid-cols-[1rem_1fr] items-center gap-2 rounded-sm py-2 pr-3 pl-2 text-[13px] text-ink outline-none select-none data-highlighted:bg-green-tint data-highlighted:text-green-d"
                  >
                    <Combobox.ItemIndicator className="col-start-1 text-green">
                      <Check className="size-3.5" />
                    </Combobox.ItemIndicator>
                    <span className="col-start-2 flex min-w-0 items-center gap-2">
                      <span className="truncate">{option.name}</span>
                      {option.description && (
                        <span className="ml-auto shrink-0 text-xs text-subtle-2">{option.description}</span>
                      )}
                    </span>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  )
}

export { SearchSelect, type SearchSelectOption }
