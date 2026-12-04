"use client"

import { CalendarDays, ChevronLeft, ChevronRight, Filter } from "lucide-react"

import { Avatar } from "@/shared/components/ui/avatar"
import { Button } from "@/shared/components/ui/button"
import { FilterMenu, type FilterOption } from "@/shared/components/ui/filter-menu"
import { cn } from "@/shared/utils/cn"

import type { AgendaFilters, AgendaProfessional } from "../types/appointment"
import { formatDateRange, formatLongDay, isoWeek, relativeDayLabel, weekDates } from "../utils/agenda-date"
import { DEFAULT_AGENDA_VIEW } from "../utils/agenda-filters"

type AgendaToolbarProps = {
  filters: AgendaFilters
  today: string
  /** Agendamentos no período mostrado (para o subtítulo do dia). */
  count: number
  professionals: AgendaProfessional[]
  /** Profissional da semana (o filtro, ou o primeiro quando está em "Todos"). */
  weekProfessionalId: string | null
  /** O Profissional só vê a própria agenda: sem filtro de profissional. */
  showProfessionalFilter: boolean
  onChange: (changes: Partial<AgendaFilters>) => void
  onShift: (direction: 1 | -1) => void
}

/** Barra da agenda: navegação entre dias/semanas, filtro de profissional e modos de visualização (telas 22 a 24). */
function AgendaToolbar({
  filters,
  today,
  count,
  professionals,
  weekProfessionalId,
  showProfessionalFilter,
  onChange,
  onShift,
}: AgendaToolbarProps) {
  const week = filters.view === "semana"
  const days = weekDates(filters.date)
  const { week: weekNumber, year } = isoWeek(filters.date)
  const relative = relativeDayLabel(filters.date, today)
  const isCurrent = week ? days.includes(today) : filters.date === today

  const title = week ? formatDateRange(days[0], days[5]) : formatLongDay(filters.date)
  const subtitle = week
    ? `Semana ${weekNumber} · ${year}`
    : [relative, `${count} ${count === 1 ? "agendamento" : "agendamentos"}`].filter(Boolean).join(" · ")

  const dayOptions: FilterOption<string>[] = [
    { value: "ALL", label: "Todos" },
    ...professionals.map(({ id, name }) => ({ value: id, label: name })),
  ]
  const weekProfessional = professionals.find((professional) => professional.id === weekProfessionalId)

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon-sm" aria-label={week ? "Semana anterior" : "Dia anterior"} onClick={() => onShift(-1)}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label={week ? "Próxima semana" : "Próximo dia"} onClick={() => onShift(1)}>
          <ChevronRight />
        </Button>
      </div>

      <div className="flex min-w-0 flex-col">
        <h2 aria-live="polite" className="truncate font-heading text-[19px] leading-tight font-bold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        <p className="text-xs text-subtle">{subtitle}</p>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="rounded-full"
        disabled={isCurrent}
        onClick={() => onChange({ date: today })}
      >
        <CalendarDays aria-hidden />
        {week ? "Esta semana" : "Hoje"}
      </Button>

      <div className="ml-auto flex flex-wrap items-center gap-2.5">
        {showProfessionalFilter &&
          (week ? (
            professionals.length > 0 && (
              <FilterMenu
                label="Profissional"
                showLabel={false}
                searchPlaceholder="Buscar profissional…"
                icon={weekProfessional && <Avatar name={weekProfessional.name} className="size-5 text-[8px] ring-0" />}
                value={weekProfessionalId ?? ""}
                options={professionals.map(({ id, name }) => ({ value: id, label: name }))}
                onValueChange={(professionalId) => onChange({ professionalId })}
                className="h-9 pl-1.5 font-semibold"
              />
            )
          ) : (
            <FilterMenu
              label="Profissional"
              searchPlaceholder="Buscar profissional…"
              icon={<Filter />}
              value={dayOptions.some((option) => option.value === filters.professionalId) ? filters.professionalId : "ALL"}
              options={dayOptions}
              onValueChange={(professionalId) => onChange({ professionalId })}
              className="h-9"
            />
          ))}

        {!week && (
          <Segmented
            label="Visualização do dia"
            value={filters.view}
            options={[
              { value: "colunas", label: "Colunas" },
              { value: "linha", label: "Linha do tempo" },
            ]}
            onChange={(view) => onChange({ view })}
          />
        )}

        <Segmented
          label="Período"
          value={week ? "semana" : "dia"}
          options={[
            { value: "dia", label: "Dia" },
            { value: "semana", label: "Semana" },
          ]}
          onChange={(period) => onChange({ view: period === "semana" ? "semana" : DEFAULT_AGENDA_VIEW })}
        />
      </div>
    </div>
  )
}

type SegmentedProps<T extends string> = {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

/** Botões de opção única lado a lado ("Colunas | Linha do tempo", "Dia | Semana"). */
function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex h-9 items-center rounded-sm border border-border bg-muted p-0.75">
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => !active && onChange(option.value)}
            className={cn(
              "h-full cursor-pointer rounded-[5px] px-3 text-[13px] whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/25",
              active ? "bg-surface font-semibold text-green shadow-sm" : "font-medium text-subtle hover:text-ink"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export { AgendaToolbar }
