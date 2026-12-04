import "server-only"

type Page<T> = {
  data: T[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

/** Máximo por página aceito pela API. */
const PAGE_SIZE = 100

/**
 * Junta todas as páginas de uma listagem: as telas do catálogo buscam, filtram
 * e contam no navegador.
 */
export async function fetchAllPages<T>(fetchPage: (query: string) => Promise<Page<T>>): Promise<T[]> {
  const pageQuery = (page: number) => new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) }).toString()

  const first = await fetchPage(pageQuery(1))
  if (first.meta.totalPages <= 1) return first.data

  const rest = await Promise.all(
    Array.from({ length: first.meta.totalPages - 1 }, (_, index) => fetchPage(pageQuery(index + 2)))
  )
  return [first.data, ...rest.map((page) => page.data)].flat()
}

export type { Page }
