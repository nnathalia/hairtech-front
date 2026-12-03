"use client"

import * as React from "react"
import { Combobox } from "@base-ui/react/combobox"
import { Menu } from "@base-ui/react/menu"
import { Check, ChevronDown, Search } from "lucide-react"

import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"

/**
 * Filtro em pílula ("Perfil: Todos ▾") que abre um menu de opção única.
 * O rótulo mostra a opção escolhida. A lista rola quando passa da altura
 * máxima; com muitas opções (ou `searchable`), ganha um campo de busca no topo.
 */
type FilterOption<T extends string> = { value: T; label: string }

type FilterMenuProps<T extends string> = {
  /** Nome do filtro, exibido antes do valor ("Perfil"). */
  label: string
  icon?: React.ReactNode
  value: T
  options: FilterOption<T>[]
  onValueChange: (value: T) => void
  /** Campo de busca no topo da lista. Padrão: ligado a partir de 8 opções. */
  searchable?: boolean
  /** Texto de exemplo da busca. Padrão: "Buscar…". */
  searchPlaceholder?: string
  /** Mostra o nome do filtro antes do valor. Sem ele, o gatilho exibe só a opção ("Serviço ▾"). */
  showLabel?: boolean
  className?: string
}

/** A partir de quantas opções a busca aparece sozinha. */
const SEARCH_THRESHOLD = 8

const triggerClassName =
  "inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.75 rounded-full border border-border bg-surface px-3.25 text-[13px] font-medium whitespace-nowrap text-ink transition-colors outline-none hover:border-green-border hover:bg-green-tint focus-visible:ring-3 focus-visible:ring-ring/25 data-popup-open:border-green-border data-popup-open:bg-green-tint [&_svg]:shrink-0"

const popupClassName =
  "flex max-h-(--available-height) min-w-44 origin-(--transform-origin) flex-col rounded-lg border border-border bg-surface p-1 shadow-md outline-none transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0"

/** Lista com rolagem própria: no máximo ~8 opções visíveis. */
const listClassName = cn("max-h-72 overscroll-contain", SCROLL_AREA_CLASS)

const itemClassName =
  "grid cursor-pointer grid-cols-[1rem_1fr] items-center gap-2 rounded-sm py-2 pr-3 pl-2 text-[13px] text-ink outline-none select-none data-highlighted:bg-green-tint data-highlighted:text-green-d"

/** Remove acentos e caixa para a busca ("olivia" encontra "Olívia"). */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()
}

function FilterMenu<T extends string>({
  label,
  icon,
  value,
  options,
  onValueChange,
  searchable = options.length > SEARCH_THRESHOLD,
  searchPlaceholder = "Buscar…",
  showLabel = true,
  className,
}: FilterMenuProps<T>) {
  const selected = options.find((option) => option.value === value)

  const trigger = (
    <>
      {icon && <span aria-hidden className="text-subtle [&_svg]:size-3.75">{icon}</span>}
      {showLabel ? `${label}: ${selected?.label ?? ""}` : selected?.label}
      <ChevronDown aria-hidden className="size-3.5 text-subtle" />
    </>
  )

  if (searchable) {
    return (
      <Combobox.Root
        items={options}
        value={selected ?? null}
        onValueChange={(next) => next && onValueChange(next.value)}
        isItemEqualToValue={(item, current) => item.value === current.value}
        filter={(item, query) => normalize(item.label).includes(normalize(query))}
        autoHighlight
      >
        <Combobox.Trigger data-slot="filter-menu" aria-label={`${label}: ${selected?.label ?? ""}`} className={cn(triggerClassName, className)}>
          {trigger}
        </Combobox.Trigger>
        <Combobox.Portal>
          <Combobox.Positioner className="z-50 outline-none" sideOffset={6} align="start">
            <Combobox.Popup aria-label={label} className={cn(popupClassName, "w-64")}>
              <div className="relative shrink-0 p-1 pb-1.5">
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-3.75 -translate-y-1/2 text-subtle-2" />
                <Combobox.Input
                  placeholder={searchPlaceholder}
                  aria-label={`Buscar ${label.toLowerCase()}`}
                  className="h-9 w-full rounded-sm border border-border bg-surface pr-2.5 pl-8 text-[13px] text-ink outline-none placeholder:text-subtle-2 focus-visible:border-green focus-visible:ring-3 focus-visible:ring-green/15"
                />
              </div>
              <Combobox.Empty className="px-3 py-2.5 text-[13px] text-subtle empty:hidden">
                Nenhuma opção encontrada.
              </Combobox.Empty>
              <Combobox.List className={cn(listClassName, "empty:hidden")}>
                {(option: FilterOption<T>) => (
                  <Combobox.Item key={option.value} value={option} className={itemClassName}>
                    <Combobox.ItemIndicator className="col-start-1 text-green">
                      <Check className="size-3.5" />
                    </Combobox.ItemIndicator>
                    <span className="col-start-2 truncate">{option.label}</span>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    )
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        data-slot="filter-menu"
        aria-label={showLabel ? undefined : `${label}: ${selected?.label ?? ""}`}
        className={cn(triggerClassName, className)}
      >
        {trigger}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={6} align="start">
          <Menu.Popup className={popupClassName}>
            <Menu.RadioGroup
              value={value}
              onValueChange={(next) => onValueChange(next as T)}
              className={listClassName}
            >
              {options.map((option) => (
                <Menu.RadioItem key={option.value} value={option.value} closeOnClick className={itemClassName}>
                  <Menu.RadioItemIndicator className="col-start-1 text-green">
                    <Check className="size-3.5" />
                  </Menu.RadioItemIndicator>
                  <span className="col-start-2">{option.label}</span>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

export { FilterMenu, type FilterOption }
