# OpsPilot Frontend

Frontend web do OpsPilot, construído com React, TypeScript e Vite. O projeto já entrega a fundação visual, autenticação JWT real, layout responsivo e o fluxo completo de gestão de tickets integrado ao backend.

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
│   ├── tickets/         # listagem, criação, detalhes, ações e auditoria
│   └── workspace/       # página inicial autenticada
├── lib/                 # cliente HTTP, JWT, sessão e utilitários
├── styles/
├── test/
└── types/
```

## Gestão de tickets

- `/tickets`: listagem responsiva, busca por título/identificação, filtros, ordenação e paginação client-side.
- `/tickets/new`: criação com serviços ativos e equipe opcional, conforme as permissões disponíveis.
- `/tickets/:ticketId`: detalhes, SLA, edição, prioridade, transições de status, atribuições, resolução, comentários e histórico.
- As mutações atualizam os caches de lista, detalhe e histórico com TanStack Query.
- Erros do backend seguem o contrato `ProblemDetail`; respostas `401` encerram a sessão.

### Endpoints integrados

```text
GET/POST /tickets
GET/PUT /tickets/{ticketId}
PATCH /tickets/{ticketId}/priority
PATCH /tickets/{ticketId}/status
PATCH /tickets/{ticketId}/assignee
PATCH /tickets/{ticketId}/team
POST /tickets/{ticketId}/resolve
GET/POST /tickets/{ticketId}/comments
GET /tickets/{ticketId}/history
GET /services
GET /teams
GET /teams/{teamId}/members
```

Todos os caminhos acima são relativos à base `/api/v1`.

## Limitações conhecidas do contrato atual

- `GET /tickets` retorna uma lista sem paginação ou filtros; busca, filtros, ordenação e paginação são feitos no cliente sobre o resultado recebido.
- Não existe endpoint para listar todos os usuários. A seleção e a resolução de nomes de responsáveis usam os membros das equipes, disponíveis apenas aos perfis autorizados pelo backend. Quando o nome não pode ser consultado, a interface mostra um rótulo amigável e nunca apresenta o UUID como nome.
- O endpoint de comentários devolve notas internas sem filtragem por papel. A interface as oculta para `CUSTOMER`, mas a garantia de confidencialidade precisa ser aplicada também no backend.
- A API informa os prazos de SLA, mas não um limiar de “próximo do vencimento”; a interface usa quatro horas para o aviso visual. Isso não pressupõe que um alerta de e-mail tenha sido enviado.

Os módulos de IA e dashboard continuam fora desta etapa. Itens ainda não integrados permanecem desabilitados; não existem páginas ou botões decorativos.
