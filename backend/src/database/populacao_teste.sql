-- Atualiza os registros de demonstracao existentes sem sobrescrever o estoque
-- movimentado durante os testes; lotes ainda ausentes sao inseridos abaixo.
WITH dados(nome, lote_anterior, lote, validade, preco, estoque) AS (
  VALUES
    ('Dipirona 500 mg comprimido', 'DIP2604A17', 'L2604A017', CURRENT_DATE + 365, 0.22, 500),
    ('Paracetamol 750 mg comprimido', 'PAR2602B08', 'B2602B008', CURRENT_DATE + 540, 0.28, 350),
    ('Omeprazol 40 mg po para solucao injetavel, frasco-ampola', 'OME2605C31', 'M2605C031', CURRENT_DATE + 270, 4.30, 65),
    ('Cefazolina 1 g po para solucao injetavel, frasco-ampola', 'CEF2603D52', 'P2603D052', CURRENT_DATE + 450, 5.80, 90),
    ('Cloreto de sodio 0,9% solucao injetavel, bolsa 500 mL', 'SF2601E094', 'R2601E094', CURRENT_DATE + 365, 5.20, 0),
    ('Amoxicilina 500 mg capsula', 'AMX2508F26', 'F2508F026', CURRENT_DATE - 30, 0.41, 120),
    ('Ibuprofeno 600 mg comprimido', 'IBU2606G13', 'H2606G013', CURRENT_DATE + 300, 0.48, 240),
    ('Losartana 50 mg comprimido', 'LOS2602H47', 'C2602H047', CURRENT_DATE + 420, 0.31, 400),
    ('Enalapril 10 mg comprimido', 'ENA2604J29', 'N2604J029', CURRENT_DATE + 390, 0.27, 220),
    ('Adrenalina 1 mg/mL solucao injetavel, ampola 1 mL', 'ATE2605K61', 'A2605K061', CURRENT_DATE + 330, 1.35, 80),
    ('Metformina 850 mg comprimido', 'MET2603L84', 'T2603L084', CURRENT_DATE + 480, 0.36, 300),
    ('Enoxaparina sodica 40 mg/0,4 mL seringa preenchida', 'SIN2601M35', 'V2601M035', CURRENT_DATE + 510, 7.90, 100),
    ('AAS 100 mg comprimido', 'AAS2606N72', 'Q2606N072', CURRENT_DATE + 350, 0.19, 500),
    ('Sulfato de magnesio 50% solucao injetavel, ampola 10 mL', 'HCT2602P19', 'D2602P019', CURRENT_DATE + 410, 2.40, 55),
    ('Furosemida 10 mg/mL solucao injetavel, ampola 2 mL', 'FUR2604Q58', 'X2604Q058', CURRENT_DATE + 280, 1.10, 140),
    ('Midazolam 5 mg/mL solucao injetavel, ampola 3 mL', 'PRE2605R43', 'K2605R043', CURRENT_DATE + 320, 2.70, 60),
    ('Dexametasona 4 mg/mL solucao injetavel, ampola 2,5 mL', 'DEX2603S27', 'G2603S027', CURRENT_DATE + 460, 1.25, 110),
    ('Ondansetrona 2 mg/mL solucao injetavel, ampola 2 mL', 'OND2601T96', 'W2601T096', CURRENT_DATE + 370, 1.65, 75),
    ('Metoclopramida 5 mg/mL solucao injetavel, ampola 2 mL', 'MTC2606U14', 'J2606U014', CURRENT_DATE + 340, 0.85, 130),
    ('Ceftriaxona 1 g po para solucao injetavel, frasco-ampola', 'AZI2602V68', 'Z2602V068', CURRENT_DATE + 500, 6.40, 80),
    ('Piperacilina 4 g + tazobactam 500 mg po para solucao injetavel, frasco-ampola', 'CIP2604W39', 'C2604W039', CURRENT_DATE + 430, 28.50, 48),
    ('Fentanila 50 mcg/mL solucao injetavel, ampola 2 mL', 'CLI2605X81', 'R2605X081', CURRENT_DATE + 380, 3.20, 40),
    ('Meropenem 1 g po para solucao injetavel, frasco-ampola', 'CET2603Y24', 'F2603Y024', CURRENT_DATE + 290, 24.90, 36),
    ('Vancomicina 500 mg po para solucao injetavel, frasco-ampola', 'LOR2601Z57', 'Y2601Z057', CURRENT_DATE + 310, 9.80, 42),
    ('Salbutamol 5 mg/mL solucao para nebulizacao, frasco 10 mL', 'SAL2606A92', 'S2606A092', CURRENT_DATE + 520, 2.80, 35),
    ('Rocuronio 10 mg/mL solucao injetavel, frasco 5 mL', 'BUD2602B46', 'B2602B046', CURRENT_DATE + 440, 18.50, 24),
    ('Insulina humana regular 100 UI/mL, frasco 10 mL', 'INS2604C73', 'I2604C073', CURRENT_DATE + 180, 16.90, 40),
    ('Cloreto de potassio 19,1% solucao injetavel, ampola 10 mL', 'KCL2605D18', 'P2605D018', CURRENT_DATE + 360, 0.85, 85),
    ('Noradrenalina 2 mg/mL solucao injetavel, ampola 4 mL', 'ACF2603E64', 'E2603E064', CURRENT_DATE + 470, 4.60, 55),
    ('Propofol 10 mg/mL emulsao injetavel, frasco 20 mL', 'SFE2601F39', 'H2601F039', CURRENT_DATE + 400, 13.80, 30)
),
atualizados AS (
  UPDATE medicamentos AS existente
  SET lote = dados.lote,
      nome = dados.nome,
      validade = dados.validade,
      preco = dados.preco
  FROM dados
  WHERE existente.lote = dados.lote_anterior
     OR existente.lote = dados.lote
  RETURNING existente.lote
)
INSERT INTO medicamentos (nome, lote, validade, preco, estoque)
SELECT dados.nome, dados.lote, dados.validade, dados.preco, dados.estoque
FROM dados
WHERE NOT EXISTS (
  SELECT 1
  FROM medicamentos AS existente
  WHERE existente.lote = dados.lote
     OR existente.lote = dados.lote_anterior
);
