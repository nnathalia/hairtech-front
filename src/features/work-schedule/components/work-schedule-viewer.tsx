"use client"

import * as React from "react"
import { ChevronRight } from "lucide-react"

import type { UserRole } from "@/features/auth"
import type { Professional } from "@/features/professionals"
import { TimeRangeChip } from "@/shared/components/time-range-list-editor"
import { Avatar } from "@/shared/components/ui/avatar"
import { cn } from "@/shared/utils/cn"

import { buildWeek } from "../utils/week"
import { DefaultShiftTag, ScheduleCardHeader, ScheduleNote, ScheduleRow } from "./schedule-parts"

type WorkScheduleViewerProps = {
  professionals: Professional[]
  /** Quem consulta: muda só os textos de apoio; a tela é somente leitura para os dois perfis. */
  viewerRole: Extract<UserRole, "ADMIN" | "RECEPTIONIST">
}

/** Tela 09 · Jornada de trabalho · consulta — RF17 (Administrador e Recepcionista, só leitura). */
function WorkScheduleViewer({ professionals, viewerRole }: WorkScheduleViewerProps) {
  const [selectedId, setSelectedId] = React.useState(professionals[0]?.id)
  const selected = professionals.find((professional) => professional.id === selectedId) ?? professionals[0]
  const isAdmin = viewerRole === "ADMIN"

  if (!selected) {
    return (
      <p className="rounded-lg border border-border bg-surface px-5 py-10 text-center ht-sub">
        {isAdmin
          ? "Nenhum profissional ativo cadastrado. Cadastre profissionais em Usuários."
          : "Nenhum profissional ativo cadastrado. Peça ao Administrador para cadastrar os profissionais."}
      </p>
    )
  }

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <nav
        aria-labelledby="professionals-label"
        className="flex w-full shrink-0 flex-col gap-1 rounded-lg border border-border bg-surface p-2 lg:w-62"
      >
        <p id="professionals-label" className="px-2.5 pt-1.5 pb-1 text-[10.5px] font-semibold tracking-[0.08em] text-subtle uppercase">
          Selecione o profissional
        </p>
        <ul className="flex flex-col gap-0.5">
          {professionals.map((professional) => {
            const active = professional.id === selected.id
            return (
              <li key={professional.id}>
                <button
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => setSelectedId(professional.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.75 rounded-md px-2.5 py-2 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/25",
                    active ? "bg-green-tint" : "hover:bg-canvas"
                  )}
                >
                  <Avatar name={professional.name} className="ring-0" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[13.5px] font-semibold text-ink">{professional.name}</span>
                    <span className="text-xs text-subtle">Profissional</span>
                  </span>
                  {active && <ChevronRight aria-hidden className="size-4 shrink-0 text-green-d" />}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <section
        aria-labelledby="schedule-title"
        className="flex w-full min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-surface"
      >
        <ScheduleCardHeader id="schedule-title" name={selected.name} />
        <div className="flex flex-col px-4 pb-4">
          <div className="flex flex-col">
            {buildWeek(selected.workSchedule).map(({ dayOfWeek, label, day }) => {
              const labelId = `view-${dayOfWeek}`
              return (
                <ScheduleRow key={dayOfWeek} label={label} labelId={labelId} off={!day}>
                  {day && (
                    <ul aria-labelledby={labelId} className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                      {day.timeRanges.map((range) => (
                        <li key={`${range.startTime}-${range.endTime}`}>
                          <TimeRangeChip range={range} />
                        </li>
                      ))}
                      {day.timeRanges.length === 0 && (
                        <li className="text-[13px] text-subtle">Sem faixas: o turno padrão não está configurado.</li>
                      )}
                      {!day.customHours && day.timeRanges.length > 0 && (
                        <li>
                          <DefaultShiftTag />
                        </li>
                      )}
                    </ul>
                  )}
                </ScheduleRow>
              )
            })}
          </div>
          <ScheduleNote>
            {isAdmin
              ? "Somente consulta. Cada profissional informa as próprias faixas; ao Administrador cabe autorizar os dias de atendimento."
              : "Somente consulta, para escolher o profissional do agendamento. As faixas são informadas por cada profissional e os dias de atendimento, autorizados pelo Administrador."}
          </ScheduleNote>
        </div>
      </section>
    </div>
  )
}

export { WorkScheduleViewer }
