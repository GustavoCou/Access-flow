# Backend do AccessFlow

## Antes de começar

Instala o Node.js (22.12 ou superior) e o Docker. Abre o Docker Desktop antes de correr os comandos.

## Como arrancar

### 1. Iniciar a base de dados

Abre um terminal na pasta principal do projeto, onde está o ficheiro `compose.yml`. Cria um ficheiro `.env` a partir do `.env.example`.

No PowerShell:

```powershell
Copy-Item .env.example .env
docker compose -f compose.yml -f compose.local.yml up -d --wait db
```

Se já tens um `.env`, mantém o que tens. O MySQL fica disponível em `127.0.0.1:3307`.

### 2. Iniciar o backend

No mesmo terminal, entra na pasta `Backend` e cria o `.env` dessa pasta. Se já existir, salta o comando `Copy-Item`.

```powershell
cd Backend
Copy-Item .env.example .env
npm ci
npm run db:migrate
npm run dev
```

O comando `npm run db:migrate` cria as tabelas e carrega os dados de demonstração. Se alteraste as credenciais do MySQL no `.env` da raiz, ajusta também `DB_NAME`, `DB_USER` e `DB_PASSWORD` no `.env` do `Backend`.

Deixa o terminal aberto e abre [http://127.0.0.1:3000/health](http://127.0.0.1:3000/health) no navegador. Se aparecer `{"status":"ok"}`, o backend arrancou.

## Perfis e estados iniciais

As migrações criam quatro perfis de utilizador e quatro estados para os pedidos.

| Perfil | Função |
| --- | --- |
| Colaborador | Submete pedidos de acesso e acompanha os seus pedidos. |
| Gestor | Aprova ou recusa os pedidos dos colaboradores que gere. |
| IT | Trata os pedidos aprovados e marca-os como concluídos. |
| Administrador | Gere os utilizadores e o catálogo de aplicações. |

| Estado | Significado |
| --- | --- |
| Pendente | O pedido foi submetido e aguarda decisão do gestor. |
| Aprovado | O gestor aprovou o pedido e este aguarda tratamento por IT. |
| Recusado | O gestor recusou o pedido. |
| Concluído | IT terminou o tratamento do pedido. |

## Contas de demonstração

| Perfil | Username |
| --- | --- |
| Colaborador | `colaborador` |
| Colaborador | `colaborador2` |
| Gestor | `gestor` |
| Gestor | `gestor2` |
| IT | `it` |
| Administrador | `admin` |

Palavra-passe das contas demo: `2026!`

A conta `gestor` é responsável por `colaborador` e a conta `gestor2` é responsável por `colaborador2`.