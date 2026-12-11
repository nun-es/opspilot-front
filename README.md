# OpsPilot Frontend

Frontend web do OpsPilot, construído com React, TypeScript e Vite. O projeto entrega autenticação JWT, gestão de tickets, análise assistida por IA/RAG, monitoramento de SLA, dashboard gerencial e administração do workspace integrados ao backend.

**Versão atual:** [v1.0.0](https://github.com/nun-es/opspilot-front/releases/tag/v1.0.0), integrada à [OpsPilot API v1.0.0](https://github.com/nun-es/opspilot-api/releases/tag/v1.0.0).

## Requisitos

- Node.js 22 LTS recomendado (mínimo 20.19); a versão usada no CI está fixada em `.nvmrc` (`nvm use`)
- Backend OpsPilot disponível em `http://localhost:8080` (configurável)

## Executar localmente

```bash
cp .env.example .env.local
npm ci
npm run dev
```

O Vite abre a aplicação em `http://localhost:3000` e encaminha `/api` para o backend. Para outro endereço, altere `VITE_API_PROXY_TARGET`. Em deploy, `VITE_API_URL` pode receber a URL completa terminada em `/api/v1`.

## Scripts

```bash
npm run dev       # servidor de desenvolvimento
npm run lint      # ESLint
npm test          # testes Vitest/Testing Library
npm run build     # TypeScript strict + build de produção
npm run test:e2e  # testes Playwright
```

Com Node.js 25 ou superior, o Vitest desliga o `localStorage` global do próprio Node (`--no-experimental-webstorage`, configurado em `vite.config.ts`), que do contrário esconderia o armazenamento do jsdom nos testes. No Node 22 nada muda.

## Integração contínua

O workflow **Frontend CI** é executado em pushes para `main` e pull requests destinados a `main`. Ele usa Node.js 22 LTS, cache do npm e executa, em ordem:

```bash
npm ci
npm run lint
npm test
npm run build
```

Qualquer falha interrompe o job. O status pode ser consultado na aba **Actions** do repositório, no workflow `.github/workflows/ci.yml`.

O workflow manual **End-to-end tests** recebe um branch, tag ou commit do backend, inicia PostgreSQL e RabbitMQ, executa a API real e roda o Playwright. Relatório, screenshots, vídeos, traces e log do backend são enviados como artifacts quando disponíveis.

## Testes end-to-end

A suíte em `e2e/` usa Playwright com TypeScript, seletores acessíveis e tenants únicos por teste. Screenshots são gerados em falhas; traces e vídeos são retidos em falhas. Não há `sleep` fixo nos testes.

Os cenários de autenticação, criação e ciclo de tickets, filtros, paginação e isolamento entre tenants usam API e PostgreSQL reais. Perfis de autorização e estados de interface de incidentes/IA usam respostas determinísticas interceptadas no navegador, pois criar esses estados exigiria tokens de convite, correlação assíncrona e um modelo externo. Assim, a suíte de IA nunca depende da saída não determinística do Ollama.

Os specs com API real criam, por conta, um serviço gerenciado e políticas de SLA `HIGH` e `CRITICAL`, pois o fluxo de tickets eleva a prioridade e a API exige uma política para a nova prioridade. Nos specs interceptados de incidentes, uma rota de fallback responde `404` a qualquer chamada não mockada: sem ela, a chamada chegaria à API real com o token fictício, receberia `401` e encerraria a sessão.

Primeiro, no repositório do backend, configure `.env`, inicie PostgreSQL e RabbitMQ e execute a API com JDK 21:

```bash
docker compose up -d postgres rabbitmq

set -a
source .env
set +a

SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/${POSTGRES_DB}" \
SPRING_DATASOURCE_USERNAME="${POSTGRES_USER}" \
SPRING_DATASOURCE_PASSWORD="${POSTGRES_PASSWORD}" \
SPRING_RABBITMQ_LISTENER_SIMPLE_AUTO_STARTUP=false \
./mvnw spring-boot:run
```

Depois, no frontend:

```bash
npm ci
npm run test:e2e:install
npm run test:e2e
```

O Playwright inicia e encerra o Vite automaticamente. Para apontar para um frontend já iniciado, use `E2E_BASE_URL` e `E2E_SKIP_WEB_SERVER=1`. Os testes não apagam dados nem volumes; cada execução usa nomes e e-mails fictícios únicos.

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
│   └── ui/              # componentes shadcn/ui e diálogo de confirmação compartilhado
├── features/
│   ├── auth/            # contexto, API, schema, rota e login
│   ├── admin/           # equipes, serviços, SLA e convites de usuários
│   ├── ai-analysis/     # análise assíncrona, revisão e referências RAG
│   ├── attachments/     # anexos de tickets via URLs pré-assinadas
│   ├── dashboard/       # indicadores, tendências, SLA, equipes e filtros
│   ├── feature-flags/   # recursos habilitados pelo backend
│   ├── incidents/       # central, detalhes, correlação e copiloto de contenção
│   ├── organization/    # dados da organização
│   ├── profile/         # perfil e troca de senha
│   ├── settings/        # aparência e temas
│   ├── sla/             # alertas paginados e histórico por ticket
│   ├── tickets/         # listagem, criação, detalhes, ações e auditoria
│   └── workspace/       # página inicial autenticada
├── lib/                 # cliente HTTP, JWT, sessão, retorno às listas e utilitários
├── styles/
├── test/
└── types/
```

## Gestão de tickets

- `/tickets`: listagem responsiva, busca por título/identificação, filtros, ordenação e paginação no servidor.
- Busca, filtros, ordenação e página ficam na URL (`/tickets?q=pix&status=OPEN&priority=HIGH&team=…&sort=priority-desc&page=2`). Valores padrão são omitidos e valores inválidos voltam ao padrão. Ao abrir um ticket, a lista envia sua URL como estado de navegação; o link "Voltar para tickets" e o botão voltar do navegador restauram a lista filtrada. O retorno só aceita caminhos da própria lista. Clicar em "Tickets" na sidebar com a lista aberta limpa os filtros.
- `/tickets/new`: criação com serviços ativos e equipe opcional, conforme as permissões disponíveis.
- `/tickets/:ticketId`: detalhes, SLA, edição, prioridade, transições de status, atribuições, resolução, comentários e histórico.
- Fechar ou cancelar um ticket exige confirmação em diálogo; nenhum fluxo usa `window.confirm`.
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
GET /tickets/{ticketId}/ai-analysis
POST /tickets/{ticketId}/ai-analysis/accept
POST /tickets/{ticketId}/ai-analysis/reject
GET /sla-alerts
GET /sla-alerts/{alertId}
GET /tickets/{ticketId}/sla-alerts
GET /dashboard/overview
GET /dashboard/sla
GET /dashboard/teams
GET /dashboard/trends
GET /incidents
GET /incidents/summary
GET /incidents/stream
GET /incidents/by-ticket/{ticketId}
GET /incidents/{incidentId}
GET /incidents/{incidentId}/history
POST /incidents/{incidentId}/confirm
POST /incidents/{incidentId}/reject
PATCH /incidents/{incidentId}/status
PATCH /incidents/{incidentId}/severity
POST /incidents/{incidentId}/tickets
DELETE /incidents/{incidentId}/tickets/{ticketId}
GET /incidents/{incidentId}/containment
POST /incidents/{incidentId}/containment/recommendations
```

Todos os caminhos acima são relativos à base `/api/v1`.

## Administração

- `/teams` e `/teams/:teamId`: cadastro de equipes e gerenciamento de membros para `ADMIN` e `MANAGER`.
- `/services`: cadastro, edição e situação dos serviços gerenciados.
- `/sla-policies`: políticas por serviço e prioridade, com prazos preservados em minutos no contrato.
- `/users`: consulta e convite de usuários, exclusiva para `ADMIN`.
- `/activate?token=...`: ativação pública da conta convidada e definição da senha.
- Ações que excluem ou alteram estado de forma relevante usam o diálogo compartilhado `components/ui/confirm-action-dialog`, com variante destrutiva (padrão) ou neutra.

O endpoint adicional `GET /users` retorna somente dados não sensíveis do tenant autenticado e é usado pelo seletor completo de membros para administradores.

## Limitações conhecidas do contrato atual

- `GET /tickets` usa paginação e filtros no servidor. A interface envia `page`, `size`, `search`, `status`, `priority`, `teamId` e `sort`, preservando o isolamento por tenant no backend.
- `GET /users` lista dados não sensíveis somente para administradores. Para outros perfis, a resolução de nomes de responsáveis usa os membros das equipes disponíveis e mostra um rótulo amigável quando o nome não pode ser consultado.
- Não existe endpoint em lote para carregar os tickets referenciados pelo RAG. As consultas individuais usam as mesmas chaves de cache dos detalhes dos tickets, evitando downloads repetidos.
- A análise é criada assincronamente pelo backend. Quando ainda não existe, a interface informa a ausência; não oferece reprocessamento porque esse endpoint não está disponível.

Os comentários internos são filtrados e bloqueados para `CUSTOMER` no backend. A situação de WARNING usa `firstResponseWarningAt` e `resolutionWarningAt`, calculados pela política real de SLA; o histórico de notificações permanece separado da situação atual do prazo.

O dashboard gerencial aceita os filtros reais `from`, `to`, `teamId` e `priority`, mantém o período na URL e restringe o acesso a `ADMIN` e `MANAGER`. Itens administrativos ainda não integrados permanecem desabilitados; não existem páginas ou botões decorativos.

## Incidentes

- `/incidents`: central com resumo (sugestões, ativos, resolvidos), busca, filtros de status e severidade, ordenação e paginação. Busca, filtros e página ficam na URL (`q`, `status`, `severity`, `sort`, `page`), com o mesmo retorno a partir do detalhe descrito para tickets.
- `/incidents/:incidentId`: detalhes com status e severidade traduzidos, explicação da correlação, tickets relacionados, histórico e copiloto de contenção. As atualizações chegam pelo stream SSE.
- `ADMIN` e `MANAGER` confirmam ou rejeitam sugestões, iniciam a investigação, resolvem, reabrem e alteram a severidade. Confirmar, rejeitar, resolver e remover um ticket do incidente exigem confirmação em diálogo.
- Para associar um ticket, a busca por título ou código lista os tickets disponíveis (exceto os já associados), com um botão "Adicionar" em cada resultado; não é preciso informar o UUID.
- O histórico mostra a ação e a data; o contrato atual não informa quem executou a ação nem os valores anteriores.

## Copiloto de Contenção

Na página de detalhes do incidente, o painel mostra indicadores e prioridades calculados pelo backend. As recomendações são solicitadas pelo usuário e exibem links para os tickets atuais e casos históricos que as sustentam. Os prazos aparecem em dias, horas e minutos ("Vence em 5 h 40 min", "Vencido há 1 h 35 min"). Se o modelo estiver indisponível, os indicadores e a ordem dos tickets continuam visíveis. O painel indica quando uma análise ficou desatualizada e permite solicitar outra; o servidor reaproveita o resultado quando o contexto permanece válido.

## Demonstração local

Para demonstrar todos os componentes, inicie o backend completo com `docker compose up --build -d`, aguarde os health checks e o download dos modelos do Ollama e execute:

```bash
npm ci
npm run dev
```

Acesse `http://localhost:3000`. Como ainda não existe tela pública de cadastro, crie a primeira organização por `POST /api/v1/organizations` no Swagger do backend (`http://localhost:8080/swagger-ui.html`). Em seguida, faça login com esse administrador e demonstre, nesta ordem: serviço gerenciado, política de SLA, equipes/usuários, criação e acompanhamento de ticket, comentários, indicadores de SLA, análise de IA e incidentes. Use somente dados fictícios de desenvolvimento.
