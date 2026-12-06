<p align="center">
  <img src="src/app/icon.svg" width="72" alt="HairTech" />
</p>

<h1 align="center">HairTech 1.0 · Front-end</h1>

<p align="center">
  Agendamento e gestão de serviços para estabelecimentos do segmento de beleza.
</p>

---

## Sobre o projeto

O **HairTech** substitui o controle manual de agenda por um processo digital centralizado: clientes, catálogo de serviços, profissionais e atendimentos em um só lugar. Este repositório contém a interface web da versão **1.0**.

O sistema é de uso **interno** do estabelecimento, com três perfis de acesso:

| Perfil | Responsabilidades |
| --- | --- |
| **Administrador** | Cadastros estruturais, criação de usuários, dias de trabalho dos profissionais, faturamento e auditoria |
| **Recepcionista** | Atendimento aos clientes, criação e confirmação de agendamentos, organização da agenda |
| **Profissional** | Acompanha os próprios atendimentos (iniciar, concluir, registrar não comparecimento) e informa a jornada de trabalho |

### Regras centrais

- **Sem cadastro público.** Apenas o Administrador cria usuários; o novo usuário recebe por e-mail um link de uso único para definir a própria senha.
- **Disponibilidade de horários** = dias autorizados pelo Administrador × faixas informadas pelo profissional (ou o turno padrão do estabelecimento) − agendamentos existentes. O serviço precisa caber inteiro em uma única faixa.
- **Especialidades.** Cada serviço exige uma especialidade; só profissionais habilitados aparecem na seleção.
- **Ciclo do agendamento:** `Agendado → Confirmado → Em andamento → Concluído`, além de `Cancelado` e `Não compareceu`. Confirmar é privativo de Administrador e Recepcionista; somente agendamentos confirmados podem ser iniciados; estados finais não admitem novas transições.
- **Visões derivadas.** Histórico do cliente, agenda (diária/semanal), faturamento e perfil são consultas sobre os agendamentos já registrados.
- **Auditoria imutável** de toda operação que altera dados (usuário, módulo, ação, descrição e data/hora), consultável apenas pelo Administrador.

### Fora do escopo da v1

Despesas, fluxo de caixa, contas a pagar/receber, lucro, pagamentos eletrônicos, comissões, descontos e multas · férias, folgas, ausências e feriados · indicadores de produtividade · notificações por SMS, WhatsApp ou push · operação multiestabelecimento.

---

## Stack

