import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Logo } from "@/shared/components/brand/logo";
import { buttonVariants } from "@/shared/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
      <Logo variant="stacked" />
      <p className="max-w-md ht-sub">
        Agendamento e gestão de serviços para estabelecimentos de beleza.
      </p>
      <Link href="/style-guide" className={buttonVariants()}>
        Ver style guide <ArrowRight />
      </Link>
    </main>
  );
}
