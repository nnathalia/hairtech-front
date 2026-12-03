"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowUpRight, CalendarClock, FileText, History, MessageSquare, User } from "lucide-react"

import { Avatar } from "@/shared/components/ui/avatar"
import { Badge } from "@/shared/components/ui/badge"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet"

import type { AuditLog } from "../types/audit-log"
import { actionLabel, ModuleIcon, recordHref } from "../utils/catalog"
import { authorName, authorRole, formatDateTimeLong } from "../utils/format"

type AuditEventSheetProps = {
  log: AuditLog | null
  onClose: () => void
  /** Endereço da auditoria filtrada pelo registro; sem ele, o atalho não aparece. */
  historyHref?: (targetId: string) => string
}

/** Tela 31b · Auditoria · detalhe do evento — RF30. Somente leitura: registros não mudam. */
function AuditEventSheet({ log, onClose, historyHref }: AuditEventSheetProps) {
  // Mantém o último evento enquanto o painel anima ao fechar.
  const [shown, setShown] = React.useState(log)
  if (log && log !== shown) setShown(log)

  return (
    <Sheet open={log !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Detalhes do evento</SheetTitle>
          <SheetDescription className="sr-only">
            Quem fez a operação, em qual módulo e registro, quando e o que mudou.
          </SheetDescription>
        </SheetHeader>
        {shown && <AuditEventDetails log={shown} historyHref={historyHref} />}
      </SheetContent>
    </Sheet>
  )
}

const linkClassName =
  "inline-flex items-center gap-1 rounded-sm text-[12.5px] font-semibold text-green outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/25 [&_svg]:size-3.5"

function AuditEventDetails({ log, historyHref }: { log: AuditLog; historyHref?: (targetId: string) => string }) {
  const name = authorName(log.user)
  const target = log.target ?? null
  const recordLink = recordHref(log.module, log.action, target?.id)

  return (
    <SheetBody>
      <Badge dot className="self-start">
        {actionLabel(log.action)}
      </Badge>
      <p className="mt-3.5 font-heading text-[23px] font-bold tracking-tight text-ink">{log.module}</p>

      <dl className="mt-3.25 flex flex-col">
        <DetailRow icon={<User />} label="Usuário responsável">
          <span className="flex min-w-0 items-center gap-2.25">
            <Avatar name={name} className="size-6.5 text-[9.5px] ring-0" />
            <span className="truncate text-[13.5px] font-semibold text-ink">{name}</span>
            <span className="shrink-0 text-[12.5px] text-subtle">· {authorRole(log.user)}</span>
          </span>
          {log.user.email && log.user.email !== name && (
            <span className="truncate text-[12.5px] text-subtle">{log.user.email}</span>
          )}
        </DetailRow>
        <DetailRow icon={<ModuleIcon module={log.module} />} label="Módulo">
          <span className="text-[13.5px] font-semibold text-ink">{log.module}</span>
        </DetailRow>
        {target && (target.id || target.name) && (
          <DetailRow icon={<FileText />} label="Registro">
            <span className="text-[13.5px] font-semibold wrap-break-word text-ink">
              {target.name ?? (log.action === "Excluir" ? "Registro excluído" : "Sem nome")}
            </span>
            {target.id && (
              <span className="font-mono text-[11.5px] break-all text-subtle">
                <span className="sr-only">ID: </span>
                {target.id}
              </span>
            )}
            {target.id && (recordLink || historyHref) && (
              <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {recordLink && (
                  <Link href={recordLink} className={linkClassName}>
                    Abrir cadastro
                    <ArrowUpRight aria-hidden />
                  </Link>
                )}
                {historyHref && (
                  <Link href={historyHref(target.id)} scroll={false} className={linkClassName}>
                    <History aria-hidden />
                    Ver histórico deste registro
                  </Link>
                )}
              </span>
            )}
          </DetailRow>
        )}
        <DetailRow icon={<CalendarClock />} label="Data e hora">
          <time dateTime={log.createdAt} className="text-[13.5px] font-semibold text-ink">
            {formatDateTimeLong(log.createdAt)}
          </time>
        </DetailRow>
        <DetailRow icon={<MessageSquare />} label="Descrição">
          <span className="text-[13.5px] wrap-break-word text-ink">{log.description}</span>
        </DetailRow>
      </dl>
    </SheetBody>
  )
}

function DetailRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-b border-divider py-3.25">
      <span aria-hidden className="text-subtle [&_svg]:size-4.25">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.75">
        <dt className="text-xs text-subtle">{label}</dt>
        <dd className="flex min-w-0 flex-col gap-0.5">{children}</dd>
      </div>
    </div>
  )
}

export { AuditEventSheet }
