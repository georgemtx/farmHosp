import { pool } from "../config/db.js";

interface PrescricaoRow {
  id: number;
  status: string;
  criado_em: string;
  paciente_id: number | null;
  paciente_nome: string | null;
  paciente_setor: string | null;
  medico_id: number | null;
  medico_nome: string | null;
  medico_especialidade: string | null;
  leito_id: number | null;
  leito_identificacao: string | null;
  leito_setor: string | null;
}

interface ItemPrescricaoRow {
  id: number;
  dosagem: string | null;
  quantidade_prescrita: number;
  quantidade_dispensada: number;
  medicamento_id: number;
  nome: string;
  lote: string;
  validade: string;
  preco: number;
  estoque: number;
}

export async function listarPrescricoes() {
  const prescricoes = await pool.query<PrescricaoRow>(
    `SELECT
       p.id,
       p.status,
       p.criado_em::text AS criado_em,
       pa.id AS paciente_id,
       pa.nome AS paciente_nome,
       pa.setor AS paciente_setor,
       m.id AS medico_id,
       m.nome AS medico_nome,
       m.especialidade AS medico_especialidade,
       l.id AS leito_id,
       l.identificacao AS leito_identificacao,
       l.setor AS leito_setor
     FROM prescricoes p
     LEFT JOIN pacientes pa
       ON pa.id = p.paciente_id
     LEFT JOIN medicos m
       ON m.id = p.medico_id
     LEFT JOIN leitos l
       ON l.id = p.leito_id
     WHERE p.status IN ('pendente', 'parcial', 'dispensada', 'cancelada')
     ORDER BY p.criado_em`,
  );

  const resultado = [];

  for (const prescricao of prescricoes.rows) {
    if (
      !prescricao.paciente_id ||
      !prescricao.medico_id ||
      !prescricao.leito_id ||
      !prescricao.paciente_nome ||
      !prescricao.medico_nome ||
      !prescricao.leito_identificacao
    ) {
      throw new Error(
        `Prescrição ${prescricao.id} não possui paciente, médico ou leito vinculados.`,
      );
    }

    const itens = await pool.query<ItemPrescricaoRow>(
      `SELECT
        ip.id,
        ip.dosagem,
        ip.medicamento_id,
        ip.quantidade AS quantidade_prescrita,

        COALESCE(SUM(idisp.quantidade), 0) AS quantidade_dispensada,
        m.nome,
        m.lote,
        m.validade::text AS validade,
        m.preco,
        m.estoque

       FROM itens_prescricao ip

       INNER JOIN medicamentos m
         ON ip.medicamento_id = m.id

       LEFT JOIN itens_dispensacao idisp
         ON idisp.item_prescricao_id = ip.id

       WHERE ip.prescricao_id = $1

       GROUP BY
         ip.id,
         ip.dosagem,
         ip.medicamento_id,
         ip.quantidade,
         m.nome,
         m.lote,
         m.validade,
         m.preco,
         m.estoque

       ORDER BY ip.id`,
      [prescricao.id],
    );

    resultado.push({
      id: prescricao.id,
      medico: {
        id: prescricao.medico_id,
        nome: prescricao.medico_nome,
        especialidade: prescricao.medico_especialidade ?? "",
      },
      paciente: {
        id: prescricao.paciente_id,
        nome: prescricao.paciente_nome,
        leito: prescricao.leito_identificacao,
        setor: prescricao.paciente_setor ?? prescricao.leito_setor ?? "",
      },
      status: prescricao.status,
      criadoEm: prescricao.criado_em,
      medicamentos: itens.rows.map((item) => ({
        id: item.id,
        nomeMedicamento: item.nome,
        dosagem: item.dosagem ?? "",
        quantidade: item.quantidade_prescrita,
        quantidadeDispensada: item.quantidade_dispensada,
        lotes: [
          {
            id: item.medicamento_id,
            nome: item.nome,
            lote: item.lote,
            validade: item.validade,
            preco: item.preco,
            estoque: item.estoque,
          },
        ],
      })),
    });
  }

  return resultado;
}
