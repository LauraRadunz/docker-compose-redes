# Exercício 2 — Vaultwarden (gerenciador de senhas)

## Sobre a aplicação

[Vaultwarden](https://github.com/dani-garcia/vaultwarden) é uma implementação
open-source e leve do servidor Bitwarden, publicada oficialmente no Docker Hub em
[`vaultwarden/server`](https://hub.docker.com/r/vaultwarden/server). Permite criar
contas, salvar senhas e acessá-las via web ou pelo app oficial do Bitwarden
(apontando para o servidor local).

Foi escolhida por ser simples de configurar e demonstrar: é um único serviço, com
banco de dados SQLite embutido na própria imagem (não é necessário orquestrar um
banco de dados externo).

### Sobre a versão da imagem

O `compose.yaml` fixa a imagem em `vaultwarden/server:1.32.5` em vez de usar `latest`.
Isso é proposital: a partir de versões mais recentes do web vault (lançadas a partir
de novembro/dezembro de 2025), o próprio time do Bitwarden passou a bloquear qualquer
acesso via HTTP — inclusive em `localhost` —, exigindo HTTPS mesmo para uso local
(erro "Insecure URL not allowed. All URLs must use HTTPS"). Como configurar HTTPS
foge do escopo deste exercício (que é sobre containerização, não sobre certificados),
optamos por fixar uma versão anterior a essa mudança, que ainda permite o uso normal
via `http://localhost`.

## Serviço

- **vaultwarden**: aplicação principal (imagem oficial `vaultwarden/server:1.32.5`,
  ver observação sobre a versão fixada abaixo). Exposta ao host na porta definida em
  `HOST_PORT`.

## Persistência de dados

- `vw_data`: volume nomeado que guarda todo o estado da aplicação (banco de dados
  SQLite, chaves de criptografia e anexos) em `/data`.

Testado: após criar uma conta e salvar uma senha de teste, rodar `docker compose down`
seguido de `docker compose up` mantém a conta e a senha salva.

## Variáveis de ambiente

Configuradas via arquivo `.env`, criado a partir do `.env.example`:

| Variável | Descrição |
|---|---|
| `HOST_PORT` | Porta no host usada para acessar o Vaultwarden |
| `ADMIN_TOKEN` | Token de acesso ao painel `/admin` (gerar um valor seguro, ex.: `openssl rand -base64 48`) |



## Como executar

A partir da pasta do exercício:

```bash
cp .env.example .env   # no Windows: copy .env.example .env
# edite o .env e troque o ADMIN_TOKEN
docker compose up
```

Depois acesse `http://localhost:8080` (ou a porta definida em `HOST_PORT`). O painel de administração fica em `/admin`.
