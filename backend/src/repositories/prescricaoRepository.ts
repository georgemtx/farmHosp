import { pool } from "../config/db.js";

export async function listarPrescricoes() {
  const prescricoes = await pool.query(
    `SELECT *
     FROM prescricoes
     WHERE status IN ('pendente', 'parcial')
     ORDER BY criado_em`,
  );

  const resultado = [];

  for (const prescricao of prescricoes.rows) {
    const itens = await pool.query(
      `SELECT
        ip.medicamento_id,
        ip.quantidade AS quantidade_prescrita,

        COALESCE(
          (
            SELECT SUM(idisp.quantidade)
            FROM itens_dispensacao idisp
            INNER JOIN dispensacoes d
              ON d.id = idisp.dispensacao_id
            INNER JOIN itens_prescricao ip2
              ON ip2.id = idisp.item_prescricao_id
            WHERE d.prescricao_id = ip.prescricao_id
              AND ip2.medicamento_id = ip.medicamento_id
          ), 0
        ) AS quantidade_dispensada,

        (
          ip.quantidade - COALESCE(
            (
              SELECT SUM(idisp.quantidade)
              FROM itens_dispensacao idisp
              INNER JOIN dispensacoes d
                ON d.id = idisp.dispensacao_id
              INNER JOIN itens_prescricao ip2
                ON ip2.id = idisp.item_prescricao_id
              WHERE d.prescricao_id = ip.prescricao_id
                AND ip2.medicamento_id = ip.medicamento_id
            ), 0
          )
        ) AS quantidade_restante,

        m.nome,
        m.lote,
        m.validade,
        m.preco,
        m.estoque

       FROM itens_prescricao ip

       INNER JOIN medicamentos m
         ON ip.medicamento_id = m.id

       WHERE ip.prescricao_id = $1`,
      [prescricao.id],
    );

    resultado.push({
      ...prescricao,
      medicamentos: itens.rows,
    });
  }

  return resultado;
}
