# Imagem de produção do front-end. Gerada no servidor, no deploy manual (veja docs/deploy.md):
#   docker build --build-arg NEXT_PUBLIC_APP_TIME_ZONE=America/Sao_Paulo -t hairtech-front:$TAG .

FROM node:24-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Variáveis NEXT_PUBLIC_* vão para o JavaScript do navegador no build: mudar exige build novo
ARG NEXT_PUBLIC_APP_TIME_ZONE=America/Sao_Paulo
ENV NEXT_PUBLIC_APP_TIME_ZONE=$NEXT_PUBLIC_APP_TIME_ZONE
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

FROM node:24-bookworm-slim
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app

# Saída standalone: server.js com só as dependências usadas, mais os arquivos estáticos
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

USER node
EXPOSE 3000

# Qualquer resposta abaixo de 500 conta como saudável (a tela de login não exige sessão)
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/login').then((r) => process.exit(r.status < 500 ? 0 : 1), () => process.exit(1))"]

CMD ["node", "server.js"]
