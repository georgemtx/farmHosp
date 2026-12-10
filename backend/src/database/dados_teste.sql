-- Dados demonstrativos compatíveis com o modelo atual do FarmaHosp.
-- Execute database-tables.sql antes deste arquivo.

INSERT INTO medicamentos (nome, lote, validade, preco, estoque)
SELECT dados.nome, dados.lote, dados.validade, dados.preco, dados.estoque
FROM (VALUES
  ('Dipirona 500 mg comprimido', 'DEMO-DIP-01', DATE '2028-12-31', 0.22::numeric, 500),
  ('Paracetamol 750 mg comprimido', 'DEMO-PAR-01', DATE '2028-10-30', 0.28::numeric, 350),
  ('Omeprazol 20 mg cápsula', 'DEMO-OME-01', DATE '2028-08-15', 0.35::numeric, 200),
  ('Amoxicilina 500 mg cápsula', 'DEMO-AMO-01', DATE '2028-11-20', 0.41::numeric, 120)
) AS dados(nome, lote, validade, preco, estoque)
WHERE NOT EXISTS (
  SELECT 1 FROM medicamentos m WHERE m.lote = dados.lote
);

INSERT INTO pacientes (nome, setor)
SELECT 'Paciente Demonstrativo 01', 'Clínica Médica'
WHERE NOT EXISTS (SELECT 1 FROM pacientes WHERE nome = 'Paciente Demonstrativo 01');

INSERT INTO medicos (nome, especialidade)
SELECT 'Médico Demonstrativo', 'Clínica Médica'
WHERE NOT EXISTS (SELECT 1 FROM medicos WHERE nome = 'Médico Demonstrativo');

INSERT INTO leitos (identificacao, setor)
SELECT dados.identificacao, dados.setor
FROM (VALUES ('DEMO-01', 'Clínica Médica')) AS dados(identificacao, setor)
WHERE NOT EXISTS (
  SELECT 1 FROM leitos l WHERE l.identificacao = dados.identificacao
);

INSERT INTO prescricoes (paciente_id, medico_id, leito_id, status)
SELECT pa.id, me.id, le.id, 'pendente'
FROM pacientes pa
CROSS JOIN medicos me
CROSS JOIN leitos le
WHERE pa.nome = 'Paciente Demonstrativo 01'
  AND me.nome = 'Médico Demonstrativo'
  AND le.identificacao = 'DEMO-01'
  AND NOT EXISTS (
    SELECT 1 FROM prescricoes p
    WHERE p.paciente_id = pa.id
      AND p.medico_id = me.id
      AND p.leito_id = le.id
      AND p.status IN ('pendente', 'parcial')
  );
