import Link from "next/link"
import { notFound, unstable_rethrow } from "next/navigation"
import { CalendarPlus } from "lucide-react"

import { ApiError, getCurrentUser } from "@/features/auth"
import { buttonVariants } from "@/shared/components/ui/button"

import { getCustomer, getCustomerHistory } from "../services/customers-api"
import { canManageCustomers } from "../utils/access"
import { CustomerProfile } from "./customer-profile"

type CustomerParams = { params: Promise<{ id: string }> }

/**
 * Busca o cliente e o histórico na API. Lê a sessão e os parâmetros da rota,
 * então deve ficar dentro de um `<Suspense>`. Cliente inexistente, ID inválido
 * ou (para o Profissional) cliente que ele não atendeu viram 404.
 */
async function CustomerProfileSection({ params }: CustomerParams) {
  const { id } = await params
  const [currentUser, data] = await Promise.all([getCurrentUser(), loadCustomer(id)])
  if (!data) notFound()

  const [customer, history] = data
  return <CustomerProfile customer={customer} history={history} canManage={canManageCustomers(currentUser.role)} />
}

/** Dados da tela; `null` quando a API não encontra o cliente (400 de ID inválido ou 404). */
async function loadCustomer(id: string) {
  try {
    return await Promise.all([getCustomer(id), getCustomerHistory(id)])
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) return null
    throw error
  }
}

/**
 * "Novo agendamento" no cabeçalho do perfil, já com o cliente. A agenda
 * (seção 07) ainda será construída; o filtro já vai no link.
 */
async function NewAppointmentLink({ params }: CustomerParams) {
  const [{ id }, currentUser] = await Promise.all([params, getCurrentUser()])
  if (!canManageCustomers(currentUser.role)) return null

  return (
    <Link href={`/agenda?${new URLSearchParams({ cliente: id })}`} className={buttonVariants()}>
      <CalendarPlus aria-hidden />
      Novo agendamento
    </Link>
  )
}

export { CustomerProfileSection, NewAppointmentLink }
