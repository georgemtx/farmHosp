import { objeto, texto, numero, inteiro } from "./api.config";
import { Medicamento } from "../models/Medicamento";
import type { Medicamento as DadosMedicamento } from "../types/medicamento.types";
import type { PrescricaoMedica } from "../types/prescricao.types";
import type { HistoricoDispensacao } from "../types/historico.types";
function array(v: unknown, campo: string): unknown[] {
  if (!Array.isArray(v)) throw new Error(`Campo incompatível: ${campo}.`);
  return v;
}
function data(v: unknown, campo: string): string {
  const s = texto(v, campo);
  if (!/^\d{4}-\d{2}-\d{2}/.test(s) || !Number.isFinite(Date.parse(s)))
    throw new Error(`Data incompatível: ${campo}.`);
  return s;
}
function opcional(v: unknown): string {
  return typeof v === "string" ? v : "";
}
export function medicamento(raw: unknown): DadosMedicamento {
  const m = objeto(raw);
  return new Medicamento({
    id: inteiro(m.id, "medicamento.id", 1),
    nome: texto(m.nome, "nome"),
    lote: texto(m.lote, "lote"),
    validade: data(m.validade, "validade"),
    preco: numero(m.preco ?? m.preco_unitario, "preco"),
    estoque: inteiro(m.estoque, "estoque"),
    status: "DISPONIVEL",
    criadoEm: opcional(m.criadoEm ?? m.criado_em),
  }).toJSON();
}
export function prescricao(raw: unknown): PrescricaoMedica {
  const p = objeto(raw),
    m = objeto(p.medico),
    a = objeto(p.paciente);
  const statusBruto = texto(
    p.status,
    "prescricao.status",
  ).toUpperCase();
  const status =
    statusBruto === "PARCIAL"
      ? "PARCIALMENTE_DISPENSADA"
      : statusBruto;
  if (
    ![
      "PENDENTE",
      "PARCIALMENTE_DISPENSADA",
      "DISPENSADA",
      "CANCELADA",
    ].includes(status)
  )
    throw new Error("Status de prescrição desconhecido.");
  const resultado: PrescricaoMedica = {
    id: inteiro(p.id, "prescricao.id", 1),
    medico: {
      id: inteiro(m.id, "medico.id", 1),
      nome: texto(m.nome, "medico.nome"),
      especialidade: opcional(m.especialidade),
    },
    paciente: {
      id: inteiro(a.id, "paciente.id", 1),
      nome: texto(a.nome, "paciente.nome"),
      leito: texto(a.leito ?? p.leito, "leito"),
      setor: opcional(a.setor),
    },
    status: status as PrescricaoMedica["status"],
    criadoEm: data(p.criadoEm ?? p.criado_em, "prescricao.criadoEm"),
    medicamentos: array(p.medicamentos ?? p.itens, "medicamentos").map((v) => {
      const i = objeto(v);
      const quantidade = inteiro(i.quantidade, "quantidade", 1),
        quantidadeDispensada = inteiro(
          i.quantidadeDispensada ?? i.quantidade_dispensada,
          "quantidadeDispensada",
        );
      if (quantidadeDispensada > quantidade)
        throw new Error("Saldo de prescrição inválido.");
      return {
        id: inteiro(i.id, "itemPrescricao.id", 1),
        nomeMedicamento: texto(
          i.nomeMedicamento ?? i.nome_medicamento,
          "nomeMedicamento",
        ),
        dosagem: opcional(i.dosagem),
        quantidade,
        quantidadeDispensada,
        lotes: array(i.lotes, "lotes").map(medicamento),
      };
    }),
  };
  const lotes = resultado.medicamentos.flatMap((i) => i.lotes.map((l) => l.id));
  if (new Set(lotes).size !== lotes.length)
    throw new Error(
      "Prescrição contém lote ambíguo; confirme a associação com o backend.",
    );
  return resultado;
}
export function historico(raw: unknown): HistoricoDispensacao {
  const h = objeto(raw),
    p = objeto(h.paciente),
    m = objeto(h.medico);
  return {
    id: inteiro(h.id, "dispensacao.id", 1),
    prescricaoId: inteiro(h.prescricaoId ?? h.prescricao_id, "prescricaoId", 1),
    paciente: {
      id: inteiro(p.id, "paciente.id", 1),
      nome: texto(p.nome, "paciente.nome"),
      leito: texto(p.leito ?? h.leito, "leito"),
      setor: opcional(p.setor),
    },
    medico: {
      id: inteiro(m.id, "medico.id", 1),
      nome: texto(m.nome, "medico.nome"),
      especialidade: opcional(m.especialidade),
    },
    valorTotal: numero(h.valorTotal ?? h.valor_total, "valorTotal"),
    criadoEm: data(h.criadoEm ?? h.criado_em, "dispensacao.criadoEm"),
    itens: array(h.itens, "itens").map((v) => {
      const i = objeto(v);
      return {
        medicamentoId: inteiro(
          i.medicamentoId ?? i.medicamento_id,
          "medicamentoId",
          1,
        ),
        itemPrescricaoId: inteiro(
          i.itemPrescricaoId ?? i.item_prescricao_id,
          "itemPrescricaoId",
          1,
        ),
        nome: texto(i.nome, "nome"),
        lote: texto(i.lote, "lote"),
        quantidade: inteiro(i.quantidade, "quantidade", 1),
        precoUnitario: numero(
          i.precoUnitario ?? i.preco_unitario,
          "precoUnitario",
        ),
        subtotal: numero(i.subtotal, "subtotal"),
      };
    }),
  };
}
