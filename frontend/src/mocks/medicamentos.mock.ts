
import type {
  Medicamento as MedicamentoData
} from "../types/medicamento.types";

import { Medicamento } from "../models/Medicamento";

function dataRelativa(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() + dias);

  return [
    data.getFullYear(),
    String(data.getMonth() + 1).padStart(2, "0"),
    String(data.getDate()).padStart(2, "0")
  ].join("-");
}

const registros: MedicamentoData[] = [
  {
    id: 1,
    nome: "Paracetamol 500mg",
    lote: "LOT001",
    validade: dataRelativa(365),
    preco: 0.50,
    estoque: 120,
    status: "DISPONIVEL",
    criadoEm: new Date().toISOString()
  },
  {
    id: 2,
    nome: "Dipirona 500mg",
    lote: "LOT002",
    validade: dataRelativa(180),
    preco: 0.80,
    estoque: 80,
    status: "DISPONIVEL",
    criadoEm: new Date().toISOString()
  },
  {
    id: 3,
    nome: "Amoxicilina 500mg",
    lote: "LOT003",
    validade: dataRelativa(90),
    preco: 2.50,
    estoque: 5,
    status: "ESTOQUE_BAIXO",
    criadoEm: new Date().toISOString()
  },
  {
    id: 4,
    nome: "Omeprazol 20mg",
    lote: "LOT004",
    validade: dataRelativa(200),
    preco: 1.20,
    estoque: 0,
    status: "SEM_ESTOQUE",
    criadoEm: new Date().toISOString()
  },
  {
    id: 5,
    nome: "Ibuprofeno 400mg",
    lote: "LOT005",
    validade: dataRelativa(-10),
    preco: 1.50,
    estoque: 30,
    status: "VENCIDO",
    criadoEm: new Date().toISOString()
  }
];

export const medicamentosMock = registros.map(
  item => new Medicamento(item).toJSON()
);
