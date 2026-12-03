import Link from "next/link"
import { ArrowLeft, Cake, ChevronRight, MessageCircle, Phone } from "lucide-react"

import { AppointmentStatusBadge } from "@/features/appointments"
import { Avatar } from "@/shared/components/ui/avatar"
import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS, STICKY_HEADER_CLASS } from "@/shared/utils/scroll-area"

import type { Customer, CustomerHistory } from "../types/customer"
import { customerSinceMonth, formatCurrency, formatDate, pluralize } from "../utils/format"
import { formatPhone, whatsappUrl } from "../utils/phone"
import { EditCustomerButton } from "./customer-dialog-context"

type CustomerProfileProps = {
  customer: Customer
  history: CustomerHistory
  /** Administrador e Recepcionista podem editar o cadastro. */
  canManage: boolean
}

const HEAD_CLASS = "py-2.5 text-[11px] font-semibold tracking-[0.06em] text-subtle uppercase"

/** Tela 14 · Perfil do cliente + histórico — RF11. */
function CustomerProfile({ customer, history, canManage }: CustomerProfileProps) {
  const whatsapp = whatsappUrl(customer.phone)

  return (
    <div className="flex flex-col gap-4.5 lg:min-h-0 lg:flex-1">
      <nav aria-label="Navegação estrutural" className="shrink-0">
        <ol className="flex items-center gap-2 text-[13px]">
          <li>
            <Link
              href="/clientes"
              className="flex items-center gap-1.5 text-subtle outline-none hover:text-green focus-visible:underline"
            >
              <ArrowLeft aria-hidden className="size-3.5" />
              Clientes
            </Link>
          </li>
          <li aria-hidden>
            <ChevronRight className="size-3.5 text-subtle-2" />
          </li>
          <li aria-current="page" className="truncate font-semibold text-ink">
            {customer.name}
          </li>
        </ol>
      </nav>

      <div className="flex flex-col gap-4.5 lg:min-h-0 lg:flex-1 lg:flex-row">
        <aside aria-label="Dados do cliente" className="flex w-full shrink-0 flex-col gap-3.5 lg:w-72 lg:self-start">
          <section className="flex flex-col items-center rounded-lg border border-border bg-surface p-5 shadow-sm">
            <Avatar name={customer.name} className="size-16 text-xl ring-0" />
            <h2 className="mt-3 text-center font-heading text-lg font-bold tracking-[-0.02em] text-ink">
              {customer.name}
            </h2>
            {customer.createdAt && (
              <p className="mt-0.5 text-xs text-subtle">{customerSinceMonth(customer.createdAt)}</p>
            )}

            <ul className="mt-4.5 flex w-full flex-col gap-2.5 border-t border-divider pt-4.5 text-[13px] text-ink">
              <li className="flex items-center gap-2.5">
                <Phone aria-hidden className="size-4 shrink-0 text-subtle" />
                <span className="sr-only">Telefone: </span>
                {formatPhone(customer.phone)}
              </li>
              {customer.birthDate && (
                <li className="flex items-center gap-2.5">
                  <Cake aria-hidden className="size-4 shrink-0 text-subtle" />
                  <span className="sr-only">Nascimento: </span>
                  {formatDate(customer.birthDate)}
                </li>
              )}
              {whatsapp && (
                <li className="flex items-center gap-2.5">
                  <MessageCircle aria-hidden className="size-4 shrink-0 text-subtle" />
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="outline-none hover:text-green hover:underline focus-visible:underline"
                  >
                    WhatsApp disponível
                  </a>
                </li>
              )}
            </ul>

            {canManage && (
              <div className="mt-4.5 w-full">
                <EditCustomerButton customer={customer} />
              </div>
            )}
          </section>

          <section className="rounded-lg border border-border bg-surface p-4.5 shadow-sm">
            <h2 className="text-[11px] font-semibold tracking-[0.06em] text-subtle uppercase">Observações</h2>
            <p className="mt-2 text-[13px] leading-normal whitespace-pre-line text-ink">
              {customer.notes || <span className="text-subtle">Sem observações.</span>}
            </p>
          </section>
        </aside>

        <HistoryCard history={history} />
      </div>
    </div>
  )
}

