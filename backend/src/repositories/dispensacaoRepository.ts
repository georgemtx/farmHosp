import { pool } from "../config/db.js";
import type { PoolClient } from "pg";

interface ItemHistoricoRow {
  medicamentoId: number;
  itemPrescricaoId: number;
  nome: string;
  lote: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

interface DispensacaoHistoricoRow {
  id: number;
  prescricao_id: number;
  valor_total: string;
  criado_em: string;
  leito: string;
  paciente_id: number | null;
  paciente_nome: string | null;
  paciente_setor: string | null;
  medico_id: number | null;
  medico_nome: string | null;
  medico_especialidade: string | null;
  itens: ItemHistoricoRow[];
}

interface PrescricaoRow {
  id: number;
  paciente_id: number | null;
  paciente_nome: string | null;
  leito_id: number | null;
  leito_identificacao: string | null;
  status: string;
}

interface ItemPrescritoRow {
  item_prescricao_id: number;
  medicamento_id: number;
  quantidade_prescrita: number;
  quantidade_dispensada: number;
  nome: string;
  lote: string;
  preco: number;
  estoque: number;
  validade: string;
  vencido: boolean;
}

interface DispensacaoRow {
  id: number;
  prescricao_id: number;
  leito: string;
  valor_total: number;
  criado_em: string | Date;
}

interface ItemRespostaRow {
  itemPrescricaoId: number;
  medicamentoId: number;
  nome: string;
  lote: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

interface DispensacaoCompletaRow {
  id: number;
  prescricao_id: number;
  paciente_id: number;
  paciente_nome: string;
  leito: string;
  valor_total: number;
  criado_em: string | Date;
  status_prescricao: string;
  itens: ItemRespostaRow[];
}

export async function listarDispensacoes() {
  const resultado = await pool.query<DispensacaoHistoricoRow>(
    `SELECT
      d.id,
      d.prescricao_id,
      d.leito,
      d.valor_total,
      d.criado_em::text AS criado_em,
      pa.id AS paciente_id,
      pa.nome AS paciente_nome,
      pa.setor AS paciente_setor,
      me.id AS medico_id,
      me.nome AS medico_nome,
      me.especialidade AS medico_especialidade,
      COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'medicamentoId', i.medicamento_id,
            'itemPrescricaoId', i.item_prescricao_id,
            'nome', m.nome,
            'lote', m.lote,
            'quantidade', i.quantidade,
            'precoUnitario', i.preco_unitario,
            'subtotal', i.quantidade * i.preco_unitario
          )
        ) FILTER (WHERE i.id IS NOT NULL),
        '[]'::jsonb
      ) AS itens

     FROM dispensacoes d

     INNER JOIN prescricoes p
       ON p.id = d.prescricao_id

     LEFT JOIN pacientes pa
       ON pa.id = p.paciente_id

     LEFT JOIN medicos me
       ON me.id = p.medico_id

     LEFT JOIN itens_dispensacao i
       ON d.id = i.dispensacao_id

     LEFT JOIN medicamentos m
       ON m.id = i.medicamento_id

     GROUP BY
       d.id,
       d.prescricao_id,
       d.leito,
       d.valor_total,
       d.criado_em,
       pa.id,
       pa.nome,
       pa.setor,
       me.id,
       me.nome,
       me.especialidade

     ORDER BY d.criado_em DESC`,
  );

  return resultado.rows.map((row) => {
    if (
      !row.paciente_id ||
      !row.paciente_nome ||
      !row.medico_id ||
      !row.medico_nome
    ) {
      throw new Error(
        `Dispensação ${row.id} não possui paciente ou médico vinculados.`,
      );
    }

    return {
      id: row.id,
      prescricaoId: row.prescricao_id,
      paciente: {
        id: row.paciente_id,
        nome: row.paciente_nome,
        leito: row.leito,
        setor: row.paciente_setor ?? "",
      },
      medico: {
        id: row.medico_id,
        nome: row.medico_nome,
        especialidade: row.medico_especialidade ?? "",
      },
      valorTotal: Number(row.valor_total),
      criadoEm: row.criado_em,
      itens: row.itens,
    };
  });
}

export async function buscarPrescricao(
  client: PoolClient,
  prescricaoId: number,
) {
  return client.query<PrescricaoRow>(
    `SELECT
       p.id,
       p.paciente_id,
       pa.nome AS paciente_nome,
       p.leito_id,
       l.identificacao AS leito_identificacao,
       p.status
     FROM prescricoes p
     LEFT JOIN pacientes pa
       ON pa.id = p.paciente_id
     LEFT JOIN leitos l
       ON l.id = p.leito_id
     WHERE p.id = $1
     FOR UPDATE OF p`,
    [prescricaoId],
  );
}

export async function buscarItensPrescritos(
  client: PoolClient,
  prescricaoId: number,
) {
  return client.query<ItemPrescritoRow>(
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
      m.lote,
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

export async function buscarDispensacaoPorChave(
  client: PoolClient,
  idempotencyKey: string,
) {
  return client.query<DispensacaoCompletaRow>(
    `SELECT
       d.id,
       d.prescricao_id,
       pa.id AS paciente_id,
       pa.nome AS paciente_nome,
       d.leito,
       d.valor_total,
       d.criado_em,
       p.status AS status_prescricao,
       COALESCE(
         jsonb_agg(
           jsonb_build_object(
             'itemPrescricaoId', i.item_prescricao_id,
             'medicamentoId', i.medicamento_id,
             'nome', m.nome,
             'lote', m.lote,
             'quantidade', i.quantidade,
             'precoUnitario', i.preco_unitario,
             'subtotal', i.quantidade * i.preco_unitario
           )
         ) FILTER (WHERE i.id IS NOT NULL),
         '[]'::jsonb
       ) AS itens
     FROM dispensacoes d
     INNER JOIN prescricoes p
       ON p.id = d.prescricao_id
     LEFT JOIN pacientes pa
       ON pa.id = p.paciente_id
     LEFT JOIN itens_dispensacao i
       ON i.dispensacao_id = d.id
     LEFT JOIN medicamentos m
       ON m.id = i.medicamento_id
     WHERE d.idempotency_key = $1
     GROUP BY
       d.id,
       d.prescricao_id,
       pa.id,
       pa.nome,
       d.leito,
       d.valor_total,
       d.criado_em,
       p.status`,
    [idempotencyKey],
  );
}
