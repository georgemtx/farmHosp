
import { Modal } from "bootstrap";

import { carrinho } from "../../store/carrinho.store";

import { medicamentoService } from "../../services/medicamento.service";

import type {
  Medicamento,
  MedicamentoStatus
} from "../../types/medicamento.types";

/* ==================================================
   STATUS DOS MEDICAMENTOS
================================================== */

const statusLabels: Record<MedicamentoStatus, string> = {
  DISPONIVEL: "Disponível",
  ESTOQUE_BAIXO: "Estoque baixo",
  SEM_ESTOQUE: "Sem estoque",
  VENCIDO: "Vencido"
};

/* ==================================================
   FUNÇÕES AUXILIARES
================================================== */

function escapeHtml(value: string): string {
  const element = document.createElement("span");

  element.textContent = value;

  return element.innerHTML;
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(value);
}

function formatDate(value: string): string {
  return value.slice(0, 10).split("-").reverse().join("/");
}

function obterDataAtual(): string {
  const hoje = new Date();

  return [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, "0"),
    String(hoje.getDate()).padStart(2, "0")
  ].join("-");
}

function medicamentoVencido(
  medicamento: Medicamento
): boolean {
  return (
    medicamento.status === "VENCIDO" ||
    medicamento.validade.slice(0, 10) < obterDataAtual()
  );
}

/* ==================================================
   FEEDBACK AO USUÁRIO
================================================== */

function feedback(
  selector: string,
  mensagem: string,
  tipo: "success" | "danger" | "warning" | "info"
): void {

  const container = document.querySelector(selector);

  if (!container) return;

  const icones = {
    success: "bi-check-circle-fill",
    danger: "bi-exclamation-circle-fill",
    warning: "bi-exclamation-triangle-fill",
    info: "bi-info-circle-fill"
  };

  container.innerHTML = `
    <div
      class="alert alert-${tipo} alert-dismissible fade show"
      role="alert">

      <i class="bi ${icones[tipo]} me-2"></i>

      ${escapeHtml(mensagem)}

      <button
        type="button"
        class="btn-close"
        data-bs-dismiss="alert"
        aria-label="Fechar mensagem">
      </button>

    </div>
  `;
}

/* ==================================================
   RENDERIZAÇÃO DA TABELA
================================================== */

