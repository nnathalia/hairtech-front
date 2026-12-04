/**
 * Esqueleto genérico das telas do painel, enquanto a tela de destino ainda não
 * chegou (ex.: navegação sem prefetch). Imita o `PageHeader` e uma tabela em
 * card; cada tela troca pelo próprio esqueleto assim que o shell dela chega.
 */
export default function AppLoading() {
  return (
    <div role="status" aria-live="polite" className="flex h-dvh flex-col">
      <span className="sr-only">Carregando…</span>

      <div
        aria-hidden
        className="flex h-16.5 shrink-0 items-center gap-4 border-b border-border bg-surface px-7.5"
      >
        <div className="flex flex-col gap-2">
          <span className="h-5 w-40 animate-pulse rounded bg-muted" />
          <span className="h-3 w-72 animate-pulse rounded bg-muted" />
        </div>
        <span className="ml-auto h-9 w-64 animate-pulse rounded-full bg-muted" />
        <span className="size-9 animate-pulse rounded-full bg-muted" />
      </div>

      <div aria-hidden className="flex min-h-0 flex-1 flex-col gap-5 px-7.5 py-6.5">
        <div className="flex items-center gap-3">
          <span className="h-10 w-80 animate-pulse rounded-sm bg-muted" />
          <span className="h-10 w-32 animate-pulse rounded-sm bg-muted" />
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
          <div className="flex h-11 items-center gap-6 border-b border-border px-5">
            <span className="h-3 w-24 animate-pulse rounded bg-muted" />
            <span className="h-3 w-20 animate-pulse rounded bg-muted" />
            <span className="h-3 w-16 animate-pulse rounded bg-muted" />
          </div>
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="flex h-15 items-center gap-4 border-b border-divider px-5 last:border-b-0"
            >
              <span className="size-8 animate-pulse rounded-full bg-muted" />
              <span className="h-3.5 w-44 animate-pulse rounded bg-muted" />
              <span className="ml-auto h-3.5 w-28 animate-pulse rounded bg-muted" />
              <span className="h-6 w-20 animate-pulse rounded-full bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
