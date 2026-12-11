import type {
  HistoricoDispensacao,
} from "../types/historico.types";

export const historicoMock: HistoricoDispensacao[] = [
  {
    id: 3,
    prescricaoId: 101,

    paciente: {
      id: 1,
      nome: "Maria Oliveira",
      leito: "UTI-012",
      setor: "UTI",
    },

    medico: {
      id: 10,
      nome: "Dra. Ana Martins",
      especialidade: "Cardiologia",
    },

    itens: [
      {
        medicamentoId: 1,
        itemPrescricaoId: 1001,
        nome: "Paracetamol",
        lote: "L2026-A",
        quantidade: 5,
        precoUnitario: 4.50,
        subtotal: 22.50,
      },
      {
        medicamentoId: 2,
        itemPrescricaoId: 1002,
        nome: "Dipirona",
        lote: "L2026-B",
        quantidade: 2,
        precoUnitario: 3.20,
        subtotal: 6.40,
      },
    ],

    valorTotal: 28.90,
    criadoEm: "2026-12-07T14:30:00-03:00",
  },

  {
    id: 2,
    prescricaoId: 102,

    paciente: {
      id: 2,
      nome: "José Ferreira",
      leito: "101-A",
      setor: "Internação",
    },

    medico: {
      id: 11,
      nome: "Dr. Rafael Almeida",
      especialidade: "Clínica Geral",
    },

    itens: [
      {
        medicamentoId: 3,
        itemPrescricaoId: 1003,
        nome: "Amoxicilina",
        lote: "L2026-C",
        quantidade: 3,
        precoUnitario: 12.80,
        subtotal: 38.40,
      },
    ],

    valorTotal: 38.40,
    criadoEm: "2026-12-06T10:15:00-03:00",
  },

  {
    id: 1,
    prescricaoId: 103,

    paciente: {
      id: 3,
      nome: "Ana Costa",
      leito: "205-B",
      setor: "Enfermaria",
    },

    medico: {
      id: 12,
      nome: "Dra. Camila Souza",
      especialidade: "Neurologia",
    },

    itens: [
      {
        medicamentoId: 4,
        itemPrescricaoId: 1004,
        nome: "Omeprazol",
        lote: "L2026-D",
        quantidade: 4,
        precoUnitario: 8.90,
        subtotal: 35.60,
      },
    ],

    valorTotal: 35.60,
    criadoEm: "2026-12-05T09:20:00-03:00",
  },
];