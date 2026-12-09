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
export function medicamento(raw: unknown): DadosMedicamento {
  const m = objeto(raw);
  const criadoEm = m.criado_em ?? m.criadoEm;
  return new Medicamento({
    id: inteiro(m.id, "medicamento.id", 1),
    nome: texto(m.nome, "nome"),
    lote: texto(m.lote, "lote"),
    validade: data(m.validade, "validade"),
    preco: numero(m.preco ?? m.preco_unitario, "preco"),
    estoque: inteiro(m.estoque, "estoque"),
    status: "DISPONIVEL",
    ...(criadoEm !== undefined
      ? { criadoEm: data(criadoEm, "criado_em") }
      : {}),
  }).toJSON();
}
export function prescricao(raw: unknown): PrescricaoMedica {
  const p = objeto(raw);
  const status = texto(p.status, "prescricao.status").toLowerCase();
  if (!["pendente", "parcial", "dispensada"].includes(status))
    throw new Error("Status de prescrição desconhecido.");
  const resultado: PrescricaoMedica = {
    id: inteiro(p.id, "prescricao.id", 1),
    ...(typeof p.leito === "string" ? { leito: p.leito } : {}),
    ...(p.leito_id !== undefined
      ? { leitoId: inteiro(p.leito_id, "prescricao.leito_id", 1) }
      : {}),
    status: status as PrescricaoMedica["status"],
    ...(p.criado_em !== undefined
      ? { criadoEm: data(p.criado_em, "prescricao.criado_em") }
      : {}),
    medicamentos: array(p.medicamentos, "medicamentos").map((v) => {
      const i = objeto(v);
      const quantidadePrescrita = inteiro(
          i.quantidade_prescrita,
          "quantidade_prescrita",
          1,
        ),
        quantidadeDispensada = inteiro(
          i.quantidade_dispensada,
          "quantidade_dispensada",
        ),
        quantidadeRestante = inteiro(
          i.quantidade_restante,
          "quantidade_restante",
        );
      if (
        quantidadeDispensada > quantidadePrescrita ||
        quantidadeRestante !== quantidadePrescrita - quantidadeDispensada
      )
        throw new Error("Saldo de prescrição inválido.");
      return {
        itemPrescricaoId:
          i.item_prescricao_id === undefined
            ? null
            : inteiro(i.item_prescricao_id, "item_prescricao_id", 1),
        medicamentoId: inteiro(i.medicamento_id, "medicamento_id", 1),
        nome: texto(i.nome, "nome"),
        lote: texto(i.lote, "lote"),
        validade: data(i.validade, "validade"),
        preco: numero(i.preco, "preco"),
        estoque: inteiro(i.estoque, "estoque"),
        quantidadePrescrita,
        quantidadeDispensada,
        quantidadeRestante,
      };
    }),
  };
  return resultado;
}
export function historico(raw: unknown): HistoricoDispensacao {
  const h = objeto(raw);
  return {
    id: inteiro(h.id, "dispensacao.id", 1),
    prescricaoId: inteiro(h.prescricaoId ?? h.prescricao_id, "prescricaoId", 1),
    leito: texto(h.leito, "leito"),
    totalItens: inteiro(h.total_itens, "total_itens"),
    valorTotal: numero(h.valorTotal ?? h.valor_total, "valorTotal"),
    criadoEm: data(h.criadoEm ?? h.criado_em, "dispensacao.criadoEm"),
  };
}
