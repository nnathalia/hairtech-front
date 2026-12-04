import { includesFolded } from "@/shared/utils/text"

import type { Category, CategoryRow, Service } from "../types/service"

/** Valor do filtro de categoria que mostra todas. */
export const ALL_CATEGORIES = "all"

/** Tela 15: busca pelo nome do serviço e filtra pela categoria. */
export function filterServices(services: Service[], query: string, categoryId: string): Service[] {
  return services.filter(
    (service) =>
      (categoryId === ALL_CATEGORIES || service.category.id === categoryId) && includesFolded(service.name, query)
  )
}

/** Tela 17: busca no nome e na descrição da categoria. */
export function searchCategories<T extends Category>(categories: T[], query: string): T[] {
  if (!query.trim()) return categories
  return categories.filter(
    (category) => includesFolded(category.name, query) || includesFolded(category.description, query)
  )
}

/** Junta a cada categoria os serviços dela (para a contagem e o bloqueio de exclusão). */
export function withServices(categories: Category[], services: Service[]): CategoryRow[] {
  return categories.map((category) => ({
    ...category,
    services: services
      .filter((service) => service.category.id === category.id)
      .map(({ id, name }) => ({ id, name })),
  }))
}
