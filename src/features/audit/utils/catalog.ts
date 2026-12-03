import { createElement } from "react"
import {
  CalendarClock,
  CalendarDays,
  ChartColumn,
  Clock,
  Contact,
  KeyRound,
  Layers,
  Scissors,
  Tag,
  Users,
  type LucideIcon,
  type LucideProps,
} from "lucide-react"

/**
 * Módulos e ações gravados pela API (nomes exatos: o filtro compara texto).
 * Se a API passar a registrar outro, ele ainda aparece na tabela, só não
 * ganha opção no filtro até entrar aqui.
 */
export const AUDIT_MODULES = [
  "Agendamentos",
  "Clientes",
  "Serviços",
  "Categorias",
  "Usuários",
  "Jornada de trabalho",
  "Turno padrão",
  "Faturamento",
  "Autenticação",
] as const

const MODULE_ICONS: Record<string, LucideIcon> = {
  Agendamentos: CalendarDays,
  Clientes: Users,
  Serviços: Scissors,
  Categorias: Tag,
  Usuários: Contact,
  "Jornada de trabalho": CalendarClock,
  "Turno padrão": Clock,
  Faturamento: ChartColumn,
  Autenticação: KeyRound,
}

/** Ícone do módulo (o mesmo do menu lateral); genérico para módulos novos. */
export function moduleIcon(module: string): LucideIcon {
  return MODULE_ICONS[module] ?? Layers
}

/** `<ModuleIcon module="Clientes" />`: componente estável que escolhe o ícone pelo módulo. */
export function ModuleIcon({ module, ...props }: LucideProps & { module: string }) {
  return createElement(moduleIcon(module), props)
}

/**
 * Página do registro afetado, quando o módulo tem uma (hoje só o perfil do
 * cliente). Sem link depois de uma exclusão: o registro não existe mais.
 */
export function recordHref(module: string, action: string, targetId: string | null | undefined) {
  if (!targetId || action === "Excluir") return null
  if (module === "Clientes") return `/clientes/${encodeURIComponent(targetId)}`
  return null
}

/** Ação gravada pela API → rótulo da tela ("Criar" → "Criação"). */
const ACTION_LABELS: Record<string, string> = {
  Criar: "Criação",
  Editar: "Edição",
  Excluir: "Exclusão",
  "Alterar status": "Alteração de status",
  "Editar faixas": "Alteração de jornada",
  "Gerar relatório": "Geração de relatório",
  "Reenviar primeiro acesso": "Reenvio do primeiro acesso",
  "Falha no envio de e-mail": "Falha no envio de e-mail",
  Login: "Login",
  "Login falhou": "Login falhou",
  "Login bloqueado": "Login bloqueado",
  "Login recusado": "Login recusado",
  Logout: "Logout",
  "Primeiro acesso": "Primeiro acesso",
  "Recuperar senha": "Recuperação de senha",
  "Redefinir senha": "Redefinição de senha",
  "Alterar senha": "Alteração de senha",
  "Alterar senha falhou": "Alteração de senha falhou",
}

export const AUDIT_ACTIONS = Object.keys(ACTION_LABELS)

export function actionLabel(action: string) {
  return ACTION_LABELS[action] ?? action
}