function renderRows(
  medicamentos: Medicamento[]
): void {

  const tbody =
    document.querySelector<HTMLTableSectionElement>(
      "#medicamentos-body"
    );

  if (!tbody) return;

  if (medicamentos.length === 0) {

    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-5">

          <i class="bi bi-search fs-3 d-block mb-2"></i>

          Nenhum medicamento encontrado.

        </td>
      </tr>
    `;

    return;
  }

  const itensCarrinho = carrinho.listarItens();

  tbody.innerHTML = medicamentos.map(m => {

    const quantidadeSelecionada =
      itensCarrinho.find(
        item => item.medicamento.id === m.id
      )?.quantidade ?? 0;

    const vencido = medicamentoVencido(m);

    const estoqueRestante = Math.max(
      0,
      m.estoque - quantidadeSelecionada
    );

    const bloqueado =
      vencido ||
      m.status === "SEM_ESTOQUE" ||
      estoqueRestante === 0;

    const statusAtual: MedicamentoStatus =
      vencido ? "VENCIDO" : m.status;

    let tituloBotao = "Abrir dispensação";

    if (vencido) {
      tituloBotao = "Medicamento vencido";
    } else if (m.estoque <= 0) {
      tituloBotao = "Medicamento sem estoque";
    } else if (estoqueRestante === 0) {
      tituloBotao = "Limite de estoque selecionado";
    }

    return `
      <tr>

        <!-- Nome -->
        <td class="fw-medium">
          ${escapeHtml(m.nome)}
        </td>

        <!-- Lote -->
        <td>
          ${escapeHtml(m.lote)}
        </td>

        <!-- Validade -->
        <td>
          ${escapeHtml(formatDate(m.validade))}
        </td>

        <!-- Preço -->
        <td>
          ${formatMoney(m.preco)}
        </td>

        <!-- Estoque -->
        <td>
          ${m.estoque}

          ${
            quantidadeSelecionada > 0
              ? `
                <small class="d-block fh-muted">
                  ${quantidadeSelecionada} no carrinho
                </small>
              `
              : ""
          }
        </td>

        <!-- Status -->
        <td>

          <span class="status status-${
            statusAtual.toLowerCase().replace(/_/g, "-")
          }">

            ${statusLabels[statusAtual]}

          </span>

        </td>

        <!-- Ação -->
        <td class="text-center">

          <div class="d-flex justify-content-center gap-2">
            <button
              type="button"
              class="btn-adicionar"
              data-id="${m.id}"
              title="${tituloBotao}"
              aria-label="${tituloBotao}"
              ${bloqueado ? "disabled" : ""}>

              <i class="bi bi-plus-lg"></i>

            </button>
            <button
              type="button"
              class="btn btn-outline-secondary btn-sm"
              data-edit="${m.id}"
              title="Editar medicamento"
              aria-label="Editar ${escapeHtml(m.nome)}">
              <i class="bi bi-pencil"></i>
            </button>
          </div>

        </td>

      </tr>
    `;

  }).join("");
}

/* ==================================================
   ESTRUTURA HTML DA PÁGINA
================================================== */

export function renderMedicamentos(): string {

  return `
    <main class="container-xl catalogo-page">

      <!-- ======================================
           CABEÇALHO
      ======================================= -->

      <header class="catalogo-header fh-section-header">

        <div>

          <span class="fh-eyebrow">Estoque e lotes</span>
          <h1>Medicamentos</h1>

          <p>Controle de estoque e lotes</p>

        </div>

        <div class="d-flex flex-wrap gap-2">

          <!-- Carrinho -->
          <a
            href="#/dispensacao"
            class="btn btn-outline-secondary">

            <i class="bi bi-cart3 me-2"></i>

            Carrinho

            <span
              id="catalogo-carrinho-contador"
              class="badge text-bg-secondary ms-1">

              ${carrinho.totalUnidades()}

            </span>

          </a>

          <!-- Cadastrar medicamento -->
          <button
            type="button"
            class="btn btn-fh btn-cadastrar"
            id="abrir-cadastro"
            data-bs-toggle="modal"
            data-bs-target="#cadastroModal">

            <i class="bi bi-plus-lg me-1"></i>

            Cadastrar

          </button>

        </div>

      </header>

      <!-- ======================================
           INDICADORES
      ======================================= -->

      <section
        class="row g-3 mb-4"
        aria-label="Indicadores de estoque">

        <!-- Disponíveis -->
        <div class="col-12 col-sm-4">

          <article class="indicador-card">

            <span>Disponíveis</span>

            <strong
              id="total-disponiveis"
              class="metric-success">

              00

            </strong>

          </article>

        </div>

        <!-- Estoque baixo -->
        <div class="col-12 col-sm-4">

          <article class="indicador-card">

            <span>Estoque baixo</span>

            <strong
              id="total-baixo"
              class="metric-warning">

              00

            </strong>

          </article>

        </div>

        <!-- Vencidos -->
        <div class="col-12 col-sm-4">

          <article class="indicador-card">

            <span>Vencidos</span>

            <strong
              id="total-vencidos"
              class="metric-danger">

              00

            </strong>

          </article>

        </div>

      </section>

      <!-- Feedback -->
      <div
        id="feedback"
        role="status"
        aria-live="polite">
      </div>

      <!-- ======================================
           CATÁLOGO
      ======================================= -->

      <section class="catalogo-card">

        <!-- Pesquisa e filtros -->
        <div class="catalogo-filtros">

          <!-- Pesquisa -->
          <div class="campo-pesquisa">

            <i class="bi bi-search"></i>

            <input
              id="search"
              type="search"
              placeholder="Buscar medicamento..."
              aria-label="Buscar medicamento ou lote"
              autocomplete="off">

          </div>

          <!-- Filtro por lote -->
          <select
            id="lote-filter"
            class="form-select filtro-lote"
            aria-label="Filtrar por lote">

            <option value="">
              Todos os lotes
            </option>

          </select>

          <!-- Filtro por status -->
          <select
            id="status-filter"
            class="form-select filtro-lote"
            aria-label="Status">

            <option value="">
              Todos
            </option>

            ${
              Object.entries(statusLabels)
                .map(([key, label]) => `
                  <option value="${key}">
                    ${label}
                  </option>
                `)
                .join("")
            }

          </select>

        </div>

        <!-- ======================================
             TABELA
        ======================================= -->

        <div class="table-responsive">

          <table class="table catalogo-table align-middle">

            <thead>

              <tr>

                <th scope="col">
                  Medicamento
                </th>

                <th scope="col">
                  Lote
                </th>

                <th scope="col">
                  Validade
                </th>

                <th scope="col">
                  Preço Unit.
                </th>

                <th scope="col">
                  Estoque
                </th>

                <th scope="col">
                  Status
                </th>

                <th scope="col" class="text-center">
                  Ação
                </th>

              </tr>

            </thead>

            <tbody id="medicamentos-body">

              <tr>

                <td colspan="7" class="text-center py-5">

                  <span
                    class="spinner-border spinner-border-sm me-2">
                  </span>

                  Carregando medicamentos...

                </td>

              </tr>

            </tbody>

          </table>

        </div>

        <!-- ======================================
             PAGINAÇÃO
        ======================================= -->

        <div class="catalogo-rodape">

          <small id="table-info"></small>

          <div class="d-flex gap-2">

            <button
              type="button"
              class="btn btn-outline-secondary"
              id="prev-page"
              disabled>

              <i class="bi bi-chevron-left me-1"></i>

              Anterior

            </button>

            <button
              type="button"
              class="btn btn-outline-secondary"
              id="next-page"
              disabled>

              Próxima

              <i class="bi bi-chevron-right ms-1"></i>

            </button>

          </div>

        </div>

      </section>

    </main>

    <!-- ======================================
         MODAL DE CADASTRO
    ======================================= -->

    <div
      class="modal fade"
      id="cadastroModal"
      tabindex="-1"
      aria-labelledby="tituloCadastro"
      aria-hidden="true">

      <div class="modal-dialog modal-dialog-centered">

        <form
          id="cadastro-form"
          class="modal-content">

          <!-- Cabeçalho do modal -->
          <div class="modal-header">

            <h2
              class="fs-5 mb-0"
              id="tituloCadastro">

              Cadastrar medicamento

            </h2>

            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Fechar">
            </button>

          </div>

          <!-- Campos -->
          <div class="modal-body d-grid gap-3">

            <div
              id="form-feedback"
              role="alert">
            </div>

            <!-- Nome -->
            <div>

              <label
                for="cadastro-nome"
                class="form-label">

                Medicamento *

              </label>

              <input
                id="cadastro-nome"
                class="form-control"
                name="nome"
                type="text"
                placeholder="Ex.: Paracetamol"
                maxlength="80"
                required>

            </div>

            <!-- Lote -->
            <div>

              <label
                for="cadastro-lote"
                class="form-label">

                Lote *

              </label>

              <input
                id="cadastro-lote"
                class="form-control"
                name="lote"
                type="text"
                placeholder="Ex.: LOT000"
                maxlength="20"
                pattern="^LOT\d{3}$"
                required>

            </div>

            <!-- Validade -->
            <div>

              <label
                for="cadastro-validade"
                class="form-label">

                Validade *

              </label>

              <input
                id="cadastro-validade"
                class="form-control"
                name="validade"
                type="date"
                max="2050-12-31"
                required>

            </div>

            <!-- Preço -->
            <div>

              <label
                for="cadastro-preco"
                class="form-label">

                Preço unitário (R$) *

              </label>

              <input
                id="cadastro-preco"
                class="form-control"
                name="preco"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0,00"
                required>

            </div>

            <!-- Estoque -->
            <div>

              <label
                for="cadastro-estoque"
                class="form-label">

                Estoque *

              </label>

              <input
                id="cadastro-estoque"
                class="form-control"
                name="estoque"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                required>

            </div>

          </div>

          <!-- Rodapé do modal -->
          <div class="modal-footer">

            <button
              type="button"
              class="btn btn-outline-secondary"
              data-bs-dismiss="modal">

              Cancelar

            </button>

            <button
              type="submit"
              id="cadastro-submit"
              class="btn btn-fh">

              <i class="bi bi-check-lg me-1"></i>

              Cadastrar medicamento

            </button>

          </div>

        </form>

      </div>

    </div>
  `;
}

/* ==================================================
   INICIALIZAÇÃO DA PÁGINA
================================================== */

export function initMedicamentos(): void {

  /* Estado da página */

  let medicamentosAtuais: Medicamento[] = [];

  let page = 1;

  let totalPages = 1;

  let requestId = 0;

  let timer: ReturnType<typeof setTimeout>;

  let cadastrando = false;

  let editandoId: number | null = null;

  /* Elementos do DOM */

  const search =
    document.querySelector<HTMLInputElement>(
      "#search"
    );

  const status =
    document.querySelector<HTMLSelectElement>(
      "#status-filter"
    );

  const lote =
    document.querySelector<HTMLSelectElement>(
      "#lote-filter"
    );

  const form =
    document.querySelector<HTMLFormElement>(
      "#cadastro-form"
    );

  const abrirCadastro =
    document.querySelector<HTMLButtonElement>(
      "#abrir-cadastro"
    );

  const modalTitle =
    document.querySelector<HTMLElement>(
      "#tituloCadastro"
    );

  const modalSubmit =
    form?.querySelector<HTMLButtonElement>(
      "#cadastro-submit"
    );

  const nomeInput =
    form?.querySelector<HTMLInputElement>(
      "#cadastro-nome"
    );

  const loteInput =
    form?.querySelector<HTMLInputElement>(
      "#cadastro-lote"
    );

  const validadeInput =
    form?.querySelector<HTMLInputElement>(
      "#cadastro-validade"
    );

  const precoInput =
    form?.querySelector<HTMLInputElement>(
      "#cadastro-preco"
    );

  const estoqueInput =
    form?.querySelector<HTMLInputElement>(
      "#cadastro-estoque"
    );

  const prev =
    document.querySelector<HTMLButtonElement>(
      "#prev-page"
    );

  const next =
    document.querySelector<HTMLButtonElement>(
      "#next-page"
    );

  const tbody =
    document.querySelector<HTMLTableSectionElement>(
      "#medicamentos-body"
    );

  const tableInfo =
    document.querySelector<HTMLElement>(
      "#table-info"
    );

  const modalElement =
    document.querySelector<HTMLElement>(
      "#cadastroModal"
    );

  const totalDisponiveis =
    document.querySelector<HTMLElement>(
      "#total-disponiveis"
    );

  const totalBaixo =
    document.querySelector<HTMLElement>(
      "#total-baixo"
    );

  const totalVencidos =
    document.querySelector<HTMLElement>(
      "#total-vencidos"
    );

  const contadorCarrinho =
    document.querySelector<HTMLElement>(
      "#catalogo-carrinho-contador"
    );

  /* Validar elementos obrigatórios */

  if (
    !search ||
    !status ||
    !lote ||
    !form ||
    !abrirCadastro ||
    !modalTitle ||
    !modalSubmit ||
    !nomeInput ||
    !loteInput ||
    !validadeInput ||
    !precoInput ||
    !estoqueInput ||
    !prev ||
    !next ||
    !tbody ||
    !tableInfo ||
    !modalElement ||
    !totalDisponiveis ||
    !totalBaixo ||
    !totalVencidos ||
    !contadorCarrinho
  ) {

    console.error(
      "Não foi possível inicializar o catálogo de medicamentos."
    );

    return;
  }

  /*
    Utilizamos constantes após a validação para
    preservar a tipagem dentro das funções internas.
  */

  const elementos = {
    search,
    status,
    lote,
    form,
    abrirCadastro,
    modalTitle,
    modalSubmit,
    nomeInput,
    loteInput,
    validadeInput,
    precoInput,
    estoqueInput,
    prev,
    next,
    tbody,
    tableInfo,
    modalElement,
    totalDisponiveis,
    totalBaixo,
    totalVencidos,
    contadorCarrinho
  };

  function limparFeedbackModal(): void {
    const feedbackModal =
      elementos.form.querySelector<HTMLElement>(
        "#form-feedback"
      );

    if (feedbackModal) {
      feedbackModal.innerHTML = "";
    }
  }

  function resetarModal(): void {
    editandoId = null;
    elementos.form.reset();
    elementos.modalTitle.textContent =
      "Cadastrar medicamento";
    elementos.modalSubmit.innerHTML = `
      <i class="bi bi-check-lg me-1"></i>
      Cadastrar medicamento
    `;
    elementos.loteInput.pattern = "^LOT\\d{3}$";
    elementos.loteInput.setCustomValidity("");
    delete elementos.loteInput.dataset.loteOriginal;
    limparFeedbackModal();
  }

  function validarLote(): void {
    if (editandoId === null) {
      elementos.loteInput.setCustomValidity("");
      return;
    }

    const original =
      elementos.loteInput.dataset.loteOriginal ?? "";

    if (
      elementos.loteInput.value === original ||
      /^LOT\d{3}$/.test(elementos.loteInput.value)
    ) {
      elementos.loteInput.setCustomValidity("");
    } else {
      elementos.loteInput.setCustomValidity(
        "Use o padrão LOT000 ao alterar o lote."
      );
    }
  }

  function abrirEdicao(medicamento: Medicamento): void {
    editandoId = medicamento.id;
    elementos.form.reset();
    elementos.nomeInput.value = medicamento.nome;
    elementos.loteInput.value = medicamento.lote;
    elementos.loteInput.dataset.loteOriginal = medicamento.lote;
    elementos.loteInput.pattern =
      /^LOT\d{3}$/.test(medicamento.lote)
        ? "^LOT\\d{3}$"
        : "";
    elementos.validadeInput.value =
      medicamento.validade.slice(0, 10);
    elementos.precoInput.value = String(medicamento.preco);
    elementos.estoqueInput.value = String(medicamento.estoque);
    elementos.loteInput.setCustomValidity("");
    elementos.modalTitle.textContent = "Editar medicamento";
    elementos.modalSubmit.innerHTML = `
      <i class="bi bi-check-lg me-1"></i>
      Salvar alterações
    `;
    limparFeedbackModal();
    Modal.getOrCreateInstance(elementos.modalElement).show();
  }

  /* ================================================
     VERIFICAR SE A PÁGINA ESTÁ ATIVA
  ================================================ */

  function paginaAtiva(): boolean {

    return elementos.tbody.isConnected;

  }

  /* ================================================
     ATUALIZAR CONTADOR DO CARRINHO
  ================================================ */

  function atualizarContadorCarrinho(): void {

    if (!paginaAtiva()) return;

    elementos.contadorCarrinho.textContent = String(
      carrinho.totalUnidades()
    );

  }

  /* ================================================
     CARREGAR LOTES
  ================================================ */

  async function carregarLotes(): Promise<void> {

    const lotes = new Set<string>();

    let paginaAtual = 1;

    let quantidadePaginas = 1;

    do {

      const resposta = await medicamentoService.listar({
        page: paginaAtual,
        limit: 10
      });

      if (!paginaAtiva()) return;

      resposta.data.forEach(item => {

        lotes.add(item.lote);

      });

      quantidadePaginas =
        resposta.pagination.totalPages;

      if (resposta.data.length === 0) break;

      paginaAtual++;

    } while (paginaAtual <= quantidadePaginas);

    const loteSelecionado = elementos.lote.value;

    elementos.lote.replaceChildren(
      new Option("Todos os lotes", "")
    );

    for (const valor of Array.from(lotes).sort()) {

      elementos.lote.add(
        new Option(valor, valor)
      );

    }

    if (lotes.has(loteSelecionado)) {

      elementos.lote.value = loteSelecionado;

    }

  }

  /* ================================================
     CARREGAR INDICADORES
  ================================================ */

  async function carregarIndicadores(): Promise<void> {

    const [disponiveis, baixo, vencidos] =
      await Promise.all([

        medicamentoService.listar({
          status: "DISPONIVEL",
          page: 1,
          limit: 1
        }),

        medicamentoService.listar({
          status: "ESTOQUE_BAIXO",
          page: 1,
          limit: 1
        }),

        medicamentoService.listar({
          status: "VENCIDO",
          page: 1,
          limit: 1
        })

      ]);

    if (!paginaAtiva()) return;

    elementos.totalDisponiveis.textContent = String(
      disponiveis.pagination.total
    ).padStart(2, "0");

    elementos.totalBaixo.textContent = String(
      baixo.pagination.total
    ).padStart(2, "0");

    elementos.totalVencidos.textContent = String(
      vencidos.pagination.total
    ).padStart(2, "0");

  }

  /* ================================================
     CARREGAR MEDICAMENTOS
  ================================================ */

  async function carregar(): Promise<void> {

    if (!paginaAtiva()) return;

    const currentRequest = ++requestId;

    medicamentosAtuais = [];

    elementos.tbody.innerHTML = `
      <tr>

        <td colspan="7" class="text-center py-4">

          <span
            class="spinner-border spinner-border-sm me-2">
          </span>

          Carregando medicamentos...

        </td>

      </tr>
    `;

    elementos.prev.disabled = true;

    elementos.next.disabled = true;

    try {

      const resultado = await medicamentoService.listar({

        page,

        limit: 10,

        search: elementos.search.value.trim(),

        ...(elementos.lote.value
          ? { lote: elementos.lote.value }
          : {}),

        ...(elementos.status.value
          ? {
              status:
                elementos.status.value as MedicamentoStatus
            }
          : {})

      });

      if (
        currentRequest !== requestId ||
        !paginaAtiva()
      ) {

        return;

      }

      medicamentosAtuais = resultado.data;

      totalPages = resultado.pagination.totalPages;

      renderRows(medicamentosAtuais);

      elementos.tableInfo.textContent =
        `${resultado.pagination.total} registro(s) — ` +
        `Página ${page} de ${Math.max(1, totalPages)}`;

      elementos.prev.disabled = page <= 1;

      elementos.next.disabled = page >= totalPages;

    } catch (error) {

      if (
        currentRequest !== requestId ||
        !paginaAtiva()
      ) {

        return;

      }

      medicamentosAtuais = [];

      renderRows([]);

      elementos.tableInfo.textContent =
        "Não foi possível carregar os registros.";

      feedback(
        "#feedback",

        error instanceof Error
          ? error.message
          : "Erro ao carregar medicamentos.",

        "danger"
      );

    }

  }

  /* ================================================
     EVENTO: ADICIONAR AO CARRINHO
  ================================================ */

  elementos.loteInput.addEventListener("input", validarLote);

  elementos.abrirCadastro.addEventListener(
    "click",
    resetarModal
  );

  elementos.modalElement.addEventListener(
    "hidden.bs.modal",
    resetarModal
  );

  elementos.tbody.addEventListener("click", event => {

    if (!(event.target instanceof Element)) return;

    const editar =
      event.target.closest<HTMLButtonElement>(
        "[data-edit]"
      );

    if (editar) {
      const id = Number(editar.dataset.edit);
      const medicamento = medicamentosAtuais.find(
        item => item.id === id
      );

      if (medicamento) {
        abrirEdicao(medicamento);
      }

      return;
    }

    const botao =
      event.target.closest<HTMLButtonElement>(
        ".btn-adicionar"
      );

    if (!botao || botao.disabled) return;

    const id = Number(botao.dataset.id);

    if (!Number.isInteger(id)) return;

    const medicamento = medicamentosAtuais.find(
      item => item.id === id
    );

    if (!medicamento) {

      feedback(
        "#feedback",
        "Medicamento não encontrado.",
        "danger"
      );

      return;

    }

    try {

      if (medicamentoVencido(medicamento)) {

        throw new Error(
          "Não é permitido adicionar medicamentos vencidos."
        );

      }

      if (medicamento.estoque <= 0) {

        throw new Error(
          "Medicamento sem estoque disponível."
        );

      }

      window.location.hash = "#/dispensacao";

      atualizarContadorCarrinho();

      renderRows(medicamentosAtuais);

      feedback(
        "#feedback",
        "Selecione a prescrição na aba Dispensação.",
        "success"
      );

    } catch (error) {

      feedback(
        "#feedback",

        error instanceof Error
          ? error.message
          : "Erro ao adicionar medicamento.",

        "danger"
      );

    }

  });

  /* ================================================
     EVENTO: PESQUISA
  ================================================ */

  elementos.search.addEventListener("input", () => {

    clearTimeout(timer);

    // Invalida imediatamente requisições anteriores.
    requestId++;

    timer = setTimeout(() => {

      if (!paginaAtiva()) return;

      page = 1;

      void carregar();

    }, 300);

  });

  /* ================================================
     EVENTO: FILTRO POR STATUS
  ================================================ */

  elementos.status.addEventListener("change", () => {

    clearTimeout(timer);

    page = 1;

    void carregar();

  });

  /* ================================================
     EVENTO: FILTRO POR LOTE
  ================================================ */

  elementos.lote.addEventListener("change", () => {

    clearTimeout(timer);

    page = 1;

    void carregar();

  });

  /* ================================================
     EVENTO: PÁGINA ANTERIOR
  ================================================ */

  elementos.prev.addEventListener("click", () => {

    clearTimeout(timer);

    if (page <= 1) return;

    page--;

    void carregar();

  });

  /* ================================================
     EVENTO: PRÓXIMA PÁGINA
  ================================================ */

  elementos.next.addEventListener("click", () => {

    clearTimeout(timer);

    if (page >= totalPages) return;

    page++;

    void carregar();

  });

  /* ================================================
     EVENTO: CADASTRAR MEDICAMENTO
  ================================================ */

  elementos.form.addEventListener(
    "submit",
    async event => {

      event.preventDefault();

      if (cadastrando) return;

      validarLote();

      if (!elementos.form.reportValidity()) return;

      const formFeedback =
        elementos.form.querySelector("#form-feedback");

      if (formFeedback) {

        formFeedback.innerHTML = "";

      }

      const data = new FormData(elementos.form);

      const dados = {

        nome: String(
          data.get("nome") ?? ""
        ).trim(),

        lote: String(
          data.get("lote") ?? ""
        ).trim(),

        validade: String(
          data.get("validade") ?? ""
        ),

        preco: Number(data.get("preco")),

        estoque: Number(data.get("estoque"))

      };

      /* Validar os campos */

      if (
        !dados.nome ||
        dados.nome.length > 80 ||
        !dados.lote ||
        dados.lote.length > 20 ||
        !dados.validade ||
        dados.validade > "2050-12-31" ||
        !Number.isFinite(dados.preco) ||
        dados.preco < 0.01 ||
        !Number.isInteger(dados.estoque) ||
        dados.estoque < 0
      ) {

        feedback(
          "#form-feedback",
          "Preencha todos os campos corretamente.",
          "danger"
        );

        return;

      }

      const submit = elementos.modalSubmit;
      const editando = editandoId;

      cadastrando = true;

      submit.disabled = true;

      submit.innerHTML = `
        <span
          class="spinner-border spinner-border-sm me-2">
        </span>

        ${editando === null ? "Cadastrando..." : "Atualizando..."}
      `;

      try {

        if (editando === null) {
          await medicamentoService.cadastrar(dados);
        } else {
          await medicamentoService.atualizar(editando, dados);
        }

        if (!paginaAtiva()) return;

        /* Fechar modal */

        Modal.getOrCreateInstance(
          elementos.modalElement
        ).hide();

        resetarModal();

        /* Feedback de sucesso */

        feedback(
          "#feedback",
          editando === null
            ? "Medicamento cadastrado com sucesso!"
            : "Medicamento atualizado com sucesso!",
          "success"
        );

        /* Resetar filtros */

        clearTimeout(timer);

        elementos.search.value = "";

        elementos.status.value = "";

        elementos.lote.value = "";

        page = 1;

        /* Atualizar catálogo */

        await carregar();

        /* Atualizar indicadores e lotes */

        try {

          await Promise.all([
            carregarIndicadores(),
            carregarLotes()
          ]);

        } catch {

          if (!paginaAtiva()) return;

          feedback(
            "#feedback",
            editando === null
              ? "Medicamento cadastrado, mas não foi possível atualizar todos os indicadores."
              : "Medicamento atualizado, mas não foi possível atualizar todos os indicadores.",
            "warning"
          );

        }

      } catch (error) {

        if (!paginaAtiva()) return;

        feedback(
          "#form-feedback",

          error instanceof Error
            ? error.message
            : editando === null
              ? "Erro ao cadastrar medicamento."
              : "Erro ao atualizar medicamento.",

          "danger"
        );

      } finally {

        cadastrando = false;

        submit.disabled = false;

        submit.innerHTML = editandoId === null
          ? `
            <i class="bi bi-check-lg me-1"></i>
            Cadastrar medicamento
          `
          : `
            <i class="bi bi-check-lg me-1"></i>
            Salvar alterações
          `;

      }

    }
  );

  /* ================================================
     LIMPAR FEEDBACK AO ABRIR O MODAL
  ================================================ */

  elementos.modalElement.addEventListener(
    "show.bs.modal",
    () => {

      const formFeedback =
        elementos.form.querySelector("#form-feedback");

      if (formFeedback) {

        formFeedback.innerHTML = "";

      }

    }
  );

  /* ================================================
     CARREGAMENTO INICIAL
  ================================================ */

  atualizarContadorCarrinho();

  void carregar();

  void carregarIndicadores().catch(() => {

    if (!paginaAtiva()) return;

    feedback(
      "#feedback",
      "Não foi possível carregar os indicadores.",
      "warning"
    );

  });

  void carregarLotes().catch(() => {

    if (!paginaAtiva()) return;

    feedback(
      "#feedback",
      "Não foi possível carregar os lotes.",
      "warning"
    );

  });

}
