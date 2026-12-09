import type { HistoricoDispensacao } from "../types/historico.types";

export const historicoMock: HistoricoDispensacao[] = [
  {
    id: 3,
    prescricaoId: 101,
    leito: "UTI-012",
    totalItens: 2,
    valorTotal: 28.9,
    criadoEm: "2026-12-07T14:30:00-03:00",
  },
  {
    id: 2,
    prescricaoId: 102,
    leito: "101-A",
    totalItens: 1,
    valorTotal: 38.4,
    criadoEm: "2026-12-06T10:15:00-03:00",
  },
  {
    id: 1,
    prescricaoId: 103,
    leito: "205-B",
    totalItens: 1,
    valorTotal: 35.6,
    criadoEm: "2026-12-05T09:20:00-03:00",
  },
];
