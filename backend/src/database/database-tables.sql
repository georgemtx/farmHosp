-- FarmaHosp | estrutura atual do banco PostgreSQL (Neon)
-- Script para criação de um banco novo. Para atualizar um banco existente,
-- execute também migracao-estrutura-atual.sql.

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    matricula VARCHAR(30) UNIQUE,
    unidade VARCHAR(40),
    senha_hash VARCHAR(255) NOT NULL,
    perfil VARCHAR(30) NOT NULL DEFAULT 'FARMACEUTICO',
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT usuarios_perfil_check CHECK (
      UPPER(perfil) IN (
        'FARMACEUTICO', 'ENFERMEIRO', 'TECNICO_ENFERMAGEM',
        'MEDICO', 'ADMIN', 'ADMINISTRADOR'
      )
    )
);

CREATE TABLE IF NOT EXISTS medicamentos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    lote VARCHAR(50) NOT NULL UNIQUE,
    validade DATE NOT NULL,
    preco NUMERIC(10, 2) NOT NULL CHECK (preco >= 0),
    estoque INTEGER NOT NULL DEFAULT 0 CHECK (estoque >= 0)
);

CREATE TABLE IF NOT EXISTS pacientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    setor VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS medicos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    especialidade VARCHAR(120)
);

CREATE TABLE IF NOT EXISTS leitos (
    id SERIAL PRIMARY KEY,
    identificacao VARCHAR(30) NOT NULL UNIQUE,
    setor VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS prescricoes (
    id SERIAL PRIMARY KEY,
    paciente_id INTEGER NOT NULL REFERENCES pacientes(id),
    medico_id INTEGER NOT NULL REFERENCES medicos(id),
    leito_id INTEGER NOT NULL REFERENCES leitos(id),
    status VARCHAR(20) NOT NULL DEFAULT 'pendente',
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT prescricoes_status_check
      CHECK (status IN ('pendente', 'parcial', 'dispensada', 'cancelada'))
);

CREATE TABLE IF NOT EXISTS itens_prescricao (
    id SERIAL PRIMARY KEY,
    prescricao_id INTEGER NOT NULL REFERENCES prescricoes(id),
    medicamento_id INTEGER NOT NULL REFERENCES medicamentos(id),
    dosagem VARCHAR(100),
    quantidade INTEGER NOT NULL CHECK (quantidade > 0)
);

-- Uma prescrição pode possuir várias dispensações (dispensação parcial).
CREATE TABLE IF NOT EXISTS dispensacoes (
    id SERIAL PRIMARY KEY,
    prescricao_id INTEGER NOT NULL REFERENCES prescricoes(id),
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    leito VARCHAR(30) NOT NULL,
    valor_total NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (valor_total >= 0),
    idempotency_key VARCHAR(64),
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS itens_dispensacao (
    id SERIAL PRIMARY KEY,
    dispensacao_id INTEGER NOT NULL REFERENCES dispensacoes(id),
    item_prescricao_id INTEGER NOT NULL REFERENCES itens_prescricao(id),
    medicamento_id INTEGER NOT NULL REFERENCES medicamentos(id),
    quantidade INTEGER NOT NULL CHECK (quantidade > 0),
    preco_unitario NUMERIC(10, 2) NOT NULL CHECK (preco_unitario >= 0)
);

CREATE TABLE IF NOT EXISTS logs_auditoria (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    acao VARCHAR(100) NOT NULL,
    entidade VARCHAR(100) NOT NULL,
    entidade_id INTEGER,
    detalhes JSONB,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS dispensacoes_idempotency_key_unique_idx
    ON dispensacoes(idempotency_key)
    WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS logs_auditoria_criado_em_idx
    ON logs_auditoria(criado_em DESC);
CREATE INDEX IF NOT EXISTS logs_auditoria_usuario_id_idx
    ON logs_auditoria(usuario_id);
CREATE INDEX IF NOT EXISTS logs_auditoria_entidade_idx
    ON logs_auditoria(entidade);
CREATE INDEX IF NOT EXISTS itens_prescricao_prescricao_id_idx
    ON itens_prescricao(prescricao_id);
CREATE INDEX IF NOT EXISTS itens_dispensacao_item_prescricao_id_idx
    ON itens_dispensacao(item_prescricao_id);
CREATE INDEX IF NOT EXISTS dispensacoes_prescricao_id_idx
    ON dispensacoes(prescricao_id);
