import { Scissors } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Scissors className="size-5" />
          </div>
          <CardTitle className="text-xl">HairTech 1.0</CardTitle>
          <CardDescription>
            Next.js, TypeScript, Tailwind CSS, shadcn/ui e Lucide configurados.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Comece editando <code className="font-mono">src/app/page.tsx</code>.
        </CardContent>
        <CardFooter>
          <Button className="w-full">Começar</Button>
        </CardFooter>
      </Card>
    </main>
  );
}
