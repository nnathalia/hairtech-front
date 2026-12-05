"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"

import type { AgendaView } from "../types/appointment"
import { AGENDA_PARAMS, DEFAULT_AGENDA_VIEW, parseAgendaView } from "../utils/agenda-filters"

const pulse = "animate-pulse bg-muted"
const cardClassName = "flex min-h-0 flex-1 overflow-hidden rounded-lg border border-border bg-surface shadow-sm"

/**
 * Placeholder enquanto a agenda carrega, no formato da visão pedida na URL
 * (linha do tempo, colunas ou semana). Na navegação pelo app a URL já é lida
 * no navegador; no pré-render, sem a URL, fica a visão padrão.
 */
function AgendaSectionSkeleton() {
  return (
    <Suspense fallback={<AgendaSkeleton view={DEFAULT_AGENDA_VIEW} />}>
      <AgendaSkeletonFromUrl />
    </Suspense>
  )
}

function AgendaSkeletonFromUrl() {
  const searchParams = useSearchParams()
  return <AgendaSkeleton view={parseAgendaView(searchParams.get(AGENDA_PARAMS.view))} />
}

function AgendaSkeleton({ view }: { view: AgendaView }) {
  return (
    <div aria-hidden className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className={`size-8.5 rounded-lg ${pulse}`} />
        <span className={`size-8.5 rounded-lg ${pulse}`} />
        <span className={`h-9 w-56 rounded ${pulse}`} />
        <span className={`ml-auto h-9 w-40 rounded-full ${pulse}`} />
        <span className={`h-9 w-48 rounded-sm ${pulse}`} />
        <span className={`h-9 w-32 rounded-sm ${pulse}`} />
      </div>
      {view === "linha" ? <TimelineSkeleton /> : view === "semana" ? <WeekSkeleton /> : <ColumnsSkeleton />}
    </div>
  )
}

/** Tela 23 · lista de atendimentos do dia e o resumo ao lado. */
function TimelineSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 gap-4.5">
      <div className={`${cardClassName} flex-col`}>
        {Array.from({ length: 7 }, (_, index) => (
          <div
            key={index}
            className="grid grid-cols-[3.25rem_3px_minmax(0,1fr)_8.5rem_6rem_8.5rem] items-center gap-x-3.5 border-b border-divider px-4.5 py-2.75 last:border-0"
          >
            <span className="flex flex-col items-end gap-1">
              <span className={`h-3.5 w-10 rounded ${pulse}`} />
              <span className={`h-2.5 w-7 rounded ${pulse}`} />
            </span>
            <span className={`h-8 w-0.75 rounded-full ${pulse}`} />
            <span className="flex flex-col gap-1.5">
              <span className={`h-3.5 w-48 max-w-full rounded ${pulse}`} />
              <span className={`h-3 w-32 max-w-full rounded ${pulse}`} />
            </span>
            <span className="flex items-center gap-2">
              <span className={`size-6 rounded-full ${pulse}`} />
              <span className={`h-3 w-16 rounded ${pulse}`} />
            </span>
            <span className={`ml-auto h-3.5 w-16 rounded ${pulse}`} />
            <span className={`ml-auto h-6 w-24 rounded-full ${pulse}`} />
          </div>
        ))}
      </div>
      <div className="flex w-78 shrink-0 flex-col gap-3.5">
        <div className="rounded-lg border border-border bg-surface p-4.5 shadow-sm">
          <span className={`block h-3 w-28 rounded ${pulse}`} />
          <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="flex flex-col gap-1.5">
                <span className={`size-7 rounded-[8px] ${pulse}`} />
                <span className={`h-5.5 w-8 rounded ${pulse}`} />
                <span className={`h-3 w-20 rounded ${pulse}`} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-divider pt-3.5">
            <span className={`h-3 w-20 rounded ${pulse}`} />
            <span className={`h-4 w-5 rounded ${pulse}`} />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Tela 22 · uma coluna por profissional e a legenda dos estados. */
function ColumnsSkeleton() {
  return (
    <>
      <div className={cardClassName}>
        <div className="w-14 shrink-0" />
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex min-w-55 flex-1 flex-col gap-3 border-l border-border p-3.5">
            <span className="flex items-center gap-2.5">
              <span className={`size-8 rounded-full ${pulse}`} />
              <span className="flex flex-col gap-1.5">
                <span className={`h-3.5 w-28 rounded ${pulse}`} />
                <span className={`h-2.5 w-20 rounded ${pulse}`} />
              </span>
            </span>
            <span className={`h-16 rounded-sm ${pulse}`} />
            <span className={`h-24 rounded-sm ${pulse}`} />
          </div>
        ))}
      </div>
      <span className={`h-4 w-96 shrink-0 rounded ${pulse}`} />
    </>
  )
}

/** Tela 24 · semana de um profissional, de segunda a sábado. */
function WeekSkeleton() {
  return (
    <div className={cardClassName}>
      <div className="w-14 shrink-0" />
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex min-w-32 flex-1 flex-col gap-3 border-l border-border p-2.5">
          <span className="flex flex-col items-center gap-1.5 py-0.5">
            <span className={`h-2.5 w-8 rounded ${pulse}`} />
            <span className={`h-4.5 w-6 rounded ${pulse}`} />
          </span>
          {index % 2 === 0 && <span className={`h-14 rounded-sm ${pulse}`} />}
          <span className={`${index % 2 === 0 ? "h-20" : "mt-10 h-16"} rounded-sm ${pulse}`} />
        </div>
      ))}
    </div>
  )
}

export { AgendaSectionSkeleton }
