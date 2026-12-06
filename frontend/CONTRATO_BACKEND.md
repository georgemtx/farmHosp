# FarmaHosp — Contrato de integração frontend/backend v1 (proposta)

Base URL: `http://localhost:3000/api`. JSON UTF-8, camelCase. O frontend existente usa IDs inteiros, preços numéricos em BRL, validade `YYYY-MM-DD` e timestamps ISO 8601 com fuso. Não enviar valores monetários como strings. Dados fictícios para desenvolvimento. O backend é a fonte de verdade.

## 1. Catálogo existente (preservar)

`GET /medicamentos?search=&lote=&status=&page=1&limit=10` retorna `{ "data": [Medicamento], "pagination": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 } }`. Filtros opcionais, paginação baseada em 1. Status: DISPONIVEL, ESTOQUE_BAIXO, SEM_ESTOQUE, VENCIDO. `POST /medicamentos` recebe `{nome,lote,validade,preco,estoque}` e retorna Medicamento com HTTP 201. Medicamento representa uma linha de estoque (um lote), não o produto abstrato.

## 2. Prescrições (somente leitura no frontend)

`GET /prescricoes` HTTP 200 retorna `{ "data": [Prescricao] }` (lista completa no MVP). `GET /prescricoes/:id` HTTP 200 retorna diretamente um objeto Prescricao, HTTP 404 se inexistente. Ambos retornam o mesmo formato, incluindo lotes e estoque atuais. Exemplo:

```json
{
  "id": 1,
  "medico": {"id": 10, "nome": "Dra. Ana (fictício)", "especialidade": "Cardiologia"},
  "paciente": {"id": 20, "nome": "Paciente fictício", "leito": "UTI-012", "setor": "UTI"},
  "status": "PENDENTE",
  "criadoEm": "2026-12-05T14:30:00Z",
  "medicamentos": [
    {"id": 101, "nomeMedicamento": "Medicamento exemplo", "dosagem": "Conforme prescrição", "quantidade": 6, "quantidadeDispensada": 0,
     "lotes": [
       {"id": 1, "nome": "Medicamento exemplo", "lote": "LOT001", "validade": "2027-12-01", "preco": 4.5, "estoque": 10, "status": "DISPONIVEL", "criadoEm": "2026-12-01T10:00:00Z"}
     ]}
  ]
}
```

Status: PENDENTE, PARCIALMENTE_DISPENSADA, DISPENSADA, CANCELADA. Quantidades inteiras em unidades de estoque, não em mg. `lotes: []` quando não há correspondência. Cada lote pertence a um único item da mesma prescrição neste MVP; consolidar itens equivalentes no backend ou evoluir a chave do carrinho. Relacionar produto/apresentação e lote por IDs, não por nome. O campo dosagem é informativo, não calculado pelo frontend. Prescrições são criadas/seedadas no backend; nenhum POST de prescrição é necessário no frontend.

## 3. Finalização

`POST /dispensacoes`, cabeçalho `Idempotency-Key: <UUID>`. Corpo:

```json
{"prescricaoId":1,"pacienteId":20,"leito":"UTI-012","itens":[{"itemPrescricaoId":101,"medicamentoId":1,"quantidade":2}]}
```

`medicamentoId` é o ID da linha de estoque/lote. `itemPrescricaoId` identifica a linha prescrita. O cliente não envia preço. Resposta HTTP 201 (ou 200 em replay idempotente):

```json
{"id":18,"prescricaoId":1,"pacienteNome":"Paciente fictício","leito":"UTI-012","valorTotal":9,"criadoEm":"2026-12-05T15:00:00Z","itens":[{"medicamentoId":1,"nome":"Medicamento exemplo","lote":"LOT001","quantidade":2,"precoUnitario":4.5,"subtotal":9}]}
```

Regras: autenticar e autorizar operador; validar prescrição aberta, paciente/leito, itens e lotes correspondentes; quantidade inteira positiva, não exceder estoque nem saldo prescrito somando todos os lotes; bloquear vencidos e lotes indisponíveis; calcular valores no servidor com NUMERIC; executar tudo em uma transação PostgreSQL com bloqueios de linhas (ordem determinística), inserir histórico e itens, baixar estoque, atualizar quantidade dispensada e status. Rollback integral em falha. Proposta MVP aceita dispensação parcial: status PARCIALMENTE_DISPENSADA até todos os itens estarem completos. Confirmar com equipe. Idempotência persistida por operador/chave, mesma chave e mesmo payload retorna resultado anterior; payload diferente retorna 409. Evitar duplicação concorrente. Frontend reusa chave para retry do mesmo payload na sessão; não garante recuperação após reload.

## 4. Histórico

`GET /dispensacoes` HTTP 200 retorna `{ "data": [DispensacaoResponse] }`, mesmo formato da resposta POST, ordenado do mais recente ao mais antigo. MVP lista completa; paginação/filtros podem ser acordados depois.

## 5. Erros e segurança

Formato `{ "code": "ESTOQUE_INSUFICIENTE", "message": "Estoque insuficiente." }`. HTTP 400 payload inválido; 401/403 autenticação/permissão; 404 registro inexistente; 409 conflito de estoque, prescrição encerrada ou idempotência; 422 quantidade inválida, lote vencido ou incompatível; 500 falha interna sem detalhes sensíveis. CORS permitir origem do frontend, GET/POST/OPTIONS e Content-Type, Accept, Idempotency-Key (Authorization se adotado). Definir autenticação antes de produção; não expor dados de pacientes sem controle de acesso. O frontend não implementa autenticação nesta entrega.

## 6. Banco e aceite

O SQL anterior tem medicamentos por lote, dispensacoes e itens_dispensacao, sem vínculo com prescrição. Propor migração incremental para médicos, pacientes, prescricoes, itens_prescricao e relação produto/lote, FKs de prescrição na dispensação e item prescrito nos itens dispensados, além de tabela de idempotência. Não executar DROP nem substituir dados existentes. Validar concorrência, rollback, lote vencido, saldo excedido, duplicidade e histórico. Alinhar contrato com equipe antes de integrar; nenhuma API backend foi fornecida/testada nesta entrega.
