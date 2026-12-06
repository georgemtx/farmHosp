import * as repository from "../repositories/prescricaoRepository.js";

export async function listarPrescricoes() {
  return repository.listarPrescricoes();
}
