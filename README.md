# FarmaHosp

**Sistema de Gestão Farmacêutica Hospitalar**

O FarmaHosp é uma aplicação web desenvolvida para auxiliar na gestão farmacêutica hospitalar, facilitando o controle de medicamentos, o acompanhamento de prescrições médicas e o processo de dispensação para pacientes internados.

O projeto busca contribuir para a organização dos processos farmacêuticos, promovendo maior controle de estoque, rastreabilidade das dispensações e segurança no gerenciamento das informações.

## Objetivo do projeto

Desenvolver uma solução que centralize as operações farmacêuticas hospitalares, permitindo que os profissionais acompanhem as prescrições, organizem o estoque de medicamentos e registrem as dispensações realizadas para cada leito.

## Funcionalidades

- **Dashboard:** painel com indicadores e informações operacionais.
- **Gestão de medicamentos:** cadastro, consulta e atualização do catálogo de medicamentos, incluindo lote, validade, preço e estoque.
- **Prescrições médicas:** consulta das prescrições associadas aos pacientes, médicos e leitos hospitalares.
- **Dispensação de medicamentos:** gerenciamento do carrinho de dispensação e registro dos medicamentos entregues.
- **Dispensação parcial:** possibilidade de realizar dispensações parciais de uma mesma prescrição.
- **Histórico:** consulta dos registros de dispensações realizadas.
- **Autenticação:** login com validação de credenciais e autenticação por JWT.
- **Controle de acesso:** gerenciamento de permissões conforme o perfil profissional.
- **Gestão de usuários:** cadastro, consulta, atualização e desativação de usuários.
- **Auditoria:** registro de operações para rastreabilidade das ações realizadas no sistema.
- **Acessibilidade:** recursos de acessibilidade e personalização visual, incluindo alternância de tema.

## Tecnologias utilizadas

### Frontend

- HTML5
- CSS3
- TypeScript
- Bootstrap 5
- Bootstrap Icons
- Chart.js
- Vite

### Backend

- Node.js
- TypeScript
- Express 5
- PostgreSQL
- Neon Database
- pg (node-postgres)
- JWT (JSON Web Token)
- bcryptjs
- CORS

### Ferramentas e infraestrutura

- Git e GitHub
- Visual Studio Code
- Postman
- Render
- Neon

## Arquitetura

O projeto utiliza uma arquitetura organizada em duas aplicações independentes: frontend e backend.

**Backend**

A API REST utiliza uma arquitetura em camadas, separando as responsabilidades da aplicação:

| Camada       | Responsabilidade                                        |
| ------------ | ------------------------------------------------------- |
| Routes       | Definição dos endpoints da API.                         |
| Controllers  | Recebimento das requisições e envio das respostas HTTP. |
| Services     | Implementação das regras de negócio.                    |
| Repositories | Comunicação com o banco de dados.                       |
| Domain       | Representação das entidades e regras do domínio.        |
| Middlewares  | Autenticação e controle de permissões.                  |

A comunicação com o PostgreSQL é realizada por meio da biblioteca `pg`, utilizando consultas SQL diretamente, sem a utilização de ORM.

As operações de dispensação utilizam transações SQL para preservar a integridade dos dados durante as operações no banco.

**Frontend**

O frontend foi desenvolvido com TypeScript, HTML, CSS e Vite, organizado por componentes, páginas, serviços, modelos, tipos e gerenciamento de estado.

A comunicação com o backend acontece por meio de requisições HTTP à API REST, com envio automático do token JWT nas operações autenticadas.

## Estrutura do projeto

```text
farmHosp/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── domain/
│   │   ├── middlewares/
│   │   ├── repositories/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── server.ts
│   │
│   ├── docs/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── models/
│   │   ├── mocks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   ├── styles/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## Como executar o projeto

### Pré-requisitos

- Node.js
- npm
- PostgreSQL ou banco PostgreSQL hospedado no Neon
- Git

### 1. Clone o repositório

```bash
git clone URL_DO_REPOSITORIO
```

```bash
cd farmHosp
```

### 2. Configuração do banco de dados

Crie um banco PostgreSQL e configure a variável de conexão.

Os scripts SQL necessários estão disponíveis em:

```text
backend/src/database/
```

Execute o script `database-tables.sql` para criar a estrutura inicial do banco de dados.

Os demais scripts da pasta podem ser utilizados conforme a necessidade de migração e preparação dos dados.

### 3. Configuração do backend

Entre na pasta:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

Na raiz do projeto, crie o arquivo `.env.local`:

```env
DATABASE_URL=sua_string_de_conexao_postgresql
JWT_SECRET=sua_chave_secreta
FRONTEND_URL=http://localhost:5173
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

A API ficará disponível em:

```text
http://localhost:3000
```

Para gerar a versão de produção:

```bash
npm run build
```

### 4. Configuração do frontend

Em outro terminal, entre na pasta:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Inicie o servidor:

```bash
npm run dev
```

O frontend ficará disponível em:

```text
http://localhost:5173
```

## Segurança

O sistema conta com mecanismos de segurança, incluindo:

- Autenticação baseada em JWT.
- Senhas armazenadas utilizando hash com bcryptjs.
- Middleware para validação de autenticação.
- Controle de acesso por perfil profissional.
- Proteção de rotas administrativas.
- Configuração de CORS.
- Registro de operações para auditoria.
- Uso de transações SQL em operações críticas.

## Documentação da API

A API REST possui documentação em formato OpenAPI, disponível no backend:

```text
backend/docs/api-docs.yaml
```

A documentação pode ser utilizada para consultar os endpoints, parâmetros e contratos das requisições.

## Equipe

Projeto desenvolvido de forma colaborativa como parte de uma iniciativa de formação em desenvolvimento Full Stack.

## Considerações finais

O FarmaHosp representa a aplicação prática de conhecimentos em desenvolvimento web, integração entre frontend e backend, modelagem de banco de dados, construção de APIs REST e organização de projetos de software.

Mais do que desenvolver uma aplicação, o projeto busca explorar como a tecnologia pode contribuir para a organização e eficiência dos processos na área da saúde.
