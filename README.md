<h1 align="center">Docker Compose: redes, volumes e proxy reverso</h1>
<p align="center">Dois ambientes multi-container, com redes isoladas e dados que sobrevivem ao <code>docker compose down</code></p>
<p align="center"><em>Two Docker Compose setups: a three-tier blog with an internal-only database network, and a self-hosted password manager</em></p>

<p align="center">
  <img src="https://img.shields.io/badge/Docker_Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose">
  <img src="https://img.shields.io/badge/Nginx-proxy_reverso-009639?logo=nginx&logoColor=white" alt="Nginx">
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white" alt="Node.js + Express">
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 16">
  <img src="https://img.shields.io/badge/Vaultwarden-175DDC?logo=bitwarden&logoColor=white" alt="Vaultwarden">
  <img src="https://img.shields.io/badge/licença-MIT-blue" alt="Licença MIT">
</p>

---

> **English summary:** Second-term assignment for a Computer Networks class. Exercise 1 is a blog split into three containers (Nginx frontend, Node.js/Express API, PostgreSQL). The database sits on an `internal` Docker network that neither the host nor the frontend can reach; only the frontend port is published and Nginx proxies `/api` to the backend. Exercise 2 self-hosts Vaultwarden (a Bitwarden-compatible password manager) with a named volume for persistence and a pinned image version. Documentation in Portuguese.

Trabalho do 2º bimestre de **Redes de Computadores**. O objetivo era containerizar aplicações pensando em **quem enxerga quem** na rede e em como os dados persistem.

| Exercício | O que é | Destaques |
|---|---|---|
| [Blog simples](exercicio1-blog-simples/blog-simples) | Blog com posts e comentários, em três containers | Rede interna para o banco, Nginx como proxy reverso, *healthcheck*, volume nomeado |
| [Vaultwarden](exercicio2-vaultwarden/ex2-vaultwarden) | Gerenciador de senhas compatível com o Bitwarden, hospedado localmente | Volume nomeado, versão da imagem fixada de propósito, token de admin por variável de ambiente |

## Exercício 1: arquitetura do blog

```mermaid
flowchart LR
    N[Navegador] -- porta 8081 --> F[frontend<br/>Nginx]
    subgraph frontend_net
        F -- /api --> B[backend<br/>Node.js + Express]
    end
    subgraph backend_net ["backend_net (internal)"]
        B --> D[(db<br/>PostgreSQL)]
    end
    D --- V[(volume db_data)]
```

- **Só a porta do frontend é publicada.** O navegador nunca fala direto com o backend: o Nginx recebe as chamadas para `/api` e repassa para o container `backend`.
- **O banco fica numa rede `internal`.** A `backend_net` conecta apenas o backend e o banco e não tem saída para fora. Nem o host nem o frontend conseguem alcançar o PostgreSQL.
- **O backend espera o banco ficar pronto.** O `depends_on` usa `condition: service_healthy`, ligado a um *healthcheck* com `pg_isready`, para o backend não tentar conectar antes da hora.
- **Os dados persistem.** O volume `db_data` mantém posts e comentários depois de um `docker compose down` seguido de `up`.

## Exercício 2: Vaultwarden

O Vaultwarden roda num único container, com o banco SQLite embutido e todo o estado guardado no volume `vw_data`.

A imagem está fixada na versão `1.32.5`, e não em `latest`, de propósito: versões mais novas do cofre web passaram a exigir HTTPS até em `localhost`, e configurar certificados fugia do escopo do exercício. A explicação completa está no [README do exercício](exercicio2-vaultwarden/ex2-vaultwarden/README.md).

## Rodando

É preciso ter o **Docker** com o **Docker Compose**. Em cada exercício:

```bash
cp .env.example .env   # no Windows: copy .env.example .env
docker compose up
```

| Exercício | Endereço |
|---|---|
| Blog simples | `http://localhost:8081` |
| Vaultwarden | `http://localhost:8080` |

## Autoras

- Laura Radünz Pedro
- Julia Miranda Lima

Estudantes do Técnico em Informática Integrado ao Ensino Médio, IFPR – Campus Cascavel (2026).

## Licença

Copyright © 2026 Laura Radünz Pedro e Julia Miranda Lima.

Este projeto está sob a licença MIT. Veja o arquivo [`LICENSE`](LICENSE).

*This project is licensed under the MIT License. See [`LICENSE`](LICENSE).*
