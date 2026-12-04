import type { Metadata } from "next";

import { Toaster } from "@/shared/components/ui/toast";

import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "HairTech",
    template: "%s · HairTech",
  },
  description:
    "HairTech 1.0 — agendamento e gestão de serviços para estabelecimentos de beleza.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Toaster>{children}</Toaster>
      </body>
    </html>
  );
}
