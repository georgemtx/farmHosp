# FarmaHosp — integração com API Render sem JWT

Esta versão parte do ZIP revisado enviado no projeto. Preserva HTML, CSS, TypeScript, Bootstrap, Vite, Chart.js e imagens locais. O contrato JSON real **não foi confirmado**: o ambiente de revisão não resolveu o DNS de farmahosp-backend.onrender.com. Os adaptadores usam o contrato anterior do frontend e alguns aliases comuns em snake_case; não são prova da compatibilidade com a API publicada.

## Executar

1. Extraia o ZIP e entre na pasta frontend (que contém package.json).
2. `npm ci` e `Copy-Item .env.example .env` no PowerShell. Se já existir `.env`, atualize-o manualmente em vez de sobrescrever.
3. `npm run build` e `npm run dev`. Acesse `http://localhost:5173/#/login`.
4. Use conta de teste autorizada pelo backend. Não use pacientes reais para homologação.

```env
VITE_API_URL=https://farmahosp-backend.onrender.com/api
VITE_USE_MOCK=false
```

Para usar dados fictícios, altere VITE_USE_MOCK=true e reinicie Vite. O modo mock não simula a autenticação real e não efetua dispensação real. A navegação no mock começa em #/dashboard quando não há hash. Não existe fallback automático para mocks em produção.

## Endpoints e hipóteses a validar

- POST /usuarios/login: envia `{email, senha}` (hipótese anterior); aceita `{usuario: {...}}`, `{user: {...}}`, usuário direto ou envelope `data`. Não exige token. O usuário precisa conter id, nome e perfil/role; unidade e matrícula podem estar ausentes. Identificação em memória, novo login ao recarregar. Logout local, sem revogação de sessão de servidor. Confirmar formato real com equipe.
- POST /usuarios: usa DTO existente `{nome,email,matricula,unidade,perfil,senha}`. Confirmar se a rota é pública ou requer admin e quais campos são obrigatórios. Não oferece perfil ADMIN no formulário de cadastro. Backend deve impedir escalada de privilégios.
- GET /medicamentos e POST /medicamentos: adaptador aceita id, nome, lote, validade, preco/preco_unitario, estoque e criadoEm/criado_em; números decimais em string aceitos. POST conserva `{nome,lote,validade,preco,estoque}`. Validar resposta do cadastro; frontend espera registro criado.
- GET /prescricoes: usa listagem inclusive para localizar ID. O adaptador exige médico, paciente/leito, status, itens, quantidade prescrita, quantidade dispensada e lotes identificáveis. Não deduz quantidade dispensada, nem associa lotes por aproximação; ambiguidades bloqueiam dispensação. Confirmar formato real em src/services/adapters.ts.
- POST /dispensacoes: conserva `{prescricaoId,pacienteId,leito,itens:[{itemPrescricaoId,medicamentoId,quantidade}]}`. Confirmar nomes, significado dos IDs, retorno e transação no banco. Envia Idempotency-Key; a garantia depende do backend. Em resultado incerto, bloqueia reenvio nesta aba (marcador sem dados de pacientes em sessionStorage), inclusive após recarregar. Somente após reconciliação pela equipe técnica, remover `farmahosp:dispensacao-pendente` da sessionStorage. Não é substituto de idempotência server-side e não cobre outras abas/dispositivos.
- GET /dispensacoes: histórico exige registros com paciente, médico, itens, valores e data. Adaptação do retorno real pode ser necessária; não inventa preço, ID ou quantidade. 
- Dashboard: combina as três listagens, calcula indicadores e últimos 7 dias (America/Fortaleza). Confirme semântica dos status, fuso hospitalar, completude das listagens e escopo por unidade. Lista apenas registros autorizados retornados pela API. Não consulta `/dashboard/resumo`.
- GET /usuarios, GET /usuarios/:id, PUT /usuarios/:id, PATCH /usuarios/:id/desativar e GET /logs?limite=50: telas administrativas condicionadas ao perfil ADMIN ou ADMINISTRADOR. Campos de edição de nome/e-mail e apresentação de logs são provisórios; confirmar payload PUT e estrutura de auditoria. Cadastro reaproveita a tela existente. Não há rota de exclusão.
- Listagens aceitam arrays diretos, envelope data ou chave nomeada, com `pagination.page` e `pagination.totalPages` quando fornecidos. Sem metadados, assume listagem completa; confirmar com o backend para evitar indicadores incompletos.

## Segurança e homologação

O cliente HTTP não envia Authorization nem cookies. A seleção de perfil, guard de navegação e menu administrativo são controles de interface, **não segurança de servidor**. Sem autorização efetiva no backend, usar exclusivamente dados fictícios em ambiente de testes, nunca informações reais de pacientes. Antes de produção, o servidor deve autenticar e autorizar cada operação, proteger dados por perfil/unidade e registrar autoria confiável. CORS não substitui autorização; deve aceitar a origem do frontend, Content-Type e Idempotency-Key, além de GET/POST/PUT/PATCH/OPTIONS. Erros HTTP 401/403 são exibidos pelos serviços; não existe evento de expiração JWT.

Validar: login sem token, credenciais inválidas, logout local, recarregamento, 401/403, CORS, estoque/validade, prescrição e limites, baixa atômica, histórico, duplicidade, dashboard, tema e dispositivos móveis. Testar POST apenas em ambiente e dados de teste autorizados.

## Resultado da revisão anterior (referência histórica)

- Verificação preliminar TypeScript 5.8.3 em strict, com declarações auxiliares temporárias para Vite/Bootstrap/Chart.js, pois o cache npm não continha todas as dependências. Nenhuma declaração auxiliar foi incluída no projeto.
- `npm ci --offline` falhou (ENOTCACHED zod). Build Vite e testes browser/E2E não realizados.
- Não foi possível consultar os contratos JSON da API publicada. Nenhuma operação de escrita foi realizada contra o Render. A validação real permanece pendente.
- Os READMEs anteriores foram preservados como registro do contrato original, mas este documento é a referência de integração atual.

## Alterações desta versão sem JWT

- Removidos token, setter, cabeçalho Bearer, exigência de token no login e evento de expiração JWT.
- Mantido usuário em memória, sem armazenamento de senha. Guard local preservado para navegação.
- Aviso de segurança na área administrativa.
- URL do Render e modo mock preservados. Contrato do login continua pendente de confirmação.

- Verificação desta versão: TypeScript 5.8.3 strict com declarações auxiliares temporárias, sem erros. npm ci offline falhou por zod não disponível em cache. Build Vite e testes de API não realizados nesta versão.
