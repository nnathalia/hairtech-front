import { Info } from "lucide-react"

import { Avatar } from "@/shared/components/ui/avatar"
import { cn } from "@/shared/utils/cn"

/** Cabeçalho do cartão da jornada: avatar, nome e, opcionalmente, a ação de salvar. */
function ScheduleCardHeader({ id, name, action }: { id: string; name: string; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3.5">
      <Avatar name={name} className="ring-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <h2 id={id} className="truncate text-[15px] font-semibold text-ink">
          {name}
        </h2>
        <p className="text-xs text-subtle">Profissional · Jornada semanal</p>
      </div>
      {action}
    </header>
  )
}

type ScheduleRowProps = {
  label: string
  labelId: string
  /** Dia não autorizado pelo Administrador. */
  off?: boolean
  children: React.ReactNode
}

/** Uma linha da semana: o nome do dia e as faixas (ou "Folga"). */
function ScheduleRow({ label, labelId, off = false, children }: ScheduleRowProps) {
  return (
    <div className="flex min-h-14.5 flex-wrap items-center gap-4 border-b border-divider py-3 last:border-0">
      <span
        id={labelId}
        className={cn("w-17 shrink-0 text-[13.5px]", off ? "text-subtle-2" : "font-semibold text-ink")}
      >
        {label}
      </span>
      {off ? <span className="text-[13px] text-subtle italic">Folga</span> : children}
    </div>
  )
}

/** Indica que o dia segue o turno padrão do estabelecimento. */
function DefaultShiftTag() {
  return <span className="text-xs text-subtle-2">Turno padrão</span>
}

/** Nota verde no fim do cartão. */
function ScheduleNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3.5 flex items-center gap-2.5 rounded-lg bg-green-tint px-3.5 py-2.75 text-xs text-green-d">
      <Info aria-hidden className="size-4 shrink-0" />
      {children}
    </p>
  )
}

export { DefaultShiftTag, ScheduleCardHeader, ScheduleNote, ScheduleRow }
