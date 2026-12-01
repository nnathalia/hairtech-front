"use client"

import * as React from "react"
import { Menu } from "@base-ui/react/menu"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "@/shared/utils/cn"

/**
 * Filtro em pílula ("Perfil: Todos ▾") que abre um menu de opção única.
 * O rótulo mostra a opção escolhida.
 */
type FilterOption<T extends string> = { value: T; label: string }

type FilterMenuProps<T extends string> = {
  /** Nome do filtro, exibido antes do valor ("Perfil"). */
  label: string
  icon?: React.ReactNode
  value: T
  options: FilterOption<T>[]
  onValueChange: (value: T) => void
  className?: string
}

function FilterMenu<T extends string>({
  label,
  icon,
  value,
  options,
  onValueChange,
  className,
}: FilterMenuProps<T>) {
  const selected = options.find((option) => option.value === value)

  return (
    <Menu.Root>
      <Menu.Trigger
        data-slot="filter-menu"
        className={cn(
          "inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.75 rounded-full border border-border bg-surface px-3.25 text-[13px] font-medium whitespace-nowrap text-ink transition-colors outline-none hover:border-green-border hover:bg-green-tint focus-visible:ring-3 focus-visible:ring-ring/25 data-popup-open:border-green-border data-popup-open:bg-green-tint [&_svg]:shrink-0",
          className
        )}
      >
        {icon && <span aria-hidden className="text-subtle [&_svg]:size-3.75">{icon}</span>}
        {label}: {selected?.label}
        <ChevronDown aria-hidden className="size-3.5 text-subtle" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-50 outline-none" sideOffset={6} align="start">
          <Menu.Popup className="min-w-44 origin-(--transform-origin) rounded-lg border border-border bg-surface p-1 shadow-md outline-none transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
            <Menu.RadioGroup
              value={value}
              onValueChange={(next) => onValueChange(next as T)}
            >
              {options.map((option) => (
                <Menu.RadioItem
                  key={option.value}
                  value={option.value}
                  closeOnClick
                  className="grid cursor-pointer grid-cols-[1rem_1fr] items-center gap-2 rounded-sm py-2 pr-3 pl-2 text-[13px] text-ink outline-none select-none data-highlighted:bg-green-tint data-highlighted:text-green-d"
                >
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
