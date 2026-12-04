/** Referência por id e nome (categoria e especialidade de um serviço). */
export type CatalogRef = { id: string; name: string }

/** Serviço como a API devolve (`GET /services`, `POST`, `PATCH`). */
export type Service = {
  id: string
  name: string
  category: CatalogRef
  /** Especialidade que o profissional precisa ter para fazer o serviço. */
  specialty: CatalogRef
  durationMinutes: number
  /** Em reais, com até 2 casas decimais. */
  price: number
  active: boolean
}

/** Categoria como a API devolve (`GET /categories`, `POST`, `PATCH`). */
export type Category = {
  id: string
  name: string
  description: string | null
}

/** Card da tela 17: a categoria com os serviços dela. */
export type CategoryRow = Category & { services: CatalogRef[] }

/** Valores do modal de serviço (tela 16). Duração e preço ficam como o texto digitado. */
export type ServiceFormValues = {
  name: string
  categoryId: string
  specialtyId: string
  /** Minutos, só dígitos ("90"). */
  duration: string
  /** Reais no formato da tela ("1.234,50"). */
  price: string
}

export type ServiceFormField = keyof ServiceFormValues

export type ServiceFormErrors = Partial<Record<ServiceFormField, string>>

/** Valores do modal de categoria (tela 18). */
export type CategoryFormValues = {
  name: string
  description: string
}

export type CategoryFormField = keyof CategoryFormValues

export type CategoryFormErrors = Partial<Record<CategoryFormField, string>>

/** Resultado das actions de salvar (serviço ou categoria). */
export type SaveResult<Errors> =
  | { status: "success" }
  | { status: "error"; message?: string; fieldErrors?: Errors }

/**
 * Resultado de `deleteServiceAction`. `blocked`: serviço com agendamentos
 * (tela 15b); `appointments` é `null` se a mensagem da API não disser quantos.
 */
export type DeleteServiceResult =
  | { status: "success" }
  | { status: "blocked"; appointments: number | null }
  | { status: "error"; message: string }

/** Serviços que impedem a exclusão de uma categoria (até 5 nomes, como a API informa). */
export type CategoryBlocker = { count: number; names: string[] }

/** Resultado de `deleteCategoryAction`. `blocked`: categoria com serviços (tela 17b). */
export type DeleteCategoryResult =
  | { status: "success" }
  | { status: "blocked"; blocker: CategoryBlocker | null }
  | { status: "error"; message: string }
