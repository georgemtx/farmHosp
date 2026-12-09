import { prescricaoService, MOCK } from "../../services/prescricao.service";
import { aberta } from "../../types/prescricao.types";
import { esc, erro, normalizar } from "../../utils/prescricao-ui";

const statusLabels = {
  pendente: "Pendente",
  parcial: "Parcial",
  dispensada: "Dispensada",
};

function leitoPrescricao(leito?: string, leitoId?: number): string {
  if (leito) return leito;
  return leitoId === undefined ? "Não informado" : `ID ${leitoId}`;
}

export function renderPrescricoes(): string {
  return `<main class="container-xl catalogo-page"><h1>Prescrições médicas</h1><p class="fh-muted">Consulte as solicitações médicas recebidas do backend.</p>${MOCK ? '<p class="alert alert-warning">Modo demonstração — prescrições reais não carregadas.</p>' : ""}<div class="row g-2 mb-3"><div class="col-md-8"><input id="prescricao-busca" class="form-control" aria-label="Buscar prescrição" placeholder="Buscar número, leito ou medicamento"></div><div class="col-md-4"><select id="prescricao-status" class="form-select" aria-label="Status"><option value="">Todos os status retornados</option><option value="pendente">Pendentes</option><option value="parcial">Parciais</option></select></div></div><div id="prescricoes-lista" aria-live="polite">Carregando...</div></main>`;
}

export async function initPrescricoes(): Promise<void> {
  const lista = document.querySelector<HTMLElement>("#prescricoes-lista");
  const busca = document.querySelector<HTMLInputElement>("#prescricao-busca");
  const status = document.querySelector<HTMLSelectElement>("#prescricao-status");
  if (!lista || !busca || !status) return;

  try {
    const dados = await prescricaoService.listar();
    if (!lista.isConnected) return;

    const render = () => {
      const termo = normalizar(busca.value);
      const filtradas = dados.filter((prescricao) => {
        const texto = [
          prescricao.id,
          prescricao.leito,
          prescricao.leitoId,
          ...prescricao.medicamentos.flatMap((item) => [item.nome, item.lote]),
        ].join(" ");
        return (
          (!status.value || prescricao.status === status.value) &&
          normalizar(texto).includes(termo)
        );
      });

      lista.innerHTML =
        filtradas
          .map((prescricao) => {
            const temIdentificadorDeItem = prescricao.medicamentos.every(
              (item) => item.itemPrescricaoId !== null,
            );
            const linhas = prescricao.medicamentos
              .map(
                (item) => `<tr>
                  <td>${esc(item.nome)}</td>
                  <td>${esc(item.lote)}</td>
                  <td>${esc(item.quantidadePrescrita)}</td>
                  <td>${esc(item.quantidadeDispensada)}</td>
                  <td>${esc(item.quantidadeRestante)}</td>
                  <td>${esc(item.estoque)}</td>
                </tr>`,
              )
              .join("");

            return `<article class="fh-card prescricao-card mb-3 p-3">
              <div class="d-flex justify-content-between flex-wrap gap-2">
                <h2 class="h5">Prescrição #${esc(prescricao.id)}</h2>
                <span class="badge text-bg-secondary">${esc(statusLabels[prescricao.status])}</span>
              </div>
              <p class="mb-3">Leito: ${esc(leitoPrescricao(prescricao.leito, prescricao.leitoId))}${prescricao.criadoEm ? ` · Criada em ${esc(prescricao.criadoEm)}` : ""}</p>
              <div class="table-responsive"><table class="table align-middle">
                <thead><tr><th>Medicamento</th><th>Lote</th><th>Prescrito</th><th>Dispensado</th><th>Restante</th><th>Estoque</th></tr></thead>
                <tbody>${linhas || '<tr><td colspan="6">Nenhum medicamento informado.</td></tr>'}</tbody>
              </table></div>
              ${aberta(prescricao) && !temIdentificadorDeItem ? '<p class="alert alert-warning mb-2">Dispensação indisponível: a API não retorna o identificador individual item_prescricao_id exigido para a baixa.</p>' : ""}
              ${aberta(prescricao) ? `<a class="btn btn-fh" href="#/dispensacao?prescricao=${encodeURIComponent(prescricao.id)}">Abrir dispensação</a>` : ""}
            </article>`;
          })
          .join("") || "<p>Nenhuma prescrição encontrada.</p>";
    };

    busca.addEventListener("input", render);
    status.addEventListener("change", render);
    render();
  } catch (error) {
    if (lista.isConnected) lista.textContent = erro(error);
  }
}
