"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, Loader2, Search, User } from "lucide-react"

import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"

import { globalSearchAction } from "../actions/search-actions"
import type { GlobalSearchItem, GlobalSearchResult } from "../types/search"
import { MIN_SEARCH_LENGTH } from "../utils/global-search"

/** Espera depois da última tecla antes de consultar a API. */
const DEBOUNCE_MS = 250

type Group = { key: "customers" | "appointments"; label: string; icon: React.ReactNode; items: GlobalSearchItem[] }

/**
 * Busca global do cabeçalho: clientes e agendamentos. Digitar abre um painel
 * com os resultados; setas navegam, Enter abre e Esc fecha.
 */
function GlobalSearch() {
  const router = useRouter()
  const listId = React.useId()
  const [search, setSearch] = React.useState("")
  const [open, setOpen] = React.useState(false)
  // O resultado guarda o termo a que responde: enquanto o termo atual não tem resposta, é "Buscando…".
  const [answer, setAnswer] = React.useState<{ term: string; result: GlobalSearchResult } | null>(null)
  const [active, setActive] = React.useState(0)

  const term = search.trim()
  const ready = term.length >= MIN_SEARCH_LENGTH

  React.useEffect(() => {
    if (!ready) return
    let stale = false
    const timer = setTimeout(async () => {
      const result = await globalSearchAction(term).catch(
        (): GlobalSearchResult => ({ status: "error", message: "Não foi possível buscar agora. Tente de novo." })
      )
      // Descarta respostas que chegam depois de uma busca mais nova.
      if (stale) return
      setAnswer({ term, result })
      setActive(0)
    }, DEBOUNCE_MS)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [term, ready])

  const waiting = ready && answer?.term !== term
  // Mantém os resultados anteriores na tela enquanto o novo termo é buscado.
  const result = answer?.result ?? null

  const groups: Group[] =
    result?.status === "success"
      ? [
          { key: "customers" as const, label: "Clientes", icon: <User aria-hidden />, items: result.customers },
          {
            key: "appointments" as const,
            label: "Agendamentos",
            icon: <CalendarDays aria-hidden />,
            items: result.appointments,
          },
        ].filter((group) => group.items.length > 0)
      : []
  const items = groups.flatMap((group) => group.items)
  const showPanel = open && ready
  const optionId = (index: number) => `${listId}-option-${index}`

  function go(item: GlobalSearchItem) {
    setOpen(false)
    setSearch("")
    setAnswer(null)
    router.push(item.href)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      if (showPanel) setOpen(false)
      else setSearch("")
      return
    }
    if (!showPanel || items.length === 0) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      setActive((current) => (current + step + items.length) % items.length)
    } else if (event.key === "Enter") {
      event.preventDefault()
      const item = items[active]
      if (item) go(item)
    }
  }

  return (
    <div className="relative">
      <label className="flex h-9.5 w-75 items-center gap-2.25 rounded-sm border border-border bg-canvas px-3 text-subtle-2 focus-within:border-green focus-within:ring-3 focus-within:ring-green/15">
        <Search aria-hidden className="size-4 shrink-0" />
        <input
          type="search"
          role="combobox"
          aria-label="Buscar clientes e agendamentos"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && items[active] ? optionId(active) : undefined}
          autoComplete="off"
          placeholder="Buscar clientes, agendamentos…"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-subtle-2"
        />
        {waiting && showPanel && <Loader2 aria-hidden className="size-3.5 shrink-0 animate-spin" />}
      </label>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          aria-label="Resultados da busca"
          // Clicar no painel não tira o foco do campo (o blur fecharia antes do clique).
          onMouseDown={(event) => event.preventDefault()}
          className={cn(
            "absolute top-full right-0 z-50 mt-1.5 max-h-[min(70vh,28rem)] w-105 overscroll-contain rounded-lg border border-border bg-surface p-1.5 shadow-md",
            SCROLL_AREA_CLASS
          )}
        >
          {result?.status === "error" && !waiting ? (
            <p role="alert" className="px-3 py-2.5 text-[13px] text-st-cancel">
              {result.message}
            </p>
          ) : items.length === 0 ? (
            <p className="px-3 py-2.5 text-[13px] text-subtle">
              {waiting ? "Buscando…" : `Nada encontrado para “${term}”.`}
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.key} role="group" aria-label={group.label} className="not-first:mt-1.5">
                <p className="px-2.5 pt-1.5 pb-1 text-[11px] font-bold tracking-wide text-subtle-2 uppercase">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const index = items.indexOf(item)
                  return (
                    <div
                      key={item.id}
                      id={optionId(index)}
                      role="option"
                      aria-selected={index === active}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => go(item)}
                      className={cn(
                        "flex cursor-pointer items-center gap-2.5 rounded-sm px-2.5 py-2 text-ink [&_svg]:size-4 [&_svg]:shrink-0",
                        index === active ? "bg-green-tint text-green-d" : "text-subtle"
                      )}
                    >
                      {group.icon}
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-[13.5px] font-semibold text-ink">{item.title}</span>
                        <span className="truncate text-[12px] text-subtle">{item.description}</span>
                      </span>
                      {item.when && (
                        <span className="flex shrink-0 flex-col items-end">
                          <span className="text-[12px] font-semibold text-ink">{item.when}</span>
                          {item.status && <span className="text-[11.5px] text-subtle">{item.status}</span>}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export { GlobalSearch }
