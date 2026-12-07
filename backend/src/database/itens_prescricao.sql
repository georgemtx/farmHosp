
-- ITENS DAS PRESCRIÇÕES DOS LEITOS 01, 02 E 03

INSERT INTO itens_prescricao
(prescricao_id, medicamento_id, quantidade)

SELECT
    p.id,
    m.id,
    dados.quantidade

FROM (
    VALUES
        ('01', 'DIP001', 2),
        ('01', 'PAR001', 3),
        ('02', 'OME001', 1),
        ('02', 'AMO001', 2),
        ('03', 'IBU001', 1),
        ('03', 'LOS001', 2)
) AS dados(leito, lote, quantidade)

JOIN leitos l
    ON l.identificacao = dados.leito

JOIN prescricoes p
    ON p.leito_id = l.id

JOIN medicamentos m
    ON m.lote = dados.lote;
