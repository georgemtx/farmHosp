import { api, MOCK } from "../../services/prescricao.service";

import type { DispensacaoResponse } from "../../types/dispensacao.types";

import { esc, moeda, erro } from "../../utils/prescricao-ui";

export function renderHistorico(): string {
  return `<main class="container-xl catalogo-page"><h1>Histórico de dispensações</h1><p class="fh-muted">Consulte as dispensações registradas.</p><div id="historico-lista" aria-live="polite">Carregando...</div></main>`;
}
export async function initHistorico(): Promise<void> {
  const el = document.querySelector<HTMLElement>("#historico-lista");
  if (!el) return;
  if (MOCK) {
    el.textContent = "Modo demonstração: nenhum registro real.";
    return;
  }
  try {
    const { data } = await api<{ data: DispensacaoResponse[] }>(
      "/dispensacoes",
    );
    if (!el.isConnected) return;
    el.innerHTML =
      data
        .map(
          (d) =>
            `<article class="prescricao-card p-3 mb-3"><h2 class="h5">Dispensação #${esc(d.id)} · Prescrição #${esc(d.prescricaoId)}</h2><p>${esc(d.pacienteNome)} · Leito ${esc(d.leito)} · ${esc(new Date(d.criadoEm).toLocaleString("pt-BR"))}</p><div class="table-responsive"><table class="table"><thead><tr><th>Medicamento</th><th>Lote</th><th>Quantidade</th><th>Subtotal</th></tr></thead><tbody>${d.itens.map((i) => `<tr><td>${esc(i.nome)}</td><td>${esc(i.lote)}</td><td>${esc(i.quantidade)}</td><td>${esc(moeda(i.subtotal))}</td></tr>`).join("")}</tbody></table></div><strong>Total: ${esc(moeda(d.valorTotal))}</strong></article>`,
        )
        .join("") || "Nenhuma dispensação registrada.";
  } catch (e) {
    if (el.isConnected) el.textContent = erro(e);
  }
}