function HistoryCard({ history }: { history: CustomerHistory }) {
  const { items, summary } = history

  return (
    <section
      aria-labelledby="customer-history-title"
      className="flex w-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm lg:min-h-0 lg:flex-1"
    >
      <header className="flex shrink-0 items-start gap-4 border-b border-divider px-4.5 py-3.5">
        <div className="flex min-w-0 flex-col gap-px">
          <h2 id="customer-history-title" className="text-[15px] font-semibold text-ink">
            Histórico de serviços
          </h2>
          <p className="text-xs text-subtle">Ordenado do mais recente para o mais antigo</p>
        </div>
        <dl className="ml-auto flex shrink-0 gap-5 text-right">
          <div className="flex flex-col-reverse">
            <dt className="text-[11px] text-subtle">{summary.total === 1 ? "atendimento" : "atendimentos"}</dt>
            <dd className="font-heading text-lg leading-tight font-bold text-ink">{summary.total}</dd>
          </div>
          <div className="flex flex-col-reverse">
            <dt className="text-[11px] text-subtle">total gasto</dt>
            <dd className="font-heading text-lg leading-tight font-bold text-green">
              {formatCurrency(summary.totalValue)}
            </dd>
          </div>
        </dl>
      </header>

      {items.length === 0 ? (
        <p className="px-4.5 py-10 text-center ht-sub">Nenhum atendimento concluído ainda.</p>
      ) : (
        <div className={cn("flex-1", SCROLL_AREA_CLASS)}>
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">
              {pluralize(summary.total, "atendimento concluído", "atendimentos concluídos")}
            </caption>
            <thead className={STICKY_HEADER_CLASS}>
              <tr>
                <th scope="col" className={cn(HEAD_CLASS, "w-32 pr-3 pl-4.5")}>
                  Data
                </th>
                <th scope="col" className={cn(HEAD_CLASS, "px-3")}>
                  Serviço
                </th>
                <th scope="col" className={cn(HEAD_CLASS, "px-3")}>
                  Profissional
                </th>
                <th scope="col" className={cn(HEAD_CLASS, "w-28 px-3 text-right")}>
                  Valor
                </th>
                <th scope="col" className={cn(HEAD_CLASS, "w-32 pr-4.5 pl-3 text-right")}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-divider last:border-0">
                  <td className="py-3 pr-3 pl-4.5 text-[13px] font-semibold text-ink">{formatDate(item.date)}</td>
                  <td className="px-3 py-3 text-[13px] font-medium text-ink">{item.service.name}</td>
                  <td className="px-3 py-3">
                    <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink">
                      <Avatar name={item.professional.name} size="sm" className="size-6 text-[9px] ring-0" />
                      <span className="truncate">{item.professional.name}</span>
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right text-[13px] font-semibold text-ink">
                    {formatCurrency(item.price)}
                  </td>
                  <td className="py-3 pr-4.5 pl-3 text-right">
                    {/* O histórico só traz atendimentos concluídos (RF11). */}
                    <AppointmentStatusBadge status="concluido" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

/** Placeholder enquanto o perfil carrega. */
function CustomerProfileSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4.5">
      <span className="h-4 w-48 animate-pulse rounded bg-muted" />
      <div className="flex flex-col gap-4.5 lg:flex-row">
        <div className="flex h-80 w-full flex-col items-center gap-3 rounded-lg border border-border bg-surface p-5 lg:w-72">
          <span className="size-16 animate-pulse rounded-full bg-muted" />
          <span className="h-4 w-36 animate-pulse rounded bg-muted" />
          <span className="h-3 w-28 animate-pulse rounded bg-muted" />
        </div>
        <div className="flex h-80 flex-1 flex-col gap-3 rounded-lg border border-border bg-surface p-4.5">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="h-4 w-full animate-pulse rounded bg-muted" />
          ))}
        </div>
      </div>
    </div>
  )
}

export { CustomerProfile, CustomerProfileSkeleton }
