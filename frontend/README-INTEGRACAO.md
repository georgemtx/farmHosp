> **Documento histórico.** Para a versão atual sem JWT, consulte `README-INTEGRACAO-RENDER.md`. Os contratos anteriores de cookies/sessão não são usados nesta versão.

# FarmaHosp — integração frontend/backend

## Execução
Node compatível com o Vite indicado no package-lock. Execute `npm ci`, copie `.env.example` para `.env`, `npm run build`, `npm run dev`. Modo demo: VITE_USE_MOCK=true; navegação livre, login e baixa reais desabilitados. Integração: VITE_USE_MOCK=false, VITE_API_URL=http://localhost:3000/api. Não coloque segredos em VITE_*.

## Contratos
Os tipos exatos estão em src/types. Todos os requests usam credentials: include. Backend deve autorizar por perfil e unidade, usar cookie HttpOnly/Secure em produção, configurar CORS com origem explícita e credentials, proteger operações mutáveis contra CSRF e validar entradas. O cadastro não concede privilégios automaticamente. GET /auth/me retorna 401 quando não autenticado. Não confiar na proteção de rotas do frontend como segurança.

| Método | Caminho relativo a /api | Entrada / retorno |
|---|---|---|
| POST | /auth/register | CadastroDTO → CadastroResponse |
| POST | /auth/login | LoginDTO → LoginResponse |
| GET | /auth/me | Usuario ou {usuario: Usuario} |
| POST | /auth/logout | 204 ou 200 |
| GET | /medicamentos | search, lote, status, page, limit → PaginatedResponse<Medicamento> |
| POST | /medicamentos | CriarMedicamentoDTO → Medicamento |
| GET | /prescricoes | {data: PrescricaoMedica[]} (lista completa das prescrições autorizadas) |
| GET | /prescricoes/:id | PrescricaoMedica ou {data: PrescricaoMedica} |
| POST | /dispensacoes | CriarDispensacaoDTO → DispensacaoResponse; Idempotency-Key obrigatório |
| GET | /dispensacoes | search, dataInicio, dataFim, page, limit → HistoricoResponse |
| GET | /dashboard/resumo | DashboardResponse ou {data: DashboardResponse} |

Valores monetários JSON numéricos; validade YYYY-MM-DD; timestamps ISO 8601 com offset. IDs inteiros positivos. Paginação com data e pagination no mesmo nível; resumo do histórico sobre todos os registros filtrados. Status conforme tipos. Cada lote deve pertencer a no máximo um item de uma mesma prescrição (modelo de carrinho atual). Se o backend permitir repetição, será necessário usar chave composta item+lote.

POST /dispensacoes: transação PostgreSQL com bloqueio dos lotes e itens prescritos, validação de estoque, validade, saldo, paciente e unidade, registro de preços históricos e baixa atômica; rollback integral em erro. Idempotency-Key deve ser persistida e vinculada a usuário e payload; repetição idêntica devolve o mesmo resultado. Conflitos 409; validação 400/422; erros JSON {message,code}. Frontend não baixa estoque localmente. Chave permanece em memória, não sobrevive a recarga; em resultado incerto consultar histórico antes de repetir. Dashboard: 7 dias incluindo zeros, contagem por lote, alertas sem duplicidade, prescrições abertas, últimos cinco registros concluídos; fuso hospitalar definido no backend.

## Revisão e testes
Corrigidos links duplicados e roteamento com parâmetros, login direcionado ao dashboard, sessão inicial e 401, limpeza de seleção no logout, cliente HTTP compartilhado, mock do dashboard derivado dos demais mocks, validade ISO, mensagens de estoque e proteção parcial contra reenvio incerto. Imagem local preservada. TypeScript 5.8.3 strict verificado com declarações auxiliares de bibliotecas, não equivale a build com dependências reais. npm ci offline falhou por pacote não cacheado; tentativa online não concluída. Testes browser e integração não realizados.

Antes de homologar: executar build real; testar login, sessão e logout; 401/403; prescrição via link com parâmetro; múltiplos lotes; saldo e concorrência; POST repetido com mesma chave; falha de rede; histórico após confirmação; dashboard após baixa; tema e mobile. Validar contratos com equipe backend e revisar proteção CSRF antes de produção.
