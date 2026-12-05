/**
 * Fuso do estabelecimento: precisa ser o mesmo `APP_TIME_ZONE` da API, para
 * "hoje" e "agora" baterem nos dois lados. Vem de `NEXT_PUBLIC_APP_TIME_ZONE`
 * (embutido no bundle do navegador no build); sem ela, São Paulo.
 */
export const APP_TIME_ZONE = process.env.NEXT_PUBLIC_APP_TIME_ZONE || "America/Sao_Paulo"
