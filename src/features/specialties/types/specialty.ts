/** Especialidade como a API devolve (`GET /specialties`, `POST`, `PATCH`). */
export type Specialty = {
  id: string
  name: string
  description: string | null
}

/** Profissional habilitado na especialidade (vem de `GET /professionals`). */
export type SpecialtyProfessional = { id: string; name: string }

/** Linha da tela 10: a especialidade com os profissionais que a têm. */
export type SpecialtyRow = Specialty & { professionals: SpecialtyProfessional[] }

/** Valores do modal de cadastro/edição (tela 11). */
export type SpecialtyFormValues = {
  name: string
  description: string
}

export type SpecialtyFormField = keyof SpecialtyFormValues

export type SpecialtyFormErrors = Partial<Record<SpecialtyFormField, string>>

/** Resultado de `saveSpecialtyAction`. */
export type SaveSpecialtyResult =
  | { status: "success" }
  | { status: "error"; message?: string; fieldErrors?: SpecialtyFormErrors }

/** O que impede a exclusão, lido da mensagem do 409 de `DELETE /specialties/:id`. */
export type DeletionBlocker = {
  kind: "services" | "professionals"
  count: number
  /** Até 5 nomes, como a API informa. */
  names: string[]
}

/**
 * Resultado de `deleteSpecialtyAction`:
 * - `blocked`: especialidade em uso (tela 10b); `blockers` pode vir vazio se a
 *   mensagem da API não detalhar.
 */
export type DeleteSpecialtyResult =
  | { status: "success" }
  | { status: "blocked"; blockers: DeletionBlocker[] }
  | { status: "error"; message: string }
