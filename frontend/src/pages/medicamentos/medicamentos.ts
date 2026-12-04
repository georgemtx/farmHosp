import { Modal } from "bootstrap";

import { medicamentoService } from
  "../../services/medicamento.service";

import type {
  Medicamento,
  MedicamentoStatus
} from "../../types/medicamento.types";

const statusLabels: Record<MedicamentoStatus, string> = {
  DISPONIVEL: "Disponível",
  ESTOQUE_BAIXO: "Estoque baixo",
  SEM_ESTOQUE: "Sem estoque",
  VENCIDO: "Vencido"
};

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
  return value.split("-").reverse().join("/");
}

function renderRows(medicamentos: Medicamento[]): void {
  const tbody = document.querySelector(
    "#medicamentos-body"
  )!;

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

  tbody.innerHTML = medicamentos.map(m => `
    <tr>
      <td class="fw-medium">${escapeHtml(m.nome)}</td>
      <td>${escapeHtml(m.lote)}</td>
      <td>${escapeHtml(formatDate(m.validade))}</td>
      <td>${formatMoney(m.preco)}</td>
      <td>${m.estoque}</td>
      <td>
        <span class="status status-${
          m.status.toLowerCase().replaceAll("_", "-")
        }">
          ${statusLabels[m.status]}
        </span>
      </td>
      <td class="text-center"><button class="btn-adicionar" disabled title="Dispensação ainda indisponível" aria-label="Dispensação indisponível">+</button></td>
    </tr>
  `).join("");
}

function feedback(
  selector: string,
  mensagem: string,
  tipo: "success" | "danger"
): void {
  const container = document.querySelector(selector)!;

  container.innerHTML = `
    <div class="alert alert-${tipo}" role="alert">
      ${escapeHtml(mensagem)}
    </div>
  `;
}

