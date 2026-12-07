# Autenticação e cadastro

## Preparar o banco

Execute `npm run db:migrate-auth` dentro da pasta `backend` para aplicar `src/database/auth.sql` ao PostgreSQL configurado para a API. A migração cria `contas_autenticacao` e `sessoes_autenticacao` e pode ser reaplicada. O projeto já possui uma tabela legada `usuarios` com outro formato; a autenticação usa tabelas próprias para não alterar os dados existentes.

Cadastros públicos começam como `PENDENTE`, sem sessão e sem privilégios. Depois de uma pessoa autorizada criar sua conta, promova o primeiro administrador diretamente no banco:

```sql
UPDATE contas_autenticacao
SET perfil = 'ADMINISTRADOR', status = 'ATIVO'
WHERE lower(unidade) = lower('Farmácia Central')
  AND upper(identificacao) = upper('DRT-DO-ADMIN');
```

Confirme que a alteração afetou exatamente a conta esperada. Administradores seguintes podem ser aprovados por SQL de forma controlada. O endpoint público de cadastro não permite escolher perfil.

## Regras

- Cadastro exige nome, unidade, identificador profissional (DRT/CPF/CRM) e senha com 12 a 128 caracteres.
- A identificação é única dentro de cada unidade; espaços externos são removidos e a identificação é armazenada em maiúsculas.
- Senhas são derivadas com scrypt; nunca são armazenadas em texto simples.
- A API retorna tokens aleatórios Bearer, mas grava somente o hash SHA-256 do token. Sessões duram 12 horas ou 30 dias com `manterConectado: true`.
- Novas contas só entram após aprovação administrativa. O administrador pode escolher `FARMACEUTICO` ou `MEDICO`; o perfil `ADMINISTRADOR` só pode ser atribuído diretamente no banco.
- Rotas de medicamentos, prescrições e dispensações exigem `Authorization: Bearer <token>`.

## Endpoints

### `POST /api/auth/register`

Público. Cria cadastro pendente.

```json
{
  "nome": "Ana Silva",
  "unidade": "Farmácia Central",
  "identificacao": "DRT-12345",
  "senha": "uma senha com pelo menos 12 caracteres"
}
```

Retorna `201` com `usuario` sem hash e mensagem de confirmação. Retorna `409 CADASTRO_DUPLICADO` quando a identificação já existe na unidade.

### `POST /api/auth/login`

Público. Só contas `ATIVO` podem iniciar sessão.

```json
{
  "unidade": "Farmácia Central",
  "identificacao": "DRT-12345",
  "senha": "uma senha com pelo menos 12 caracteres",
  "manterConectado": false
}
```

Retorna `200` com `usuario`, `token` e `expiresIn` em segundos. Credenciais incorretas retornam `401`; cadastro pendente ou inativo retorna `403`.

### `GET /api/auth/me`

Requer Bearer token. Retorna os dados públicos do usuário autenticado.

### `POST /api/auth/logout`

Requer Bearer token. Revoga a sessão atual.

### `GET /api/auth/admin/pending`

Requer Bearer token de administrador. Lista até 100 cadastros pendentes.

### `PATCH /api/auth/admin/users/:id/decision`

Requer Bearer token de administrador. Aprova ou rejeita um cadastro pendente:

```json
{ "decisao": "APROVAR", "perfil": "FARMACEUTICO" }
```

Para médicos, um administrador pode definir `perfil` como `MEDICO`. Para rejeitar:

```json
{ "decisao": "REJEITAR" }
```

O perfil não pode ser definido como `ADMINISTRADOR` por este endpoint.

## Erros

Erros usam JSON com `code` e `mensagem`. Os principais códigos são `DADOS_INVALIDOS`, `CREDENCIAIS_INVALIDAS`, `CADASTRO_PENDENTE`, `CADASTRO_INATIVO`, `CADASTRO_DUPLICADO`, `NAO_AUTENTICADO`, `SESSAO_INVALIDA` e `ACESSO_NEGADO`.

Não há recuperação de senha por e-mail porque este backend ainda não tem um serviço de e-mail configurado. Em produção, configure HTTPS e limites de tentativas nos endpoints públicos.
