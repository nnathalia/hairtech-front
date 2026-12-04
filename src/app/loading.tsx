import { LoadingScreen } from "@/shared/components/status-screen"

/**
 * Carregamento fora do painel (ex.: login → agenda, antes de o layout do
 * painel chegar). Dentro do painel vale o `(app)/loading.tsx`, com esqueleto.
 */
export default function Loading() {
  return <LoadingScreen />
}
