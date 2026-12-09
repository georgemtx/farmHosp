import { medicamentoService } from "./services/medicamento.service";
import { prescricaoService } from "./services/prescricao.service";
import { historicoService } from "./services/historico.service";
import type { CriarMedicamentoDTO, Medicamento } from "./types/medicamento.types";
import type { PrescricaoMedica } from "./types/prescricao.types";
import type { HistoricoDispensacao } from "./types/historico.types";

export type { Medicamento };
export type Prescricao = PrescricaoMedica;
export type Dispensacao = HistoricoDispensacao;

const limiteCompleto = Number.MAX_SAFE_INTEGER;

export const api = {
  async listarMedicamentos(): Promise<Medicamento[]> {
    const resultado = await medicamentoService.listar({
      page: 1,
      limit: limiteCompleto,
    });
    return resultado.data;
  },

  cadastrarMedicamento(dados: CriarMedicamentoDTO): Promise<Medicamento> {
    return medicamentoService.cadastrar(dados);
  },

  listarPrescricoes(): Promise<PrescricaoMedica[]> {
    return prescricaoService.listar();
  },

  async listarDispensacoes(): Promise<HistoricoDispensacao[]> {
    const resultado = await historicoService.listar({
      page: 1,
      limit: limiteCompleto,
    });
    return resultado.data;
  },
};
