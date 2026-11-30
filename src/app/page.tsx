import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CurrentUserCard, CurrentUserCardSkeleton } from "@/features/auth";
import { Logo } from "@/shared/components/brand/logo";
import { buttonVariants } from "@/shared/components/ui/button";

// Rota protegida: o proxy manda visitantes ao login e o CurrentUserCard
// valida a sessão na API. Vira o painel quando ele existir.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
      <Logo variant="stacked" />
      <p className="max-w-md ht-sub">
        Agendamento e gestão de serviços para estabelecimentos de beleza.
      </p>
      <Suspense fallback={<CurrentUserCardSkeleton />}>
        <CurrentUserCard />
      </Suspense>
      <Link href="/style-guide" className={buttonVariants({ variant: "outline" })}>
        Ver style guide <ArrowRight />
      </Link>
    </main>
  );
}
