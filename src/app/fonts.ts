import { Hanken_Grotesk, Schibsted_Grotesk } from "next/font/google"

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
})

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
})

/**
 * Variáveis das fontes do style guide, para a tag `<html>`. Compartilhadas
 * pelo layout raiz e pelo `global-error.tsx`, que monta o próprio documento.
 */
export const fontVariables = `${schibsted.variable} ${hanken.variable}`
