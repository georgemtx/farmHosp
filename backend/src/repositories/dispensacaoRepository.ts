import { pool } from "../config/db.js";
import type { PoolClient } from "pg";

export async function listarDispensacoes() {
  const resultado = await pool.query(
    `SELECT
      d.id,
      d.prescricao_id,
      l.identificacao AS leito,
      d.valor_total,
      d.criado_em,
      COUNT(i.id) AS total_itens

     FROM dispensacoes d

     INNER JOIN prescricoes p
       ON p.id = d.prescricao_id

     INNER JOIN leitos l
       ON l.id = p.leito_id

     LEFT JOIN itens_dispensacao i
       ON d.id = i.dispensacao_id

     GROUP BY d.id, l.identificacao
     ORDER BY d.criado_em DESC`,
  );

  return resultado.rows;
}

export async function buscarPrescricao(
  client: PoolClient,
  prescricaoId: number,
) {
  return client.query(
    `SELECT *
     FROM prescricoes
     WHERE id = $1
     FOR UPDATE`,
    [prescricaoId],
  );
}

export async function buscarItensPrescritos(
  client: PoolClient,
  prescricaoId: number,
) {
  return client.query(
    `SELECT
      ip.id AS item_prescricao_id,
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
            AND ip2.id = ip.id
        ), 0
      ) AS quantidade_dispensada,

      m.nome,
      m.preco,
      m.estoque,
      m.validade,
      m.validade < CURRENT_DATE AS vencido

     FROM itens_prescricao ip

     INNER JOIN medicamentos m
       ON ip.medicamento_id = m.id

     WHERE ip.prescricao_id = $1
     FOR UPDATE OF m`,
    [prescricaoId],
  );
}
