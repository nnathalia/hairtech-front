/** Item do painel da busca global, já formatado para exibir. */
export type GlobalSearchItem = {
  id: string
  href: string
  title: string
  description: string
  /** Agendamentos: "Sex, 12 jun · 14:30". */
  when?: string
  /** Agendamentos: rótulo do status ("Confirmado"). */
  status?: string
}

/** Resultado de `globalSearchAction`. */
export type GlobalSearchResult =
  | { status: "success"; customers: GlobalSearchItem[]; appointments: GlobalSearchItem[] }
  | { status: "error"; message: string }
