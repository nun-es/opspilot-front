# OpsPilot Frontend

Frontend web do OpsPilot, construído com React, TypeScript e Vite. Esta primeira etapa entrega a fundação visual e técnica, autenticação JWT real e o layout autenticado responsivo.

## Requisitos

- Node.js 20.19 ou superior
- Backend OpsPilot disponível em `http://localhost:8080` (configurável)

## Executar localmente

```bash
cp .env.example .env.local
npm install
npm run dev
```

O Vite abre a aplicação em `http://localhost:3000` e encaminha `/api` para o backend. Para outro endereço, altere `VITE_API_PROXY_TARGET`. Em deploy, `VITE_API_URL` pode receber a URL completa terminada em `/api/v1`.

## Scripts

```bash
npm run dev       # servidor de desenvolvimento
npm run lint      # ESLint
npm test          # testes Vitest/Testing Library
npm run build     # TypeScript strict + build de produção
```

## Autenticação e segurança

- `POST /api/v1/auth/login` autentica o usuário.
- `GET /api/v1/auth/me` recupera perfil e tenant.
- Os papéis são lidos do claim `roles` emitido pelo backend.
- O token fica em memória e no `sessionStorage`, limitado à aba, para permitir restauração após um refresh.
- Respostas `401` encerram a sessão local automaticamente.
- Senhas nunca são persistidas.

O armazenamento no navegador não é tratado como proteção contra XSS. A autorização efetiva permanece no backend; a filtragem por papel na interface melhora apenas a experiência.

## Estrutura

```text
src/
├── app/                 # providers e rotas
├── components/
│   ├── brand/           # identidade visual
│   ├── layout/          # shell, sidebar e header
│   └── ui/              # componentes shadcn/ui
├── features/
│   ├── auth/            # contexto, API, schema, rota e login
│   └── workspace/       # página inicial autenticada
├── lib/                 # cliente HTTP, JWT, sessão e utilitários
├── styles/
├── test/
└── types/
```

## Escopo atual

Os módulos futuros aparecem desabilitados e identificados como “Em breve”; não existem links ou páginas decorativas. Eles serão habilitados somente quando cada fluxo real estiver integrado nas etapas seguintes.
