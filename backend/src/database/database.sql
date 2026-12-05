-- CATÁLOGO DE MEDICAMENTOS

CREATE TABLE IF NOT EXISTS medicamentos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    lote VARCHAR(50) NOT NULL,
    validade DATE NOT NULL,
    preco NUMERIC(10, 2) NOT NULL CHECK (preco >= 0),
    estoque INTEGER NOT NULL CHECK (estoque >= 0)
);

-- PRESCRIÇÕES MÉDICAS

CREATE TABLE IF NOT EXISTS prescricoes (
    id SERIAL PRIMARY KEY,
    leito VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pendente',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (status IN ('pendente', 'dispensada'))
);

-- MEDICAMENTOS DE CADA PRESCRIÇÃO

CREATE TABLE IF NOT EXISTS itens_prescricao (
    id SERIAL PRIMARY KEY,
    prescricao_id INTEGER NOT NULL
        REFERENCES prescricoes(id),
    medicamento_id INTEGER NOT NULL
        REFERENCES medicamentos(id),
    quantidade INTEGER NOT NULL CHECK (quantidade > 0)
);

-- DISPENSAÇÕES

CREATE TABLE IF NOT EXISTS dispensacoes (
    id SERIAL PRIMARY KEY,
    prescricao_id INTEGER UNIQUE
        REFERENCES prescricoes(id),
    leito VARCHAR(20) NOT NULL,
    valor_total NUMERIC(10, 2) NOT NULL DEFAULT 0,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- MEDICAMENTOS DISPENSADOS

CREATE TABLE IF NOT EXISTS itens_dispensacao (
    id SERIAL PRIMARY KEY,
    dispensacao_id INTEGER NOT NULL
        REFERENCES dispensacoes(id),
    medicamento_id INTEGER NOT NULL
        REFERENCES medicamentos(id),
    quantidade INTEGER NOT NULL CHECK (quantidade > 0),
    preco_unitario NUMERIC(10, 2) NOT NULL
);

/*ALTER TABLE dispensacoes
ADD COLUMN IF NOT EXISTS prescricao_id INTEGER
REFERENCES prescricoes(id);

ALTER TABLE dispensacoes
ADD COLUMN IF NOT EXISTS criado_em TIMESTAMP
DEFAULT CURRENT_TIMESTAMP;*/