| | |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router) + React 19 |
| Linguagem | TypeScript (strict) |
| Estilo | Tailwind CSS 4 + tokens do design system em CSS variables |
| Componentes | [shadcn/ui](https://ui.shadcn.com) (estilo `base-nova`) sobre [Base UI](https://base-ui.com) |
| Ícones | [Lucide](https://lucide.dev) |
| Fontes | Schibsted Grotesk (títulos) e Hanken Grotesk (interface) via `next/font` |

## Como rodar

Pré-requisito: Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção (inclui checagem de tipos) |
| `npm run start` | Serve o build de produção |
| `npm run lint` | ESLint |
| `npm test` | Executa os testes uma vez (Vitest) |
| `npm run test:watch` | Testes em modo observação |

O style guide vivo fica em **[`/style-guide`](http://localhost:3000/style-guide)**.

### Variáveis de ambiente (`.env`)

| Variável | Descrição |
| --- | --- |
| `API_URL` | Endereço da API (só no servidor) |
| `NEXT_PUBLIC_APP_TIME_ZONE` | Fuso do estabelecimento, igual ao `APP_TIME_ZONE` da API (ex.: `America/Manaus`). Sem ela, `America/Sao_Paulo`. Vai para o navegador no build: depois de mudar, reinicie o `npm run dev` ou gere o build de novo |

### Deploy

Produção com Docker no servidor, ao lado da API: veja **[docs/deploy.md](docs/deploy.md)**.

---

## Estrutura de pastas

O projeto segue a organização **feature-based**: o código é agrupado por funcionalidade de negócio, não por tipo de arquivo.

```text
src/
├── app/                    # Rotas, layouts, providers globais e globals.css
│   ├── layout.tsx          # Fontes, metadata e <Toaster>
│   ├── globals.css         # Design tokens (cores, raio, sombras, tipografia)
│   ├── icon.svg            # Ícone do app (favicon)
│   └── style-guide/        # Documentação viva do design system
├── features/
│   └── appointments/       # Agendamentos
│       ├── components/
│       ├── types/
│       └── index.ts        # API pública da feature
└── shared/
    ├── components/
    │   ├── brand/          # Logo, símbolo e app icon
    │   ├── ui/             # Primitivos do design system (shadcn)
    │   └── stat-card.tsx
    └── utils/              # cn, getInitials…
```

**Regras práticas**

1. Tudo que pertence a uma única funcionalidade fica dentro de `features/<nome>/`.
2. Importe uma feature apenas pelo seu `index.ts` — nada de imports profundos.
3. Só promova algo para `shared/` quando for usado por mais de uma feature e não carregar regra de negócio.
4. Features não importam umas das outras; a composição acontece em `app/`.

Novos componentes do shadcn já são gerados em `src/shared/components/ui` (veja `components.json`):

```bash
npx shadcn@latest add dialog
```

---

## Design system

Fonte da verdade: *HairTech — Style Guide* e *HairTech — Sistema de Marca*. Todos os valores estão em [`src/app/globals.css`](src/app/globals.css) e documentados em `/style-guide`.

### Cores

Verde é a cor de marca e de ação; dourado é usado com parcimônia para destaque.

| Token | Hex | Utilitário Tailwind |
| --- | --- | --- |
| `--ht-green-d` Verde profundo | `#1E3D32` | `bg-green-d` |
| `--ht-green` Verde primário | `#2B5748` | `bg-green` · `bg-primary` |
| `--ht-green-tint` Verde claro | `#E6EFEA` | `bg-green-tint` |
| `--ht-gold` Dourado | `#C9A227` | `bg-gold` |
| `--ht-gold-l` Dourado claro | `#F0E2B6` | `bg-gold-l` |
| `--ht-bg` Canvas | `#F7F5F0` | `bg-canvas` · `bg-background` |
| `--ht-surface` Superfície | `#FFFFFF` | `bg-surface` · `bg-card` |
| `--ht-ink` Tinta | `#1A1A1A` | `text-ink` |
| `--ht-muted` Texto secundário | `#6B7280` | `text-subtle` |
| `--ht-muted-2` Texto terciário | `#9AA0AB` | `text-subtle-2` |
| `--ht-border` Borda | `#E5E7EB` | `border-border` |

**Status** (mesma saturação e luminosidade, só o matiz muda). Cada um tem a cor do texto/ponto e o fundo da pastilha (`-bg`):

| Status | Texto | Fundo | Utilitários |
| --- | --- | --- | --- |
| Confirmado | `#2B5748` | `#D6EEE1` | `text-st-confirm` · `bg-st-confirm-bg` |
| Concluído | `#8A6D12` | `#F6ECC4` | `text-st-done` · `bg-st-done-bg` |
| Em andamento | `#2563A8` | `#E3ECF6` | `text-st-progress` · `bg-st-progress-bg` |
| Cancelado | `#B23A3A` | `#F6E4E2` | `text-st-cancel` · `bg-st-cancel-bg` (borda `#EBD3D1`) |
| Pendente / Aviso | `#B8860B` | `#FBF3DD` | `text-st-pending` · `bg-st-pending-bg` |
| Agendado / Neutro / Não compareceu | `#6B7280` | `#F0F1F3` | `text-st-neutral` · `bg-st-neutral-bg` |

**Apoio:** sucesso/validado `#1F8A5B` sobre `#ECF7F1` (`text-success` · `bg-success-bg`), texto de avisos de sucesso `#14563A` (`text-success-ink`) · borda verde `#CFE2D7` (`border-green-border`) · texto sobre dourado `#3A2E06` (`text-gold-ink`) · dourado escuro `#B68C1C` (`bg-gold-d`, fim do gradiente do app icon).

**Toasts (tela 26):** borda, ícone e progresso do erro `#C0392B` sobre `#FBEBE9`, trilho `#F3D5D1` (`border-error` · `text-error` · `bg-error-bg` · `bg-error-track`) · fundo do ícone de informação `#EAF2FB` (`bg-info-bg`) e trilho `#D5E5F6` (`bg-info-track`) · trilho de aviso `#F1E3B6` (`bg-warning-track`). Sucesso usa `success`/`success-bg` com trilho `st-confirm-bg`; aviso usa `st-pending`/`st-pending-bg`.

**Painel de notificações (tela 27):** cabeçalho de grupo ("Hoje", "Ontem") `#FBFAF7` (`bg-group-bg`) · linha não lida `#FBFCFB` (`bg-unread-bg`).

**Agenda (telas 22 a 24):** fundo do card confirmado `#EAF2EC` (`bg-event-confirm-bg`) · fundo do card concluído `#FBF4DD` (`bg-event-done-bg`). Os demais cards reaproveitam tokens: em andamento `bg-info-bg`, cancelado `bg-error-bg`, agendado e não compareceu `bg-st-neutral-bg`; a borda esquerda e o título usam a cor do status, e a linha do horário atual usa `st-cancel`.

**Tabelas e modais:** divisor entre linhas `#EEEAE1` (`border-divider`) · fundo atrás de modais `#161E1B` (`bg-scrim/50`).

**Sidebar** (texto sobre o verde profundo): `#B9CCC2` · `#8FA89B` · `#6E8B7C` (`text-sidebar-text`, `-muted`, `-subtle`).

**Painel das telas de autenticação:** gradiente `#21443A` → `#1E3D32` → `#163027` (`from-panel-from via-green-d to-panel-to`) · texto `#C9D8D0` (`text-panel-text`) · secundário `#A9C0B4` (`text-panel-muted`).

**Avatares:** paleta rotativa `a1` `#2B5748` · `a2` `#B68C1C` · `a3` `#5E6B7A` · `a4` `#8A5A3E` · `a5` `#6A4E8A` · `a6` `#3E7A63`, escolhida de forma determinística a partir do nome.

> Os tokens de marca usam o prefixo `--ht-` para não colidir com as variáveis semânticas do shadcn (`--muted`, `--border`…), que apontam para eles.

### Tipografia

Utilitários com os mesmos nomes do style guide:

| Classe | Especificação | Uso |
| --- | --- | --- |
| `ht-h1` | Schibsted 700 · 26px | Títulos de página |
| `ht-h2` | Schibsted 600 · 18px | Títulos de card / modal |
| `ht-h3` | Schibsted 600 · 15px | Subtítulos de seção |
| `ht-body` | Hanken 400 · 14px | Texto padrão (aplicado no `body`) |
| `ht-sub` | Hanken 400 · 13px | Texto secundário / descrições |
| `ht-eyebrow` | Hanken 700 · 11px, caixa alta | Rótulos |
| `ht-stat` | Schibsted 800 · 28px | Valores numéricos de destaque |

### Espaçamento, raio e elevação

- Grid base de **8px**, com passos de 4px para ajustes finos (escala padrão do Tailwind).
- Raio: `rounded-sm` **7px** · `rounded-lg` **10px** (botões, inputs) · `rounded-xl` **14px** (cards).
- Sombras: `shadow-sm` (cards, botões, inputs) · `shadow-md` (elementos elevados) · `shadow-lg` (modais, sheets, toasts).

### Marca

O símbolo é o glifo `scissors` da Lucide com traço **2.2** — o mesmo da interface. Não rotacionar, não trocar as cores, não distorcer, não afinar o traço. O dourado aparece apenas no suporte do app icon.

```tsx
import { AppIcon, Logo, LogoSymbol } from "@/shared/components/brand/logo"

<Logo />                                  // lockup horizontal (cabeçalho/sidebar)
<Logo variant="stacked" />                // lockup primário
<Logo tone="inverse" />                   // sobre o verde profundo
<AppIcon size={48} />
```

---

## Componentes

| Componente | Caminho | Notas |
| --- | --- | --- |
| `Button` | `shared/components/ui/button` | Variantes `default` (primário), `gold`, `outline`, `ghost`, `destructive`, `link` · tamanhos `default` 40px, `sm` 34px, `icon`, `icon-sm` |
| `Input` | `shared/components/ui/input` | 42px · props `icon` (esquerda) e `trailing` (direita) · `aria-invalid` para erro |
| `Textarea` | `shared/components/ui/textarea` | Mesmo visual do input |
| `Field`, `FieldLabel`, `FieldDescription`, `FieldError` | `shared/components/ui/field` | Composição de campo; `FieldLabel required` mostra `*` |
| `Label` | `shared/components/ui/label` | |
| `Card` + partes | `shared/components/ui/card` | `size="sm"` para cards compactos |
| `Badge` | `shared/components/ui/badge` | Tons `success`, `done`, `info`, `danger`, `pending`, `neutral`, `gold` · prop `dot` |
| `Avatar` | `shared/components/ui/avatar` | Iniciais + cor derivada do nome · tamanhos `sm`, `default`, `lg` |
| `Table` + partes | `shared/components/ui/table` | Cabeçalho em `ht-eyebrow`, hover discreto |
| `Toaster`, `useToast` | `shared/components/ui/toast` | Base UI Toast · `success`, `warning`, `error`, `info` · borda lateral colorida e barra de progresso até o fechamento (pausa no hover) · empilha no canto inferior direito |
| `Dialog` + partes | `shared/components/ui/dialog` | Modal de formulário (540px) com cabeçalho, corpo rolável e rodapé · fundo `bg-scrim/50` |
| `AlertDialog` + partes | `shared/components/ui/alert-dialog` | Confirmação centralizada com ícone em círculo (`tone` `success`, `warning`, `danger`) e duas ações |
| `Sheet` + partes | `shared/components/ui/sheet` | Painel lateral (416px) que entra pela direita, para detalhes sem sair da lista · fundo `bg-scrim/40` · `SheetHeader actions` põe botões ao lado do fechar |
| `NotificationBell` | `features/notifications` | Sino da barra superior com ponto de não lidas; abre o painel de notificações (tela 27) |
| `FilterMenu` | `shared/components/ui/filter-menu` | Filtro em pílula ("Perfil: Todos ▾") com opção única · lista com rolagem (até ~8 opções visíveis) · busca no topo a partir de 8 opções (ou `searchable`), sem distinguir acentos |
| `DateFilter` | `shared/components/ui/date-filter` | Filtro de data em pílula ("Início: 01/06/2026 ▾") · `min`/`max` · aplica só ao confirmar |
| `StatCard` | `shared/components/stat-card` | Indicador com ícone e variação percentual |
| `AppointmentStatusBadge` | `features/appointments` | Mapeia os 6 estados do agendamento para o badge correto |

### Exemplos

```tsx
import { Mail } from "lucide-react"
import { Button } from "@/shared/components/ui/button"
import { Field, FieldLabel, FieldDescription } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"

<Field>
  <FieldLabel htmlFor="email" required>E-mail</FieldLabel>
  <Input id="email" type="email" icon={<Mail />} aria-describedby="email-help" />
  <FieldDescription id="email-help">O link de acesso será enviado para este endereço.</FieldDescription>
</Field>

<Button>Salvar</Button>
<Button variant="destructive">Cancelar agendamento</Button>
```

```tsx
"use client"
import { useToast } from "@/shared/components/ui/toast"

const toast = useToast()
toast.success({ title: "Agendamento confirmado", description: "Sex, 12 jun às 13:00." })
```

```tsx
import { AppointmentStatusBadge } from "@/features/appointments"

<AppointmentStatusBadge status="em_andamento" />
```

---

## Testes

Testes unitários com [Vitest](https://vitest.dev) e [Testing Library](https://testing-library.com), em ambiente `jsdom`.

- Cada teste fica **ao lado do arquivo que testa**: `button.tsx` → `button.test.tsx`.
- Prefira consultas por papel e rótulo acessível (`getByRole`, `getByLabelText`) a seletores de classe ou `data-testid`.
- Verifique comportamento e contrato (texto, estado, acessibilidade, variante aplicada), não detalhes internos de implementação.
- Configuração em [`vitest.config.mts`](vitest.config.mts) e [`vitest.setup.ts`](vitest.setup.ts) (matchers do `jest-dom` e limpeza entre testes).

O workflow [`CI`](.github/workflows/ci.yml) roda lint, testes e build em todo pull request e em pushes na `main`.

---

## Convenções

- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/pt-br/) em português — ex.: `feat(agenda): exibir visão semanal`.
- **Idioma:** código e identificadores em inglês; textos de interface em português (pt-BR).
- **Estilo:** use os tokens e utilitários do design system (`bg-green`, `text-subtle`, `ht-h2`…) em vez de cores ou tamanhos arbitrários.
- **Um botão primário por tela.** Ações secundárias usam `outline` ou `ghost`; `destructive` só para excluir/cancelar.
- **Acessibilidade:** botões só com ícone precisam de `aria-label`; campos ligam ajuda/erro via `aria-describedby`.
