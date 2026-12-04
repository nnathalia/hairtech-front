import type { Metadata } from "next"
import {
  ArrowLeft,
  Award,
  Ban,
  Bell,
  Cake,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  ChartBar,
  Check,
  CircleCheck,
  CircleX,
  Clock,
  Compass,
  Contact,
  Download,
  FileText,
  Funnel,
  Info,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Phone,
  Plus,
  RotateCw,
  Scissors,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Tag,
  Trash2,
  TriangleAlert,
  User,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"

import { APPOINTMENT_STATUSES, AppointmentStatusBadge } from "@/features/appointments"
import { AppIcon, Logo, LogoSymbol } from "@/shared/components/brand/logo"
import { StatCard } from "@/shared/components/stat-card"
import { LoadingScreen, StatusScreen } from "@/shared/components/status-screen"
import { Avatar } from "@/shared/components/ui/avatar"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table"
import { Textarea } from "@/shared/components/ui/textarea"

import { Section, Subsection, Swatch } from "./_components/section"
import { ToastDemo } from "./_components/toast-demo"

export const metadata: Metadata = {
  title: "Style Guide",
}

const NAV = [
  { id: "marca", label: "Marca" },
  { id: "cores", label: "Cores" },
  { id: "tipografia", label: "Tipografia" },
  { id: "espacamento", label: "Espaçamento & Elevação" },
  { id: "icones", label: "Ícones" },
  { id: "botoes", label: "Botões" },
  { id: "badges", label: "Badges & Avatares" },
  { id: "formularios", label: "Campos de formulário" },
  { id: "cards", label: "Cards, tabelas & feedback" },
  { id: "estados", label: "Estados de tela" },
]

const BRAND_COLORS = [
  { name: "Verde profundo", hex: "#1E3D32", token: "--ht-green-d", className: "bg-green-d", dark: true },
  { name: "Verde primário", hex: "#2B5748", token: "--ht-green", className: "bg-green", dark: true },
  { name: "Verde claro (tint)", hex: "#E6EFEA", token: "--ht-green-tint", className: "bg-green-tint" },
  { name: "Dourado", hex: "#C9A227", token: "--ht-gold", className: "bg-gold" },
  { name: "Dourado claro", hex: "#F0E2B6", token: "--ht-gold-l", className: "bg-gold-l" },
]

const NEUTRAL_COLORS = [
  { name: "Canvas", hex: "#F7F5F0", token: "--ht-bg", className: "bg-canvas" },
  { name: "Superfície", hex: "#FFFFFF", token: "--ht-surface", className: "bg-surface" },
  { name: "Tinta", hex: "#1A1A1A", token: "--ht-ink", className: "bg-ink", dark: true },
  { name: "Texto secundário", hex: "#6B7280", token: "--ht-muted", className: "bg-subtle", dark: true },
  { name: "Texto terciário", hex: "#9AA0AB", token: "--ht-muted-2", className: "bg-subtle-2", dark: true },
  { name: "Borda", hex: "#E5E7EB", token: "--ht-border", className: "bg-border" },
  { name: "Divisor de linhas", hex: "#EEEAE1", token: "--ht-divider", className: "bg-divider" },
  { name: "Fundo de modal", hex: "#161E1B", token: "--ht-scrim", className: "bg-scrim", dark: true },
]

const STATUS_COLORS = [
  { name: "Sucesso / Confirmado", hex: "#2B5748", token: "--ht-st-confirm", className: "bg-st-confirm", dark: true },
  { name: "Concluído", hex: "#8A6D12", token: "--ht-st-done", className: "bg-st-done", dark: true },
  { name: "Cancelado / Erro", hex: "#B23A3A", token: "--ht-st-cancel", className: "bg-st-cancel", dark: true },
  { name: "Em andamento / Info", hex: "#2563A8", token: "--ht-st-progress", className: "bg-st-progress", dark: true },
  { name: "Pendente / Aviso", hex: "#B8860B", token: "--ht-st-pending", className: "bg-st-pending", dark: true },
  { name: "Agendado / Neutro / Não compareceu", hex: "#6B7280", token: "--ht-st-neutral", className: "bg-st-neutral", dark: true },
]

const STATUS_TINTS = [
  { name: "Fundo confirmado", hex: "#D6EEE1", token: "--ht-st-confirm-bg", className: "bg-st-confirm-bg" },
  { name: "Fundo concluído", hex: "#F6ECC4", token: "--ht-st-done-bg", className: "bg-st-done-bg" },
  { name: "Fundo cancelado", hex: "#F6E4E2", token: "--ht-st-cancel-bg", className: "bg-st-cancel-bg" },
  { name: "Fundo em andamento", hex: "#E3ECF6", token: "--ht-st-progress-bg", className: "bg-st-progress-bg" },
  { name: "Fundo pendente", hex: "#FBF3DD", token: "--ht-st-pending-bg", className: "bg-st-pending-bg" },
  { name: "Fundo neutro", hex: "#F0F1F3", token: "--ht-st-neutral-bg", className: "bg-st-neutral-bg" },
]

const SUPPORT_COLORS = [
  { name: "Sucesso / validado", hex: "#1F8A5B", token: "--ht-success", className: "bg-success", dark: true },
  { name: "Fundo sucesso", hex: "#ECF7F1", token: "--ht-success-bg", className: "bg-success-bg" },
  { name: "Texto sobre sucesso", hex: "#14563A", token: "--ht-success-ink", className: "bg-success-ink", dark: true },
  { name: "Borda verde", hex: "#CFE2D7", token: "--ht-green-border", className: "bg-green-border" },
  { name: "Borda cancelado", hex: "#EBD3D1", token: "--ht-st-cancel-border", className: "bg-st-cancel-border" },
  { name: "Texto sobre dourado", hex: "#3A2E06", token: "--ht-gold-ink", className: "bg-gold-ink", dark: true },
  { name: "Dourado escuro", hex: "#B68C1C", token: "--ht-gold-d", className: "bg-gold-d", dark: true },
]

/** Toasts (tela 26) e painel de notificações (tela 27). */
const FEEDBACK_COLORS = [
  { name: "Toast · erro", hex: "#C0392B", token: "--ht-error", className: "bg-error", dark: true },
  { name: "Toast · fundo erro", hex: "#FBEBE9", token: "--ht-error-bg", className: "bg-error-bg" },
  { name: "Toast · trilho erro", hex: "#F3D5D1", token: "--ht-error-track", className: "bg-error-track" },
  { name: "Toast · fundo info", hex: "#EAF2FB", token: "--ht-info-bg", className: "bg-info-bg" },
  { name: "Toast · trilho info", hex: "#D5E5F6", token: "--ht-info-track", className: "bg-info-track" },
  { name: "Toast · trilho aviso", hex: "#F1E3B6", token: "--ht-warning-track", className: "bg-warning-track" },
  { name: "Lista · cabeçalho de grupo", hex: "#FBFAF7", token: "--ht-group-bg", className: "bg-group-bg" },
  { name: "Lista · item não lido", hex: "#FBFCFB", token: "--ht-unread-bg", className: "bg-unread-bg" },
  { name: "Agenda · card confirmado", hex: "#EAF2EC", token: "--ht-event-confirm-bg", className: "bg-event-confirm-bg" },
  { name: "Agenda · card concluído", hex: "#FBF4DD", token: "--ht-event-done-bg", className: "bg-event-done-bg" },
]

const SIDEBAR_COLORS = [
  { name: "Sidebar · texto", hex: "#B9CCC2", token: "--ht-sidebar-text", className: "bg-sidebar-text" },
  { name: "Sidebar · secundário", hex: "#8FA89B", token: "--ht-sidebar-muted", className: "bg-sidebar-muted" },
  { name: "Sidebar · terciário", hex: "#6E8B7C", token: "--ht-sidebar-subtle", className: "bg-sidebar-subtle", dark: true },
  { name: "Painel auth · gradiente início", hex: "#21443A", token: "--ht-panel-from", className: "bg-panel-from", dark: true },
  { name: "Painel auth · gradiente fim", hex: "#163027", token: "--ht-panel-to", className: "bg-panel-to", dark: true },
  { name: "Painel auth · texto", hex: "#C9D8D0", token: "--ht-panel-text", className: "bg-panel-text" },
  { name: "Painel auth · secundário", hex: "#A9C0B4", token: "--ht-panel-muted", className: "bg-panel-muted" },
]

const AVATAR_COLORS = [
  { name: "a1", hex: "#2B5748", token: "--ht-a1", className: "bg-a1", dark: true },
  { name: "a2", hex: "#B68C1C", token: "--ht-a2", className: "bg-a2", dark: true },
  { name: "a3", hex: "#5E6B7A", token: "--ht-a3", className: "bg-a3", dark: true },
  { name: "a4", hex: "#8A5A3E", token: "--ht-a4", className: "bg-a4", dark: true },
  { name: "a5", hex: "#6A4E8A", token: "--ht-a5", className: "bg-a5", dark: true },
  { name: "a6", hex: "#3E7A63", token: "--ht-a6", className: "bg-a6", dark: true },
]

const TYPE_SCALE = [
  { cls: "ht-h1", spec: "Schibsted Grotesk · 700 · 26px", use: "Títulos de página" },
  { cls: "ht-h2", spec: "Schibsted Grotesk · 600 · 18px", use: "Títulos de card / modal" },
  { cls: "ht-h3", spec: "Schibsted Grotesk · 600 · 15px", use: "Subtítulos de seção" },
  { cls: "ht-body", spec: "Hanken Grotesk · 400 · 14px", use: "Texto padrão de interface" },
  { cls: "ht-sub", spec: "Hanken Grotesk · 400 · 13px", use: "Texto secundário / descrições" },
  { cls: "ht-eyebrow", spec: "Hanken Grotesk · 700 · 11px", use: "Rótulos em caixa alta" },
]

const SPACING = [4, 8, 12, 16, 20, 24, 32, 40]

const RADII = [
  { token: "--ht-r-sm", value: "7px", cls: "rounded-sm" },
  { token: "--ht-r", value: "10px", cls: "rounded-lg" },
  { token: "--ht-r-lg", value: "14px", cls: "rounded-xl" },
]

const SHADOWS = [
  { token: "shadow-sm", use: "Cards, botões, inputs" },
  { token: "shadow-md", use: "Elementos elevados" },
  { token: "shadow-lg", use: "Modais e sheets" },
]

const ICONS: { name: string; icon: LucideIcon }[] = [
  { name: "scissors", icon: Scissors },
  { name: "calendar-days", icon: CalendarDays },
  { name: "calendar-plus", icon: CalendarPlus },
  { name: "calendar-clock", icon: CalendarClock },
  { name: "users", icon: Users },
  { name: "user", icon: User },
  { name: "user-plus", icon: UserPlus },
  { name: "contact", icon: Contact },
  { name: "chart-bar", icon: ChartBar },
  { name: "file-text", icon: FileText },
  { name: "settings", icon: Settings },
  { name: "search", icon: Search },
  { name: "bell", icon: Bell },
  { name: "plus", icon: Plus },
  { name: "clock", icon: Clock },
  { name: "phone", icon: Phone },
  { name: "mail", icon: Mail },
  { name: "lock", icon: Lock },
  { name: "check", icon: Check },
  { name: "circle-check", icon: CircleCheck },
  { name: "x", icon: X },
  { name: "ban", icon: Ban },
  { name: "pencil", icon: Pencil },
  { name: "trash-2", icon: Trash2 },
  { name: "funnel", icon: Funnel },
  { name: "shield-check", icon: ShieldCheck },
  { name: "key-round", icon: KeyRound },
  { name: "award", icon: Award },
  { name: "tag", icon: Tag },
  { name: "cake", icon: Cake },
  { name: "info", icon: Info },
  { name: "triangle-alert", icon: TriangleAlert },
  { name: "circle-x", icon: CircleX },
  { name: "send", icon: Send },
  { name: "download", icon: Download },
  { name: "log-out", icon: LogOut },
]

const AVATAR_SAMPLES = [
  "Ana Beatriz",
  "Bruno Costa",
  "Camila Duarte",
  "Diego Esteves",
  "Elaine Fontes",
  "Fábio Gomes",
]

const TABLE_ROWS = [
  { client: "Juliana Pereira", service: "Corte feminino", time: "09:00", status: "concluido" },
  { client: "Fernanda Lima", service: "Coloração", time: "13:00", status: "em_andamento" },
  { client: "Ricardo Alves", service: "Barba", time: "14:30", status: "confirmado" },
  { client: "Patrícia Nunes", service: "Escova", time: "16:00", status: "agendado" },
] as const

export default function StyleGuidePage() {
  return (
    <div className="flex min-h-full flex-1">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 bg-sidebar px-5 py-6 text-sidebar-foreground lg:flex">
        <Logo tone="inverse" />
        <nav aria-label="Seções do style guide" className="flex flex-col gap-1">
          <span className="mb-2 px-3 ht-eyebrow text-sidebar-subtle">Conteúdo</span>
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-lg px-3 py-2 text-[13px] font-medium text-sidebar-text transition-colors hover:bg-sidebar-accent hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <p className="mt-auto px-3 text-[11px] text-sidebar-subtle">HairTech 1.0 · Sistema de design v1</p>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-5xl flex-col gap-12">
          <header className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <AppIcon size={56} />
              <div>
                <p className="ht-eyebrow text-subtle">Design system</p>
                <p className="ht-h3 text-ink">HairTech Studio 1.0</p>
              </div>
            </div>
            <h1 className="font-heading text-5xl font-extrabold tracking-[-0.03em] text-ink">
              Style Guide
            </h1>
            <p className="max-w-2xl text-[15px] text-subtle">
              Fundamentos visuais e componentes de interface do sistema de agendamento e
              gestão de serviços capilares — cor, tipografia, espaçamento, ícones e os blocos
              que compõem cada tela.
            </p>
          </header>

          {/* 00 · Marca */}
          <Section
            id="marca"
            number="00"
            title="Marca"
            description="O símbolo é o glifo “scissors” da Lucide (traço 2.2), o mesmo usado na interface. O dourado aparece apenas no suporte do app icon — nunca no traço."
          >
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="items-center justify-center py-12">
                <Logo variant="stacked" />
              </Card>
              <Card className="items-center justify-center py-12">
                <Logo />
              </Card>
              <Card className="items-center justify-center py-12">
                <AppIcon size={96} />
              </Card>
              <div className="flex items-center justify-center rounded-xl bg-green-d py-12 shadow-sm">
                <Logo variant="stacked" tone="inverse" showVersion={false} />
              </div>
              <Card className="items-center justify-center py-12">
                <Logo variant="stacked" tone="mono" showVersion={false} />
              </Card>
              <Card className="justify-center">
                <CardContent className="flex flex-col gap-4">
                  <span className="ht-h3">Escalabilidade</span>
                  <div className="flex items-end gap-6">
                    {[48, 32, 24, 16].map((size) => (
                      <div key={size} className="flex flex-col items-center gap-2">
                        <LogoSymbol size={size} />
                        <span className="text-[11px] text-subtle">{size}px</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </Section>

          {/* 01 · Cores */}
          <Section
            id="cores"
            number="01"
            title="Cores"
            description="Verde como cor primária de marca e ação; dourado usado com parcimônia para destaque. Cores de status compartilham saturação e luminosidade — só o matiz muda."
          >
            <Subsection title="Marca">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {BRAND_COLORS.map((c) => (
                  <Swatch key={c.token} {...c} />
                ))}
              </div>
            </Subsection>
            <Subsection title="Neutros">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {NEUTRAL_COLORS.map((c) => (
                  <Swatch key={c.token} {...c} />
                ))}
              </div>
            </Subsection>
            <Subsection title="Status (uso semântico)">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {STATUS_COLORS.map((c) => (
                  <Swatch key={c.token} {...c} />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {STATUS_TINTS.map((c) => (
                  <Swatch key={c.token} {...c} />
                ))}
              </div>
            </Subsection>
            <Subsection title="Apoio">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {SUPPORT_COLORS.map((c) => (
                  <Swatch key={c.token} {...c} />
                ))}
              </div>
            </Subsection>
            <Subsection title="Toasts e notificações">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {FEEDBACK_COLORS.map((c) => (
                  <Swatch key={c.token} {...c} />
                ))}
              </div>
            </Subsection>
            <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
              <Subsection title="Sidebar">
                <div className="grid grid-cols-3 gap-3">
                  {SIDEBAR_COLORS.map((c) => (
                    <Swatch key={c.token} {...c} />
                  ))}
                </div>
              </Subsection>
              <Subsection title="Avatares">
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {AVATAR_COLORS.map((c) => (
                    <Swatch key={c.token} {...c} />
                  ))}
                </div>
              </Subsection>
            </div>
          </Section>

          {/* 02 · Tipografia */}
          <Section
            id="tipografia"
            number="02"
            title="Tipografia"
            description="Duas famílias: Schibsted Grotesk para títulos (personalidade, geometria) e Hanken Grotesk para interface e corpo (neutra, alta legibilidade em tabelas e formulários)."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <span className="ht-eyebrow text-subtle">Display</span>
                  <span className="font-heading text-3xl font-bold">Schibsted Grotesk</span>
                  <CardDescription>
                    Pesos 400–800 · usada em ht-h1, ht-h2, ht-h3 e valores numéricos de destaque.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <span className="ht-eyebrow text-subtle">UI / Corpo</span>
                  <span className="font-sans text-3xl font-bold">Hanken Grotesk</span>
                  <CardDescription>
                    Pesos 400–700 · usada em todo o corpo de texto, botões, tabelas e formulários.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
            <Card className="gap-0 py-0">
              {TYPE_SCALE.map((t) => (
                <div
                  key={t.cls}
                  className="grid items-center gap-2 border-b border-border px-6 py-5 last:border-0 md:grid-cols-[100px_1fr_220px_200px]"
                >
                  <code className="font-mono text-xs text-subtle-2">{t.cls}</code>
                  <span className={`${t.cls} text-ink`}>Agendamento confirmado com sucesso</span>
                  <span className="text-xs text-subtle">{t.spec}</span>
                  <span className="text-xs text-subtle-2 md:text-right">{t.use}</span>
                </div>
              ))}
            </Card>
          </Section>

          {/* 03 · Espaçamento */}
          <Section
            id="espacamento"
            number="03"
            title="Espaçamento, raio & elevação"
            description="Grid base de 8px (com passos de 4px para ajustes finos). Cantos consistentemente arredondados; sombras suaves para dar profundidade sem peso visual."
          >
            <Subsection title="Escala de espaçamento (px)">
              <Card>
                <CardContent className="flex items-end gap-4 overflow-x-auto">
                  {SPACING.map((s) => (
                    <div key={s} className="flex flex-col items-center gap-2">
                      <div className="w-8 rounded-sm bg-green-tint" style={{ height: s * 2 }} />
                      <span className="text-xs text-subtle tabular-nums">{s}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </Subsection>
            <div className="grid gap-6 md:grid-cols-2">
              <Subsection title="Raio de borda">
                <div className="flex gap-6">
                  {RADII.map((r) => (
                    <div key={r.token} className="flex flex-col items-center gap-2">
                      <div className={`size-16 border-2 border-ink bg-surface ${r.cls}`} />
                      <span className="text-xs font-semibold">{r.value}</span>
                      <code className="font-mono text-[11px] text-subtle-2">{r.token}</code>
                    </div>
                  ))}
                </div>
              </Subsection>
              <Subsection title="Elevação">
                <div className="flex flex-col gap-3">
                  {SHADOWS.map((s) => (
                    <div key={s.token} className="flex items-center gap-4">
                      <div className={`h-10 w-16 rounded-lg bg-surface ${s.token}`} />
                      <div className="flex flex-col">
                        <code className="font-mono text-xs font-semibold">{s.token}</code>
                        <span className="ht-sub">{s.use}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Subsection>
            </div>
          </Section>

          {/* 04 · Ícones */}
          <Section
            id="icones"
            number="04"
            title="Ícones"
            description="Biblioteca Lucide, peso de traço 2 (2.2 para o símbolo de marca). Uso consistente em toda a navegação, ações e estados."
          >
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {ICONS.map(({ name, icon: Icon }) => (
                <div
                  key={name}
                  className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface px-2 py-4 shadow-sm"
                >
                  <Icon className="size-5 text-green-d" strokeWidth={2} />
                  <span className="text-center text-[11px] text-subtle">{name}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* 05 · Botões */}
          <Section
            id="botoes"
            number="05"
            title="Botões"
            description="Um estilo primário de marca por tela. Ghost e outline para ações secundárias; danger reservado para exclusão/cancelamento."
          >
            <Subsection title="Variantes">
              <div className="flex flex-wrap items-center gap-3">
                <Button>
                  <Check /> Primário
                </Button>
                <Button variant="gold">
                  <Award /> Dourado
                </Button>
                <Button variant="outline">
                  <Pencil /> Outline
                </Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">
                  <Trash2 /> Danger
                </Button>
                <Button variant="link">Link</Button>
              </div>
            </Subsection>
            <Subsection title="Tamanhos">
              <div className="flex flex-wrap items-center gap-3">
                <Button>Padrão · 40px</Button>
                <Button size="sm">Pequeno · 34px</Button>
                <Button size="icon" aria-label="Novo agendamento">
                  <CalendarPlus />
                </Button>
                <Button size="icon-sm" variant="outline" aria-label="Buscar">
                  <Search />
                </Button>
              </div>
            </Subsection>
            <Subsection title="Estados">
              <div className="flex flex-wrap items-center gap-3">
                <Button>Normal</Button>
                <Button className="bg-green-d">Hover</Button>
                <Button disabled>Desabilitado</Button>
              </div>
            </Subsection>
          </Section>

          {/* 06 · Badges & avatares */}
          <Section
            id="badges"
            number="06"
            title="Badges & Avatares"
            description="Badges de status usam pastilhas coloridas com ponto indicador. Avatares usam paleta rotativa de 6 tons — sempre com iniciais, nunca fotos genéricas."
          >
            <Subsection title="Status de agendamento">
              <div className="flex flex-wrap gap-2">
                {APPOINTMENT_STATUSES.map((status) => (
                  <AppointmentStatusBadge key={status} status={status} />
                ))}
              </div>
            </Subsection>
            <Subsection title="Badges genéricos">
              <div className="flex flex-wrap gap-2">
                <Badge tone="gold">
                  <Award /> Destaque
                </Badge>
                <Badge tone="success">Ativo</Badge>
                <Badge tone="pending">Pendente</Badge>
                <Badge tone="neutral">Inativo</Badge>
                <Badge tone="info">
                  <Tag /> Coloração
                </Badge>
              </div>
            </Subsection>
            <Subsection title="Avatares — paleta de tons">
              <div className="flex flex-wrap items-center gap-3">
                {AVATAR_SAMPLES.map((name) => (
                  <Avatar key={name} name={name} size="lg" />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <Avatar name="Juliana Pereira" size="sm" />
                <Avatar name="Juliana Pereira" />
                <Avatar name="Juliana Pereira" size="lg" />
                <span className="ht-sub">A mesma pessoa mantém sempre a mesma cor.</span>
              </div>
            </Subsection>
          </Section>

          {/* 07 · Formulários */}
          <Section
            id="formularios"
            number="07"
            title="Campos de formulário"
            description="Altura de 42px, cantos suaves, foco em verde com halo. Ícones à esquerda para contexto; afixos e validações à direita."
          >
            <Card>
              <CardContent className="grid gap-6 md:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="sg-padrao">Padrão</FieldLabel>
                  <Input id="sg-padrao" placeholder="Digite aqui…" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="sg-email">Com ícone</FieldLabel>
                  <Input id="sg-email" type="email" icon={<Mail />} placeholder="seu@email.com" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="sg-tel" required>
                    Validado
                  </FieldLabel>
                  <Input
                    id="sg-tel"
                    type="tel"
                    icon={<Phone />}
                    defaultValue="(69) 99988-7766"
                    trailing={<CircleCheck className="text-success" />}
                    aria-describedby="sg-tel-help"
                  />
                  <FieldDescription id="sg-tel-help">Texto de ajuda abaixo do campo.</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="sg-erro">Com erro</FieldLabel>
                  <Input
                    id="sg-erro"
                    defaultValue="horário inválido"
                    icon={<Clock />}
                    aria-invalid
                    aria-describedby="sg-erro-msg"
                  />
                  <FieldError id="sg-erro-msg">Informe um horário no formato 00:00.</FieldError>
                </Field>
                <Field>
                  <FieldLabel htmlFor="sg-disabled">Desabilitado</FieldLabel>
                  <Input id="sg-disabled" disabled defaultValue="Administrador" icon={<Lock />} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="sg-busca">Busca</FieldLabel>
                  <Input id="sg-busca" type="search" icon={<Search />} placeholder="Buscar cliente…" />
                </Field>
                <Field className="md:col-span-2">
                  <FieldLabel htmlFor="sg-obs">Textarea</FieldLabel>
                  <Textarea id="sg-obs" placeholder="Observações…" />
                </Field>
              </CardContent>
            </Card>
          </Section>

          {/* 08 · Cards, tabelas & feedback */}
          <Section
            id="cards"
            number="08"
            title="Cards, tabelas & feedback"
            description="Cards com sombra sutil e borda de 1px. Tabelas com cabeçalho em caixa alta e hover discreto. Toasts para feedback pontual de ações."
          >
            <div className="grid gap-4 md:grid-cols-3">
              <StatCard label="Agendamentos hoje" value="19" icon={<CalendarDays />} trend={12} />
              <StatCard label="Faturamento do mês" value="R$ 8.420" icon={<ChartBar />} trend={-4} />
              <StatCard label="Clientes atendidos" value="142" icon={<Users />} />
            </div>

            <Card className="gap-0 py-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Serviço</TableHead>
                    <TableHead>Horário</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TABLE_ROWS.map((row) => (
                    <TableRow key={row.client}>
                      <TableCell>
                        <span className="flex items-center gap-3 font-semibold">
                          <Avatar name={row.client} size="sm" />
                          {row.client}
                        </span>
                      </TableCell>
                      <TableCell className="text-subtle">{row.service}</TableCell>
                      <TableCell className="tabular-nums">{row.time}</TableCell>
                      <TableCell>
                        <AppointmentStatusBadge status={row.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            <Card className="max-w-md">
              <CardHeader className="border-b">
                <CardTitle>Novo agendamento</CardTitle>
                <CardDescription>Escolha o serviço, o profissional e o horário.</CardDescription>
              </CardHeader>
              <CardContent className="ht-sub">
                Somente profissionais habilitados na especialidade do serviço são oferecidos.
              </CardContent>
              <CardFooter className="justify-end">
                <Button variant="ghost">Cancelar</Button>
                <Button>
                  <CalendarPlus /> Agendar
                </Button>
              </CardFooter>
            </Card>

            <Subsection title="Toasts">
              <ToastDemo />
            </Subsection>
          </Section>

          {/* 09 · Estados de tela */}
          <Section
            id="estados"
            number="09"
            title="Estados de tela"
            description="Carregamento, página não encontrada e erro (loading, not-found e error do Next). Tile com ícone no tom do estado, título, descrição curta e um único botão primário. Fora do painel, a marca aparece no topo."
          >
            <div className="grid gap-4 lg:grid-cols-3">
              <Subsection title="Carregamento">
                <Card className="min-h-80 py-0">
                  <LoadingScreen size="section" />
                </Card>
              </Subsection>
              <Subsection title="Não encontrado · 404">
                <Card className="min-h-80 py-0">
                  <StatusScreen
                    headingLevel="h2"
                    icon={<Compass />}
                    eyebrow="Erro 404"
                    title="Página não encontrada"
                    description="O endereço pode estar incorreto, ou a página foi removida."
                    actions={
                      <Button>
                        <ArrowLeft /> Voltar para o início
                      </Button>
                    }
                  />
                </Card>
              </Subsection>
              <Subsection title="Erro">
                <Card className="min-h-80 py-0">
                  <StatusScreen
                    headingLevel="h2"
                    tone="danger"
                    icon={<TriangleAlert />}
                    title="Não foi possível carregar esta tela"
                    description="Algo deu errado ao buscar os dados. Tente novamente."
                    actions={
                      <Button>
                        <RotateCw /> Tentar novamente
                      </Button>
                    }
                    footnote="Código do erro: 4029381"
                  />
                </Card>
              </Subsection>
            </div>
          </Section>

          <footer className="flex items-center justify-between border-t border-border pt-6 pb-4 ht-sub">
            <span>HairTech 1.0 — Style Guide</span>
            <LogoSymbol size={16} />
          </footer>
        </div>
      </main>
    </div>
  )
}
