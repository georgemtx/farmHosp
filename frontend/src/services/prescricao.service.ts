import { MOCK, listarTudo } from "./api.config";
export { MOCK } from "./api.config";
import { prescricao } from "./adapters";
import type { PrescricaoMedica } from "../types/prescricao.types";

export const prescricaoService = {
  async listar(): Promise<PrescricaoMedica[]> {
    if (MOCK) return [];
    return (await listarTudo("/prescricoes", "prescricoes")).map(prescricao);
  },

  async buscarPorId(id: number): Promise<PrescricaoMedica> {
    const encontrada = (await this.listar()).find((item) => item.id === id);
    if (!encontrada) throw new Error("Prescrição não encontrada.");
    return encontrada;
  },
};
