-- Itens da prescrição demonstrativa criada em dados_teste.sql.
-- O NOT EXISTS evita duplicar itens ao executar o script novamente.

INSERT INTO itens_prescricao (prescricao_id, medicamento_id, dosagem, quantidade)
SELECT p.id, m.id, dados.dosagem, dados.quantidade
FROM (VALUES
  ('DEMO-DIP-01', '1 comprimido', 2),
  ('DEMO-PAR-01', '1 comprimido', 3)
) AS dados(lote, dosagem, quantidade)
JOIN medicamentos m ON m.lote = dados.lote
JOIN prescricoes p ON p.status IN ('pendente', 'parcial')
JOIN pacientes pa ON pa.id = p.paciente_id
WHERE pa.nome = 'Paciente Demonstrativo 01'
  AND NOT EXISTS (
    SELECT 1 FROM itens_prescricao ip
    WHERE ip.prescricao_id = p.id
      AND ip.medicamento_id = m.id
  );
