import { Modal } from "bootstrap";
import { MOCK } from "../../services/prescricao.service";

import { historicoService } from
  "../../services/historico.service";

import type {
  HistoricoDispensacao,
  HistoricoResponse,
} from "../../types/historico.types";

function escapeHtml(valor: unknown): string {
  const elemento = document.createElement("span");
  elemento.textContent = String(valor ?? "");
  return elemento.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function formatarMoeda(valor: number): string {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarData(valor: string): string {
  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return "Data indisponível";
  }

  return data.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function totalUnidades(
  registro: HistoricoDispensacao
): number {
  return registro.itens.reduce(
    (total, item) => total + item.quantidade,
    0
  );
}

export function renderHistorico(): string {
  return `
    <main class="container-xl historico-page">

      <header class="historico-header fh-section-header">

        <div>
          <span class="fh-eyebrow">Acompanhamento</span>
          <h1>Histórico de dispensações</h1>

          <p class="fh-muted mb-0">
            Consulte e acompanhe os medicamentos
            dispensados.
          </p>
        </div>

        <button
          id="atualizar-historico"
          class="btn btn-outline-secondary"
          type="button"
        >
          <i class="bi bi-arrow-clockwise me-2"></i>
          Atualizar
        </button>

      </header>

      ${MOCK ? '<div class="alert alert-warning">Modo demonstração: registros fictícios.</div>' : ""}
      <div
        id="historico-feedback"
        role="status"
        aria-live="polite"
      ></div>

      <section class="row g-3 mb-4">

        <div class="col-12 col-md-4">
          <article class="historico-stat-card">

            <div class="historico-stat-icon">
              <i class="bi bi-clipboard-check"></i>
            </div>

            <div>
              <span class="historico-stat-label">
                Dispensações
              </span>

              <h2 id="historico-total">--</h2>
            </div>

          </article>
        </div>

        <div class="col-12 col-md-4">
          <article class="historico-stat-card">

            <div class="historico-stat-icon">
              <i class="bi bi-box-seam"></i>
            </div>

            <div>
              <span class="historico-stat-label">
                Unidades dispensadas
              </span>

              <h2 id="historico-unidades">--</h2>
            </div>

          </article>
        </div>

        <div class="col-12 col-md-4">
          <article class="historico-stat-card">

            <div class="historico-stat-icon">
              <i class="bi bi-cash-stack"></i>
            </div>

            <div>
              <span class="historico-stat-label">
                Valor total
              </span>

              <h2 id="historico-valor">--</h2>
            </div>

          </article>
        </div>

      </section>

      <section class="historico-card">

        <div class="historico-filtros">

          <div class="row g-3 align-items-end">

            <div class="col-12 col-lg-5">

              <label
                for="historico-search"
                class="form-label"
              >
                Pesquisar
              </label>

              <div class="input-group">

                <span class="input-group-text">
                  <i class="bi bi-search"></i>
                </span>

                <input
                  id="historico-search"
                  type="search"
                  class="form-control"
                  placeholder="Paciente, leito ou prescrição..."
                  autocomplete="off"
                />

              </div>

            </div>

            <div class="col-6 col-lg-2">

              <label
                for="historico-inicio"
                class="form-label"
              >
                Data inicial
              </label>

              <input
                id="historico-inicio"
                type="date"
                class="form-control"
              />

            </div>

            <div class="col-6 col-lg-2">

              <label
                for="historico-fim"
                class="form-label"
              >
                Data final
              </label>

              <input
                id="historico-fim"
                type="date"
                class="form-control"
              />

            </div>

            <div class="col-6 col-lg-1">

              <button
                id="historico-filtrar"
                class="btn btn-fh w-100"
                type="button"
                aria-label="Aplicar filtros"
                title="Aplicar filtros"
              >
                <i class="bi bi-funnel"></i>
              </button>

            </div>

            <div class="col-6 col-lg-2">

              <button
                id="historico-limpar"
                class="btn btn-outline-secondary w-100"
                type="button"
              >
                Limpar
              </button>

            </div>

          </div>

        </div>

        <div class="table-responsive">

          <table class="table historico-table align-middle">

            <thead>
              <tr>
                <th>Registro</th>
                <th>Paciente</th>
                <th>Leito</th>
                <th>Médico</th>
                <th>Data e hora</th>
                <th>Unidades</th>
                <th>Valor total</th>
                <th>Status</th>
                <th>Ação</th>
              </tr>
            </thead>

            <tbody id="historico-body">

              <tr>
                <td colspan="9" class="text-center py-5">

                  <div
                    class="spinner-border"
                    role="status"
                  >
                    <span class="visually-hidden">
                      Carregando...
                    </span>
                  </div>

                </td>
              </tr>

            </tbody>

          </table>

        </div>

        <footer class="historico-pagination">

          <span
            id="historico-info"
            class="fh-muted"
          >
            Carregando registros...
          </span>

          <div class="d-flex align-items-center gap-2">

            <button
              id="historico-prev"
              class="btn btn-outline-secondary btn-sm"
              type="button"
              aria-label="Página anterior"
              disabled
            >
              <i class="bi bi-chevron-left"></i>
            </button>

            <span
              id="historico-page"
              class="historico-page-number"
            >
              1
            </span>

            <button
              id="historico-next"
              class="btn btn-outline-secondary btn-sm"
              type="button"
              aria-label="Próxima página"
              disabled
            >
              <i class="bi bi-chevron-right"></i>
            </button>

          </div>

        </footer>

      </section>

      <div
        class="modal fade"
        id="historicoModal"
        tabindex="-1"
        aria-labelledby="historicoModalTitulo"
        aria-hidden="true"
      >

        <div class="modal-dialog modal-xl modal-dialog-centered
                    modal-dialog-scrollable">

          <div class="modal-content">

            <div class="modal-header">

              <h5
                class="modal-title"
                id="historicoModalTitulo"
              >
                Detalhes da dispensação
              </h5>

              <button
                type="button"
                class="btn-close"
                data-bs-dismiss="modal"
                aria-label="Fechar"
              ></button>

            </div>

            <div
              class="modal-body"
              id="historico-modal-body"
            ></div>

            <div class="modal-footer">

              <button
                type="button"
                class="btn btn-outline-secondary"
                data-bs-dismiss="modal"
              >
                Fechar
              </button>

            </div>

          </div>

        </div>

      </div>

    </main>
  `;
}

export function initHistorico(): void {
  const elementos = {
    body: document.querySelector<HTMLTableSectionElement>(
      "#historico-body"
    ),

    search: document.querySelector<HTMLInputElement>(
      "#historico-search"
    ),

    inicio: document.querySelector<HTMLInputElement>(
      "#historico-inicio"
    ),

    fim: document.querySelector<HTMLInputElement>(
      "#historico-fim"
    ),

    filtrar: document.querySelector<HTMLButtonElement>(
      "#historico-filtrar"
    ),

    limpar: document.querySelector<HTMLButtonElement>(
      "#historico-limpar"
    ),

    atualizar: document.querySelector<HTMLButtonElement>(
      "#atualizar-historico"
    ),

    prev: document.querySelector<HTMLButtonElement>(
      "#historico-prev"
    ),

    next: document.querySelector<HTMLButtonElement>(
      "#historico-next"
    ),

    info: document.querySelector<HTMLElement>(
      "#historico-info"
    ),

    page: document.querySelector<HTMLElement>(
      "#historico-page"
    ),

    total: document.querySelector<HTMLElement>(
      "#historico-total"
    ),

    unidades: document.querySelector<HTMLElement>(
      "#historico-unidades"
    ),

    valor: document.querySelector<HTMLElement>(
      "#historico-valor"
    ),

    feedback: document.querySelector<HTMLElement>(
      "#historico-feedback"
    ),

    modal: document.querySelector<HTMLElement>(
      "#historicoModal"
    ),

    modalBody: document.querySelector<HTMLElement>(
      "#historico-modal-body"
    ),

    modalTitulo: document.querySelector<HTMLElement>(
      "#historicoModalTitulo"
    ),
  };

  const {
    body,
    search,
    inicio,
    fim,
    filtrar,
    limpar,
    atualizar,
    prev,
    next,
    info,
    page,
    total,
    unidades,
    valor,
    feedback,
    modal,
    modalBody,
    modalTitulo,
  } = elementos;

  if (
    !body ||
    !search ||
    !inicio ||
    !fim ||
    !filtrar ||
    !limpar ||
    !atualizar ||
    !prev ||
    !next ||
    !info ||
    !page ||
    !total ||
    !unidades ||
    !valor ||
    !feedback ||
    !modal ||
    !modalBody ||
    !modalTitulo
  ) {
    return;
  }

  const ui = {
    body,
    search,
    inicio,
    fim,
    filtrar,
    limpar,
    atualizar,
    prev,
    next,
    info,
    page,
    total,
    unidades,
    valor,
    feedback,
    modal,
    modalBody,
    modalTitulo,
  };

  let registros: HistoricoDispensacao[] = [];

  let paginaAtual = 1;
  let totalPaginas = 1;

  const limite = 10;

  let timer: ReturnType<typeof setTimeout> | undefined;

  let controller: AbortController | undefined;

  let requestId = 0;

  function paginaAtiva(): boolean {
    return ui.body.isConnected;
  }

  function exibirFeedback(
    mensagem: string,
    tipo: "danger" | "warning" | "success"
  ): void {
    ui.feedback.innerHTML = `
      <div
        class="alert alert-${tipo} alert-dismissible fade show"
        role="alert"
      >
        ${escapeHtml(mensagem)}

        <button
          type="button"
          class="btn-close"
          data-bs-dismiss="alert"
          aria-label="Fechar"
        ></button>
      </div>
    `;
  }

  function renderizarIndicadores(
    resultado: HistoricoResponse
  ): void {
    ui.total.textContent = String(
      resultado.resumo?.totalDispensacoes ??
      resultado.pagination.total
    ).padStart(2, "0");

    ui.unidades.textContent =
      resultado.resumo
        ? String(resultado.resumo.totalUnidades)
        : "--";

    ui.valor.textContent =
      resultado.resumo
        ? formatarMoeda(resultado.resumo.valorTotal)
        : "--";
  }

  function renderizarTabela(): void {
    if (!registros.length) {
      ui.body.innerHTML = `
        <tr>
          <td colspan="9">

            <div class="historico-empty">

              <i class="bi bi-clock-history"></i>

              <h5>Nenhuma dispensação encontrada</h5>

              <p>
                Não existem registros para os filtros
                selecionados.
              </p>

            </div>

          </td>
        </tr>
      `;

      return;
    }

    ui.body.innerHTML = registros
      .map((registro) => {
        return `
          <tr>

            <td>
              <strong>
                #${String(registro.id).padStart(3, "0")}
              </strong>

              <small class="d-block fh-muted">
                Prescrição #${escapeHtml(registro.prescricaoId)}
              </small>
            </td>

            <td>
              <strong>
                ${escapeHtml(registro.paciente.nome)}
              </strong>

              <small class="d-block fh-muted">
                ${escapeHtml(registro.paciente.setor)}
              </small>
            </td>

            <td>
              <span class="historico-leito">
                ${escapeHtml(registro.paciente.leito)}
              </span>
            </td>

            <td>
              ${escapeHtml(registro.medico.nome)}

              <small class="d-block fh-muted">
                ${escapeHtml(registro.medico.especialidade)}
              </small>
            </td>

            <td>
              ${escapeHtml(formatarData(registro.criadoEm))}
            </td>

            <td>
              ${totalUnidades(registro)}
            </td>

            <td class="historico-money">
              ${formatarMoeda(registro.valorTotal)}
            </td>

            <td>
              <span class="historico-status">
                <i class="bi bi-check-circle"></i>
                Concluída
              </span>
            </td>

            <td>
              <button
                type="button"
                class="btn btn-outline-secondary btn-sm"
                data-historico-id="${escapeHtml(registro.id)}"
                title="Visualizar detalhes"
                aria-label="Visualizar detalhes da dispensação"
              >
                <i class="bi bi-eye"></i>
              </button>
            </td>

          </tr>
        `;
      })
      .join("");
  }

  function abrirDetalhes(
    registro: HistoricoDispensacao
  ): void {
    ui.modalTitulo.textContent =
      `Dispensação #${registro.id}`;

    const itens = registro.itens
      .map(
        (item) => `
          <tr>
            <td>${escapeHtml(item.nome)}</td>
            <td>${escapeHtml(item.lote)}</td>
            <td>${item.quantidade}</td>
            <td>${formatarMoeda(item.precoUnitario)}</td>
            <td>${formatarMoeda(item.subtotal)}</td>
          </tr>
        `
      )
      .join("");

    ui.modalBody.innerHTML = `
      <div class="row g-3 mb-4">

        <div class="col-md-6">
          <div class="historico-detail-card">

            <h6>
              <i class="bi bi-person me-2"></i>
              Paciente
            </h6>

            <strong>
              ${escapeHtml(registro.paciente.nome)}
            </strong>

            <p class="mb-1">
              Leito:
              ${escapeHtml(registro.paciente.leito)}
            </p>

            <p class="mb-0">
              Setor:
              ${escapeHtml(registro.paciente.setor)}
            </p>

          </div>
        </div>

        <div class="col-md-6">
          <div class="historico-detail-card">

            <h6>
              <i class="bi bi-person-badge me-2"></i>
              Médico responsável
            </h6>

            <strong>
              ${escapeHtml(registro.medico.nome)}
            </strong>

            <p class="mb-1">
              ${escapeHtml(registro.medico.especialidade)}
            </p>

            <p class="mb-0">
              Prescrição #${escapeHtml(registro.prescricaoId)}
            </p>

          </div>
        </div>

      </div>

      <h6 class="mb-3">Medicamentos dispensados</h6>

      <div class="table-responsive">

        <table class="table align-middle">

          <thead>
            <tr>
              <th>Medicamento</th>
              <th>Lote</th>
              <th>Quantidade</th>
              <th>Preço unitário</th>
              <th>Subtotal</th>
            </tr>
          </thead>

          <tbody>
            ${itens}
          </tbody>

        </table>

      </div>

      <div class="historico-detail-total">

        <div>
          <small class="fh-muted">
            Data da dispensação
          </small>

          <p class="mb-0">
            ${escapeHtml(formatarData(registro.criadoEm))}
          </p>
        </div>

        <div>
          <small class="fh-muted">
            Valor total
          </small>

          <h4 class="mb-0">
            ${formatarMoeda(registro.valorTotal)}
          </h4>
        </div>

      </div>
    `;

    Modal.getOrCreateInstance(ui.modal).show();
  }

  async function carregar(): Promise<void> {
    if (!paginaAtiva()) return;

    controller?.abort();

    const id = ++requestId;

    if (
      ui.inicio.value &&
      ui.fim.value &&
      ui.inicio.value > ui.fim.value
    ) {
      exibirFeedback(
        "A data inicial não pode ser posterior à data final.",
        "warning"
      );

      ui.atualizar.disabled = false;

      return;
    }

    controller = new AbortController();

    ui.feedback.innerHTML = "";

    ui.prev.disabled = true;
    ui.next.disabled = true;
    ui.atualizar.disabled = true;

    registros = [];

    ui.body.innerHTML = `
      <tr>
        <td colspan="9" class="text-center py-5">

          <div
            class="spinner-border"
            role="status"
          >
            <span class="visually-hidden">
              Carregando...
            </span>
          </div>

          <p class="fh-muted mt-3 mb-0">
            Carregando histórico...
          </p>

        </td>
      </tr>
    `;

    try {
      const resultado = await historicoService.listar(
        {
          page: paginaAtual,
          limit: limite,

          ...(ui.search.value.trim()
            ? { search: ui.search.value.trim() }
            : {}),

          ...(ui.inicio.value
            ? { dataInicio: ui.inicio.value }
            : {}),

          ...(ui.fim.value
            ? { dataFim: ui.fim.value }
            : {}),
        },
        controller.signal
      );

      if (
        !paginaAtiva() ||
        id !== requestId
      ) {
        return;
      }

      registros = resultado.data;

      totalPaginas = Math.max(
        1,
        resultado.pagination.totalPages
      );

      if (paginaAtual > totalPaginas) {
        paginaAtual = totalPaginas;
        void carregar();
        return;
      }

      renderizarTabela();

      renderizarIndicadores(resultado);

      const quantidade = resultado.pagination.total;

      const primeiro =
        quantidade === 0
          ? 0
          : (paginaAtual - 1) * limite + 1;

      const ultimo = Math.min(
        paginaAtual * limite,
        quantidade
      );

      ui.info.textContent =
        `Mostrando ${primeiro}–${ultimo} de ` +
        `${quantidade} registros`;

      ui.page.textContent = String(paginaAtual);

      ui.prev.disabled = paginaAtual <= 1;

      ui.next.disabled =
        paginaAtual >= totalPaginas;

    } catch (error) {
      if (
        !paginaAtiva() ||
        id !== requestId
      ) {
        return;
      }

      if (
        error instanceof Error &&
        error.name === "AbortError"
      ) {
        return;
      }

      ui.body.innerHTML = `
        <tr>
          <td colspan="9" class="text-center py-5">
            Não foi possível carregar os registros.
          </td>
        </tr>
      `;

      ui.info.textContent = "Histórico indisponível";

      ui.total.textContent = "--";
      ui.unidades.textContent = "--";
      ui.valor.textContent = "--";

      exibirFeedback(
        error instanceof Error
          ? error.message
          : "Erro ao consultar o histórico.",
        "danger"
      );

    } finally {
      if (
        paginaAtiva() &&
        id === requestId
      ) {
        ui.atualizar.disabled = false;
      }
    }
  }

  function aplicarFiltros(): void {
    clearTimeout(timer);

    paginaAtual = 1;

    void carregar();
  }

  ui.search.addEventListener("input", () => {
    clearTimeout(timer);

    controller?.abort();

    requestId++;

    timer = setTimeout(() => {
      aplicarFiltros();
    }, 350);
  });

  ui.filtrar.addEventListener(
    "click",
    aplicarFiltros
  );

  ui.limpar.addEventListener("click", () => {
    ui.search.value = "";
    ui.inicio.value = "";
    ui.fim.value = "";

    aplicarFiltros();
  });

  ui.atualizar.addEventListener("click", () => {
    clearTimeout(timer);
    void carregar();
  });

  ui.prev.addEventListener("click", () => {
    if (paginaAtual <= 1) return;

    paginaAtual--;

    void carregar();
  });

  ui.next.addEventListener("click", () => {
    if (paginaAtual >= totalPaginas) return;

    paginaAtual++;

    void carregar();
  });

  ui.body.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const botao = event.target.closest<HTMLButtonElement>(
      "button[data-historico-id]"
    );

    if (!botao) return;

    const id = Number(botao.dataset.historicoId);

    const registro = registros.find(
      (item) => item.id === id
    );

    if (registro) {
      abrirDetalhes(registro);
    }
  });

  void carregar().then(() => {
    const id = Number(new URLSearchParams(location.hash.split("?")[1] ?? "").get("confirmada"));
    if (paginaAtiva() && Number.isSafeInteger(id) && id > 0 && registros.some(r => r.id === id)) {
      exibirFeedback(`Dispensação #${id} registrada.`, "success");
    }
  });
}
