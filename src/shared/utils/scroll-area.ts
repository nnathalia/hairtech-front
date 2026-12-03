/**
 * Áreas com rolagem própria (tabelas de usuários, clientes, matriz de
 * permissões, histórico): a página fica na altura da janela e só a tabela rola.
 *
 * Barra fina, só com o polegar (sem as setas), no tom `subtle-2` do design
 * system e trilho transparente. Chrome/Edge/Safari usam `::-webkit-scrollbar`
 * (estilizar a barra já tira os botões de seta). Firefox, que não tem esses
 * pseudo-elementos, usa `scrollbar-width`/`scrollbar-color` — aplicados só lá,
 * porque no Chrome eles desligariam o `::-webkit-scrollbar`.
 *
 * As classes ficam por extenso para o Tailwind encontrá-las.
 */
export const SCROLL_AREA_CLASS =
  "min-h-0 overflow-auto [&::-webkit-scrollbar]:size-2 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-corner]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-subtle-2 [&::-webkit-scrollbar-track]:bg-transparent supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:var(--color-subtle-2)_transparent] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-width:thin]"

/** O mesmo, aplicado ao container interno do `Table` compartilhado (data-slot="table-container"). */
export const TABLE_SCROLL_AREA_CLASS =
  "*:data-[slot=table-container]:min-h-0 *:data-[slot=table-container]:overflow-auto *:data-[slot=table-container]:[&::-webkit-scrollbar]:size-2 *:data-[slot=table-container]:[&::-webkit-scrollbar-button]:hidden *:data-[slot=table-container]:[&::-webkit-scrollbar-corner]:bg-transparent *:data-[slot=table-container]:[&::-webkit-scrollbar-thumb]:rounded-full *:data-[slot=table-container]:[&::-webkit-scrollbar-thumb]:bg-subtle-2 *:data-[slot=table-container]:[&::-webkit-scrollbar-track]:bg-transparent *:data-[slot=table-container]:supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:var(--color-subtle-2)_transparent] *:data-[slot=table-container]:supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-width:thin]"

/** Cabeçalho que fica fixo enquanto a tabela rola (a linha inferior vira sombra para não sumir). */
export const STICKY_HEADER_CLASS =
  "[&_th]:sticky [&_th]:top-0 [&_th]:z-1 [&_th]:bg-surface [&_th]:shadow-[inset_0_-1px_0_var(--color-divider)] [&_tr]:border-0"
