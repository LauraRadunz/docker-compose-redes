# Blog Simples — Exercício 1

## Descrição

Aplicação de blog onde qualquer pessoa pode publicar posts e comentar nos posts de
outras pessoas, identificando-se apenas pelo nome que escolher na hora (sem
cadastro/login). Composta por três serviços containerizados:

- **frontend**: interface web em HTML/CSS/JS puro, servida por Nginx. Permite criar,
  visualizar, editar e excluir posts, além de comentar e excluir comentários (CRUD
  completo pela interface).
- **backend**: API REST em Node.js/Express, com CRUD completo de posts (criar, ler,
  atualizar, remover) e comentários (criar, remover).
- **db**: PostgreSQL, com os dados persistidos em volume nomeado.

## Arquitetura e redes

- `frontend_net`: conecta `frontend` e `backend`. O Nginx do frontend faz proxy das
  chamadas `/api/*` diretamente para o container `backend` (`http://backend:3000`),
  então o navegador nunca acessa o backend fora da rede do Docker — só a porta do
  **frontend** é publicada no host.
- `backend_net`: rede interna (`internal: true`) que conecta apenas `backend` e `db`.
  O banco não publica porta nenhuma e não é alcançável pelo frontend nem pelo host.

## Persistência de dados

O volume nomeado `db_data` guarda os arquivos do PostgreSQL. Após cadastrar posts e
comentários, rodar `docker compose down` seguido de `docker compose up` mantém tudo
salvo.

## Modelo de dados

- **posts**: `id`, `author_name`, `title`, `content`, `created_at`
- **comments**: `id`, `post_id` (referencia `posts`), `author_name`, `content`,
  `created_at`

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/posts` | Lista todos os posts |
| POST | `/api/posts` | Cria um novo post |
| GET | `/api/posts/:id` | Detalhe de um post + seus comentários |
| PUT | `/api/posts/:id` | Atualiza um post |
| DELETE | `/api/posts/:id` | Remove um post (e seus comentários) |
| POST | `/api/posts/:id/comments` | Adiciona um comentário a um post |
| DELETE | `/api/comments/:id` | Remove um comentário |

## Variáveis de ambiente

Definidas no arquivo `.env` (na raiz do projeto), criado a partir do `.env.example`:

| Variável | Descrição |
|---|---|
| `FRONTEND_PORT` | Porta no host usada para acessar o blog |
| `DB_NAME` | Nome do banco de dados PostgreSQL |
| `DB_USER` | Usuário do banco |
| `DB_PASSWORD` | Senha do banco |

## Como executar

A partir da raiz do projeto:

```bash
cp .env.example .env   # no Windows: copy .env.example .env
docker compose up
```

Depois acesse `http://localhost:8081`.