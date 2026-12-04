import "server-only"

import { apiFetch } from "@/features/auth"

import type { Professional } from "../types/professional"

/**
 * Profissionais ativos, em ordem alfabética, com especialidades e jornada
 * (Administrador e Recepcionista). A API devolve todos de uma vez.
 */
export function listProfessionals() {
  return apiFetch<Professional[]>("professionals")
}