export function initMedicamentos(): void {
  const search = document.querySelector<HTMLInputElement>(
    "#search"
  )!;

  const status = document.querySelector<HTMLSelectElement>(
    "#status-filter"
  )!;

  const form = document.querySelector<HTMLFormElement>(
    "#cadastro-form"
  )!;

  const prev = document.querySelector<HTMLButtonElement>(
    "#prev-page"
  )!;

  const next = document.querySelector<HTMLButtonElement>(
    "#next-page"
  )!;

  const lote = document.querySelector<HTMLSelectElement>("#lote-filter")!;
  lote.onchange = () => { page = 1; void carregar(); };

  async function carregarLotes() {
    const lotes = new Set<string>();
    for (let pagina = 1; ; pagina++) {
      const resposta = await medicamentoService.listar({page: pagina, limit: 100});
      resposta.data.forEach(item => lotes.add(item.lote));
      if (!resposta.data.length || pagina >= resposta.pagination.totalPages) break;
    }
    const atual = lote.value;
    lote.replaceChildren(new Option("Todos os lotes", ""));
    for (const valor of [...lotes].sort()) lote.add(new Option(valor, valor));
    if (lotes.has(atual)) lote.value = atual;
  }

  let page = 1;
  let totalPages = 1;
  let requestId = 0;
  let timer: ReturnType<typeof setTimeout>;

  async function carregarIndicadores(): Promise<void> {
    void carregarLotes().catch(() => feedback("#feedback", "Erro ao listar lotes.", "danger"));
    const [disponiveis, baixo, vencidos] =
      await Promise.all([
        medicamentoService.listar({
          status: "DISPONIVEL",
          limit: 1
        }),
        medicamentoService.listar({
          status: "ESTOQUE_BAIXO",
          limit: 1
        }),
        medicamentoService.listar({
          status: "VENCIDO",
          limit: 1
        })
      ]);

    document.querySelector("#total-disponiveis")!
      .textContent = String(disponiveis.pagination.total);

    document.querySelector("#total-baixo")!
      .textContent = String(baixo.pagination.total);

    document.querySelector("#total-vencidos")!
      .textContent = String(vencidos.pagination.total);
  }

  async function carregar(): Promise<void> {
    const currentRequest = ++requestId;

    document.querySelector("#medicamentos-body")!
      .innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-4">
            <span class="spinner-border spinner-border-sm"></span>
            Carregando medicamentos...
          </td>
        </tr>
      `;

    prev.disabled = true;
    next.disabled = true;

    try {
      const resultado = await medicamentoService.listar({
        lote: lote.value || undefined,
        search: search.value.trim(),
        status: status.value
          ? status.value as MedicamentoStatus
          : undefined,
        page,
        limit: 10
      });

      if (currentRequest !== requestId) return;

      renderRows(resultado.data);

      totalPages = resultado.pagination.totalPages;

      document.querySelector("#table-info")!
        .textContent =
          `${resultado.pagination.total} registro(s) — ` +
          `Página ${page} de ${Math.max(1, totalPages)}`;

      prev.disabled = page <= 1;
      next.disabled = page >= totalPages;

    } catch (error) {
      if (currentRequest !== requestId) return;

      renderRows([]);

      feedback(
        "#feedback",
        error instanceof Error
          ? error.message
          : "Erro ao carregar medicamentos.",
        "danger"
      );
    }
  }

  search.addEventListener("input", () => {
    clearTimeout(timer);

    timer = setTimeout(() => {
      page = 1;
      void carregar();
    }, 300);
  });

  status.addEventListener("change", () => {
    page = 1;
    void carregar();
  });

  prev.addEventListener("click", () => {
    if (page > 1) {
      page--;
      void carregar();
    }
  });

  next.addEventListener("click", () => {
    if (page < totalPages) {
      page++;
      void carregar();
    }
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const dados = {
      nome: String(data.get("nome")).trim(),
      lote: String(data.get("lote")).trim(),
      validade: String(data.get("validade")),
      preco: Number(data.get("preco")),
      estoque: Number(data.get("estoque"))
    };

    if (
      !dados.nome ||
      !dados.lote ||
      !dados.validade ||
      !Number.isFinite(dados.preco) ||
      dados.preco < 0 ||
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

    const submit = form.querySelector<HTMLButtonElement>(
      'button[type="submit"]'
    )!;

    submit.disabled = true;
    submit.textContent = "Cadastrando...";

    try {
      await medicamentoService.cadastrar(dados);

      Modal.getOrCreateInstance(
        document.querySelector("#cadastroModal")!
      ).hide();

      form.reset();

      document.querySelector("#form-feedback")!
        .innerHTML = "";

      feedback(
        "#feedback",
        "Medicamento cadastrado com sucesso!",
        "success"
      );

      search.value = "";
      status.value = "";
      lote.value = "";
      page = 1;

      await carregar();

      await carregarIndicadores().catch(() => {
        feedback(
          "#feedback",
          "Cadastro concluído, mas os indicadores não foram atualizados.",
          "danger"
        );
      });

    } catch (error) {
      feedback(
        "#form-feedback",
        error instanceof Error
          ? error.message
          : "Erro ao cadastrar medicamento.",
        "danger"
      );
    } finally {
      submit.disabled = false;
      submit.textContent = "Cadastrar medicamento";
    }
  });

  void carregar();

  void carregarIndicadores().catch(() => {
    feedback(
      "#feedback",
      "Não foi possível carregar os indicadores.",
      "danger"
    );
  });
}



export function renderMedicamentos(): string {
  return `
    <main class="container-xl catalogo-page">

      <!-- Cabeçalho -->
      <header class="catalogo-header">

        <div>
          <h1>Medicamentos</h1>
          <p>Controle de estoque e lotes</p>
        </div>

        <button
          class="btn btn-fh btn-cadastrar"
          data-bs-toggle="modal"
          data-bs-target="#cadastroModal">

          <i class="bi bi-plus-lg"></i>
          Cadastrar
        </button>

      </header>

      <!-- Indicadores -->
      <section class="row g-3 mb-4"
               aria-label="Indicadores de estoque">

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

      <div id="feedback" role="status"></div>

      <!-- Catálogo -->
      <section class="catalogo-card">

        <!-- Pesquisa e filtros -->
        <div class="catalogo-filtros">

          <div class="campo-pesquisa">
            <i class="bi bi-search"></i>

            <input
              id="search"
              type="search"
              placeholder="Buscar medicamento..."
              aria-label="Buscar medicamento ou lote"
              autocomplete="off">
          </div>

          <select
            id="lote-filter"
            class="form-select filtro-lote"
            aria-label="Filtrar por lote">

            <option value="">Todos os lotes</option>

          </select>
          <select id="status-filter" class="form-select filtro-lote" aria-label="Filtrar por status">
            <option value="">Todos os status</option>
            ${Object.entries(statusLabels).map(([key,label]) => `<option value="${key}">${label}</option>`).join("")}
          </select>

        </div>

        <!-- Tabela -->
        <div class="table-responsive">

          <table class="table catalogo-table align-middle">

            <thead>
              <tr>
                <th scope="col">Medicamento</th>
                <th scope="col">Lote</th>
                <th scope="col">Validade</th>
                <th scope="col">Preço Unit.</th>
                <th scope="col">Estoque</th>
                <th scope="col">Status</th>
                <th scope="col" class="text-center">Ação</th>
              </tr>
            </thead>

            <tbody id="medicamentos-body">
              <tr>
                <td colspan="7" class="text-center py-5">
                  Carregando medicamentos...
                </td>
              </tr>
            </tbody>

          </table>

        </div>

        <div class="catalogo-rodape">
          <small id="table-info"></small>
          <div><button class="btn btn-outline-secondary" id="prev-page">Anterior</button>
          <button class="btn btn-outline-secondary" id="next-page">Próxima</button></div>
        </div>

      </section>

    </main>
    <div class="modal fade" id="cadastroModal" tabindex="-1" aria-labelledby="tituloCadastro">
      <div class="modal-dialog modal-dialog-centered">
        <form id="cadastro-form" class="modal-content">
          <div class="modal-header"><h2 class="fs-5 mb-0" id="tituloCadastro">Cadastrar medicamento</h2>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button></div>
          <div class="modal-body d-grid gap-3">
            <div id="form-feedback" role="alert"></div>
            <label>Medicamento<input class="form-control" name="nome" required></label>
            <label>Lote<input class="form-control" name="lote" required></label>
            <label>Validade<input class="form-control" name="validade" type="date" required></label>
            <label>Preço unitário (R$)<input class="form-control" name="preco" type="number" min="0" step="0.01" required></label>
            <label>Estoque<input class="form-control" name="estoque" type="number" min="0" required></label>
          </div>
          <div class="modal-footer"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Cadastrar medicamento</button></div>
        </form>
      </div>
    </div>
  `;
}

