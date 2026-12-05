-- MEDICAMENTOS

INSERT INTO medicamentos
(nome, lote, validade, preco, estoque)
VALUES
('Dipirona 500mg', 'DIP001', '2028-12-31', 5.50, 100),
('Paracetamol 750mg', 'PAR001', '2028-10-30', 8.00, 80),
('Omeprazol 20mg', 'OME001', '2028-08-15', 12.00, 50),
('Amoxicilina 500mg', 'AMO001', '2028-11-20', 18.50, 40),
('Ibuprofeno 600mg', 'IBU001', '2025-01-01', 9.00, 30),
('Losartana 50mg', 'LOS001', '2028-09-30', 7.50, 0);

-- PRESCRIÇÕES SIMULADAS

INSERT INTO prescricoes (leito)
VALUES
('01'),
('02'),
('03');

-- ITENS DA PRESCRIÇÃO DO LEITO 01

INSERT INTO itens_prescricao
(prescricao_id, medicamento_id, quantidade)
VALUES
(
    (SELECT id FROM prescricoes WHERE leito = '01'),
    (SELECT id FROM medicamentos WHERE lote = 'DIP001'),
    2
),
(
    (SELECT id FROM prescricoes WHERE leito = '01'),
    (SELECT id FROM medicamentos WHERE lote = 'PAR001'),
    3
);

-- ITENS DA PRESCRIÇÃO DO LEITO 02

INSERT INTO itens_prescricao
(prescricao_id, medicamento_id, quantidade)
VALUES
(
    (SELECT id FROM prescricoes WHERE leito = '02'),
    (SELECT id FROM medicamentos WHERE lote = 'OME001'),
    1
),
(
    (SELECT id FROM prescricoes WHERE leito = '02'),
    (SELECT id FROM medicamentos WHERE lote = 'AMO001'),
    2
);

-- ITENS DA PRESCRIÇÃO DO LEITO 03

INSERT INTO itens_prescricao
(prescricao_id, medicamento_id, quantidade)
VALUES
(
    (SELECT id FROM prescricoes WHERE leito = '03'),
    (SELECT id FROM medicamentos WHERE lote = 'IBU001'),
    1
),
(
    (SELECT id FROM prescricoes WHERE leito = '03'),
    (SELECT id FROM medicamentos WHERE lote = 'LOS001'),
    2
);