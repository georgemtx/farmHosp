-- Migracao de autenticacao, aditiva e segura para reaplicacao.
BEGIN;

-- Contas ficam separadas da tabela legada usuarios, que possui outro formato.
CREATE TABLE IF NOT EXISTS contas_autenticacao (
  id BIGSERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  unidade VARCHAR(120) NOT NULL,
  identificacao VARCHAR(80) NOT NULL,
  senha_hash TEXT NOT NULL,
  perfil VARCHAR(20) NOT NULL DEFAULT 'FARMACEUTICO'
    CHECK (perfil IN ('FARMACEUTICO', 'MEDICO', 'ADMINISTRADOR')),
  status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE'
    CHECK (status IN ('PENDENTE', 'ATIVO', 'REJEITADO')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (length(btrim(nome)) >= 2),
  CHECK (length(btrim(unidade)) >= 2),
  CHECK (length(btrim(identificacao)) >= 3)
);

-- Uma identificacao so pode existir uma vez dentro da mesma unidade,
-- mesmo que a caixa ou os espacos digitados sejam diferentes.
CREATE UNIQUE INDEX IF NOT EXISTS contas_autenticacao_unidade_identificacao_unica
  ON contas_autenticacao (lower(btrim(unidade)), upper(btrim(identificacao)));

-- Armazena o resumo SHA-256 do token, nunca o token utilizavel em texto puro.
CREATE TABLE IF NOT EXISTS sessoes_autenticacao (
  token_hash CHAR(64) PRIMARY KEY,
  usuario_id BIGINT NOT NULL
    REFERENCES contas_autenticacao(id) ON DELETE CASCADE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expira_em TIMESTAMPTZ NOT NULL
);

-- Indices aceleram a busca de sessoes por conta e a limpeza de sessoes expiradas.
CREATE INDEX IF NOT EXISTS sessoes_autenticacao_usuario_idx
  ON sessoes_autenticacao (usuario_id);

CREATE INDEX IF NOT EXISTS sessoes_autenticacao_expiracao_idx
  ON sessoes_autenticacao (expira_em);

COMMIT;
