# FarmaHosp — integração frontend/backend verificada no código

## Configuração

O cliente usa `VITE_API_URL` ou, por padrão, `https://farmahosp-backend.onrender.com/api`. `VITE_USE_MOCK=true` só ativa dados de demonstração em desenvolvimento; o build de produção sempre consulta a API.

Execute `npm ci`, configure `VITE_API_URL` quando necessário e rode `npm run build` ou `npm run dev` dentro de `frontend/`. Não coloque segredos em variáveis `VITE_*`.

## Rotas implementadas pelo backend

As rotas abaixo são montadas pelo servidor sob `/api`. As listas retornam arrays JSON diretos; os parâmetros de paginação enviados pelo cliente são ignorados pelo backend.

| Método | Rota | Contrato observado |
|---|---|---|
| POST | `/usuarios/login` | Envia `{ usuario, senha }`; retorna `{ usuario: { id, nome, email, matricula, unidade, perfil } }`. Login aceita e-mail ou matrícula; não retorna token. |
| POST | `/usuarios` | Envia `{ nome, email, matricula, unidade, perfil, senha }`; retorna `{ id, status, message }`. |
| GET | `/medicamentos` | Array de registros com `id`, `nome`, `lote`, `validade`, `preco`, `estoque`. |
| POST | `/medicamentos` | Envia `{ nome, lote, validade, preco, estoque }`; retorna o registro criado. |
| GET | `/prescricoes` | Array de prescrições abertas, com `status`, `criado_em` e `medicamentos` contendo `medicamento_id`, `quantidade_prescrita`, `quantidade_dispensada`, `quantidade_restante`, `nome`, `lote`, `validade`, `preco` e `estoque`. |
| GET | `/dispensacoes` | Array com `id`, `prescricao_id`, `leito`, `valor_total`, `criado_em` e `total_itens`. |
| POST | `/dispensacoes` | Envia `{ prescricao_id, medicamentos: [{ item_prescricao_id, quantidade }] }`; aceita `x-usuario-id` opcional e retorna `{ mensagem, dispensacao, status_prescricao }`. |
| GET | `/logs?limite=...` | Array de logs com `usuario_id`, `usuario_nome`, `acao`, `entidade`, `entidade_id`, `detalhes` e `criado_em`; o limite padrão é 100 e o máximo é 500. |
| GET/PUT/PATCH | `/usuarios`, `/usuarios/:id`, `/usuarios/:id/desativar` | O PUT exige `nome`, `email`, `matricula`, `unidade` e `perfil`; o PATCH desativa. |

O frontend converte números PostgreSQL recebidos como strings, não preenche nomes de pacientes/médicos ausentes e apresenta apenas os dados que as listagens realmente retornam. A API de medicamentos não envia status: a interface só classifica validade vencida e estoque zero com base nos campos existentes, sem inventar um limite de “estoque baixo”. O histórico não recebe itens detalhados: `total_itens` é a contagem de linhas dispensadas, não a quantidade de unidades.

## Bloqueios que dependem do backend

- **Dispensação:** `GET /prescricoes` não retorna `item_prescricao_id`, embora `POST /dispensacoes` exija esse ID. O frontend não tenta deduzi-lo de `medicamento_id` e bloqueia a seleção/baixa dos itens sem identificador. Menor alteração necessária: incluir `ip.id AS item_prescricao_id` na consulta de prescrições. A consulta também agrega dispensações por `medicamento_id`; para linhas repetidas do mesmo medicamento, o saldo deve ser correlacionado pelo ID individual do item.
- **Dados de prescrições:** a rota não inclui nome de paciente/médico nem faz JOIN com `leitos`. Ela retorna `SELECT *` da prescrição: se a tabela tiver `leito`, esse valor aparece; se tiver `leito_id`, a identificação textual não é fornecida.
- **Autenticação/autorização:** o login só retorna os dados do usuário e o estado local do frontend é perdido ao recarregar. O servidor não monta middleware de autenticação/autorização nas rotas. A proteção de navegação e o cabeçalho `x-usuario-id` não são controles de segurança; autorização efetiva deve ser feita no backend.
- **Cadastro de medicamentos:** o controller exige `req.usuario`, mas `medicamentoRouter` não aplica `autenticar`; o POST, portanto, não recebe essa propriedade pelas rotas atuais e responde 401. O frontend não consegue corrigir isso sem mudança no backend.
- **Esquema SQL:** os scripts versionados não correspondem a várias consultas atuais: não definem `leitos`/`leito_id`; `usuarios` não tem `matricula`/`unidade` e limita `perfil` a valores minúsculos, diferentes dos valores maiúsculos aceitos pelo service; `itens_dispensacao` usa `medicamento_id` em vez de `item_prescricao_id`; o constraint de status não permite `parcial`; e `dispensacoes.prescricao_id` é `UNIQUE` apesar do fluxo parcial criar mais de um registro. O script também declara `dispensacoes.leito NOT NULL`, campo não enviado no INSERT atual. A compatibilidade com a base implantada precisa ser confirmada pela equipe backend.
- **Idempotência:** `POST /dispensacoes` não implementa `Idempotency-Key`; o frontend não envia esse cabeçalho.

Nenhuma dessas limitações foi contornada com IDs inventados, nomes fictícios ou alterações no backend. A validação local executada é o TypeScript e o build Vite; não houve conexão a uma base/API implantada nem execução de uma dispensação real.
