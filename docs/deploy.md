# Deploy em produção

Como o front-end é publicado no servidor com Docker, ao lado da API ([hairtech-back](https://github.com/nnathalia/hairtech-back)).

← [Voltar ao README](../README.md)

## Como funciona

O deploy é manual e roda no próprio servidor, a partir de um `git clone`, igual ao da API:

1. `git pull` traz o código novo.
2. `docker build` gera a imagem a partir do [`Dockerfile`](../Dockerfile), com o hash do commit como tag. O Next.js gera a saída `standalone` (`output: "standalone"` no [`next.config.ts`](../next.config.ts)), então a imagem leva só o `server.js` e as dependências usadas.
3. `docker compose -f docker-compose.prod.yml up --wait` sobe a versão nova e espera o healthcheck (`GET /login`) passar.

| Item              | Valor                                                                        |
| ----------------- | ---------------------------------------------------------------------------- |
| Pasta no servidor | `/opt/hairtech/hairtech-front`                                               |
| Porta             | `127.0.0.1:3000` no servidor (ou `WEB_PORT`), para o proxy reverso           |
| Acesso à API      | Pela rede do compose da API (`hairtech-back_default`), em `http://api:3000`  |

O front só chama a API pelo servidor (Server Actions e Server Components): o navegador nunca acessa a API direto. Por isso o front entra na rede Docker da API e usa o nome do serviço, sem passar pelo proxy.

## Pré-requisitos

- A API já rodando no servidor ([deploy da API](https://github.com/nnathalia/hairtech-back/blob/main/docs/deploy.md)). A rede `hairtech-back_default` só existe depois que o compose da API sobe; confira com `docker network ls`.
- **HTTPS.** Em produção o cookie de sessão sai com `Secure`, e o navegador só o guarda em HTTPS. Acessando por `http://IP_DO_SERVIDOR`, o login responde mas a sessão não fica salva e você volta para a tela de login.

## Preparando o servidor

Faça isso uma vez, antes do primeiro deploy:

```bash
git clone https://github.com/nnathalia/hairtech-front.git /opt/hairtech/hairtech-front
cd /opt/hairtech/hairtech-front
cp .env.production.example .env
chmod 600 .env
```

Preencha o `.env` (o `git pull` nunca o altera):

| Variável                    | Em produção                                                                                                             |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `API_URL`                   | `http://api:3000`. Não use `localhost`: dentro do container ele aponta para o próprio front.                            |
| `NEXT_PUBLIC_APP_TIME_ZONE` | O mesmo `APP_TIME_ZONE` da API. Vai para o navegador **no build**: passe também em `--build-arg` (veja abaixo).         |
| `WEB_PORT`                  | Porta do servidor, em `127.0.0.1`. Opcional (padrão `3000`). Não use a da API (`3001`).                                 |
| `BACK_NETWORK`              | Rede do compose da API. Opcional (padrão `hairtech-back_default`); muda só se a pasta da API tiver outro nome.          |

No `.env` da **API**, `FRONTEND_URL` e `CORS_ORIGIN` devem ter o endereço público do front (com `https://`): é ele que vai nos links dos e-mails de primeiro acesso e de redefinição de senha.

## Fazendo o deploy

Na pasta da aplicação, no primeiro deploy e nas atualizações:

```bash
cd /opt/hairtech/hairtech-front
git pull

TAG=$(git rev-parse --short HEAD)
TZ_SALAO=$(sed -n 's/^NEXT_PUBLIC_APP_TIME_ZONE=//p' .env)
docker build --build-arg NEXT_PUBLIC_APP_TIME_ZONE="$TZ_SALAO" \
  -t hairtech-front:$TAG -t hairtech-front:latest .

IMAGE_TAG=$TAG docker compose -f docker-compose.prod.yml up -d --pull never --remove-orphans --wait web
```

Confira: `curl -I http://127.0.0.1:3000/login` deve responder `200`, e `docker compose -f docker-compose.prod.yml ps` mostrar o `web` como `healthy`. Se falhar, veja `docker compose -f docker-compose.prod.yml logs --tail 100 web`.

O build do Next.js usa bastante memória. Num servidor com 1 GB de RAM ou menos, ele pode ser encerrado sem mensagem clara (`exit code 137`); nesse caso, crie um swap antes de tentar de novo.

## Acesso externo e HTTPS

O front escuta só em `127.0.0.1:3000`. Publique-o com um proxy reverso com HTTPS (Caddy ou Nginx com Let's Encrypt) apontando para `http://127.0.0.1:3000`. Com o Caddy, por exemplo:

```caddyfile
app.seudominio.com.br {
	reverse_proxy 127.0.0.1:3000
}
```

<!-- PENDENTE: domínio definitivo do front -->

## Operação

Na pasta da aplicação (`cd /opt/hairtech/hairtech-front`):

| Tarefa                          | Comando                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| Ver o status                    | `docker compose -f docker-compose.prod.yml ps`                                              |
| Ver os logs                     | `docker compose -f docker-compose.prod.yml logs -f --tail 100 web`                          |
| Aplicar mudanças no `.env`      | `docker compose -f docker-compose.prod.yml up -d --force-recreate web`                      |
| Ver as versões disponíveis      | `docker image ls hairtech-front`                                                            |
| Voltar para uma versão anterior | `IMAGE_TAG=<hash do commit> docker compose -f docker-compose.prod.yml up -d --pull never web` |

Mudar `NEXT_PUBLIC_APP_TIME_ZONE` exige um build novo; as demais variáveis valem ao recriar o container.
