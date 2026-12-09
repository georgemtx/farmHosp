import Chart from "chart.js/auto";
import { MOCK } from "../../services/api.config";

import {
  dashboardService,
} from "../../services/dashboard.service";

import {
  authStore,
} from "../../store/auth.store";

import type {
  DashboardResponse,
  AlertaEstoque,
  DispensacaoRecente,
} from "../../types/dashboard.types";

let grafico: Chart<"bar"> | null = null;

let controller: AbortController | null = null;

let observer: MutationObserver | null = null;

// ==============================
// FUNÇÕES AUXILIARES
// ==============================

function escapeHtml(valor: string): string {
  const elemento = document.createElement("span");

  elemento.textContent = valor;

  return elemento.innerHTML;
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarNumero(valor: number): string {
  return valor.toLocaleString("pt-BR");
}

function formatarData(valor: string): string {
  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return "--";
  }

  return data.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function formatarDia(valor: string): string {
  const data = new Date(`${valor}T12:00:00`);

  if (Number.isNaN(data.getTime())) {
    return valor;
  }

  return data.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
  });
}

// ==============================
// COMPONENTES
// ==============================

function renderIndicador(
  id: string,
  titulo: string,
  icone: string,
  cor: string,
  rota: string
): string {
  return `
    <div class="col-12 col-sm-6 col-xl-3">

      <a
        href="${rota}"
        class="dashboard-stat-card"
      >

        <div class="dashboard-stat-content">

          <span class="dashboard-stat-label">
            ${titulo}
          </span>

          <strong
            id="${id}"
            class="dashboard-stat-value"
          >
            --
          </strong>

        </div>

        <div class="dashboard-stat-icon ${cor}">
          <i
            class="bi ${icone}"
            aria-hidden="true"
          ></i>
        </div>

      </a>

    </div>
  `;
}

function renderAtalho(
  titulo: string,
  descricao: string,
  icone: string,
  rota: string
): string {
  return `
    <div class="col-12 col-sm-6 col-xl-3">

      <a
        href="${rota}"
        class="dashboard-shortcut"
      >

        <div class="dashboard-shortcut-icon">
          <i
            class="bi ${icone}"
            aria-hidden="true"
          ></i>
        </div>

        <div class="dashboard-shortcut-text">

          <strong>${titulo}</strong>

          <small>${descricao}</small>

        </div>

        <i
          class="bi bi-chevron-right dashboard-arrow"
          aria-hidden="true"
        ></i>

      </a>

    </div>
  `;
}

// ==============================
// RENDERIZAÇÃO PRINCIPAL
// ==============================

export function renderDashboard(): string {
  const usuario = authStore.obterUsuario();

  const nome = usuario
    ? escapeHtml(
        usuario.nome.trim().split(/\s+/)[0] || ""
      )
    : "";

  return `
    <main class="container-xl dashboard-page">

      <header class="dashboard-header dashboard-hero">
        <div class="dashboard-hero-copy">
          <span class="fh-eyebrow">Operação farmacêutica</span>
          <h1>Visão Geral</h1>
          <p>
            ${
              nome
                ? `Olá, ${nome}! `
                : ""
            }
            Acompanhe a operação farmacêutica hospitalar.
          </p>
          ${MOCK ? '<span class="dashboard-demo"><i class="bi bi-info-circle" aria-hidden="true"></i> Demonstração · dados fictícios</span>' : ""}
        </div>
        <div class="dashboard-hero-actions">
          <a href="#/dispensacao" class="btn dashboard-start">
            <i class="bi bi-plus-lg" aria-hidden="true"></i> Nova dispensação
          </a>
          <button type="button" class="btn dashboard-refresh" id="dashboard-refresh">
            <i class="bi bi-arrow-clockwise" aria-hidden="true"></i> Atualizar
          </button>
        </div>
      </header>

      <div
        id="dashboard-feedback"
        role="status"
        aria-live="polite"
      ></div>

      <!-- INDICADORES -->

      <section class="mb-4" aria-labelledby="dashboard-indicators">
        <h2 class="dashboard-section-title" id="dashboard-indicators">Indicadores operacionais</h2>
        <div class="row g-3">

        ${renderIndicador(
          "dashboard-medicamentos",
          "Medicamentos cadastrados",
          "bi-capsule",
          "dashboard-icon-blue",
          "#/medicamentos"
        )}

        ${renderIndicador(
          "dashboard-prescricoes",
          "Prescrições pendentes",
          "bi-clipboard2-pulse",
          "dashboard-icon-blue",
          "#/prescricoes"
        )}

        ${renderIndicador(
          "dashboard-dispensacoes",
          "Dispensações hoje",
          "bi-box-seam",
          "dashboard-icon-green",
          "#/historico"
        )}

        ${renderIndicador(
          "dashboard-alertas",
          "Alertas de estoque",
          "bi-exclamation-triangle",
          "dashboard-icon-red",
          "#/medicamentos"
        )}

        </div>
      </section>

      <!-- GRÁFICO E ALERTAS -->

      <section class="row g-3 mb-4">

        <div class="col-12 col-xl-8">

          <article class="dashboard-card">

            <div class="dashboard-card-header">

              <div>

                <h2>Dispensações realizadas</h2>

                <p>Movimentações dos últimos 7 dias</p>

              </div>

              <i
                class="bi bi-bar-chart-line dashboard-header-icon"
                aria-hidden="true"
              ></i>

            </div>

            <div class="dashboard-chart">

              <canvas
                id="dashboard-chart"
                role="img"
                aria-label="Gráfico semanal de dispensações"
                aria-describedby="dashboard-chart-summary"
              ></canvas>

            </div>

            <p
              id="dashboard-chart-summary"
              class="visually-hidden"
            ></p>

          </article>

        </div>

        <div class="col-12 col-xl-4">

          <article class="dashboard-card">

            <div class="dashboard-card-header">

              <div>

                <h2>Alertas de estoque</h2>

                <p>Medicamentos que exigem atenção</p>

              </div>

              <a
                href="#/medicamentos"
                class="dashboard-link"
              >
                Ver estoque
              </a>

            </div>

            <div id="dashboard-alertas-lista">

              <div class="dashboard-empty">
                Carregando alertas...
              </div>

            </div>

          </article>

        </div>

      </section>

      <!-- ÚLTIMAS DISPENSAÇÕES -->

      <section class="dashboard-card mb-4">

        <div class="dashboard-card-header">

          <div>

            <h2>Últimas dispensações</h2>

            <p>Movimentações recentes do sistema</p>

          </div>

          <a
            href="#/historico"
            class="dashboard-link"
          >
            Ver histórico
            <i class="bi bi-arrow-right"></i>
          </a>

        </div>

        <div class="table-responsive">

          <table class="table dashboard-table align-middle">

            <thead>

              <tr>
                <th scope="col">Registro</th>
                <th scope="col">Paciente</th>
                <th scope="col">Leito</th>
                <th scope="col">Data e hora</th>
                <th scope="col">Valor total</th>
                <th scope="col">Status</th>
              </tr>

            </thead>

            <tbody id="dashboard-historico-body">

              <tr>
                <td colspan="6" class="dashboard-empty">
                  Carregando movimentações...
                </td>
              </tr>

            </tbody>

          </table>

        </div>

      </section>

      <!-- ACESSO RÁPIDO -->

      <section class="mb-4">

        <h2 class="dashboard-section-title">
          Acesso rápido
        </h2>

        <div class="row g-3">

          ${renderAtalho(
            "Medicamentos",
            "Gerenciar estoque",
            "bi-capsule",
            "#/medicamentos"
          )}

          ${renderAtalho(
            "Prescrições",
            "Consultar solicitações",
            "bi-clipboard2-pulse",
            "#/prescricoes"
          )}

          ${renderAtalho(
            "Nova dispensação",
            "Separar medicamentos",
            "bi-cart-plus",
            "#/dispensacao"
          )}

          ${renderAtalho(
            "Histórico",
            "Consultar movimentações",
            "bi-clock-history",
            "#/historico"
          )}

        </div>

      </section>

      <footer class="dashboard-update">

        <i class="bi bi-clock"></i>

        <span id="dashboard-atualizado">
          Aguardando atualização
        </span>

      </footer>

    </main>
  `;
}

// ==============================
// ATUALIZAR INDICADORES
// ==============================

function atualizarIndicadores(
  dados: DashboardResponse
): void {

  const indicadores = [
    {
      id: "dashboard-medicamentos",
      valor: dados.indicadores.totalMedicamentos,
    },
    {
      id: "dashboard-prescricoes",
      valor: dados.indicadores.prescricoesPendentes,
    },
    {
      id: "dashboard-dispensacoes",
      valor: dados.indicadores.dispensacoesHoje,
    },
    {
      id: "dashboard-alertas",
      valor: dados.indicadores.alertasEstoque,
    },
  ];

  indicadores.forEach(({ id, valor }) => {
    const elemento = document.getElementById(id);

    if (elemento) {
      elemento.textContent = formatarNumero(valor);
    }
  });
}

// ==============================
// GRÁFICO
// ==============================

function renderizarGrafico(
  dados: DashboardResponse
): void {

  const canvas =
    document.querySelector<HTMLCanvasElement>(
      "#dashboard-chart"
    );

  if (!canvas) return;

  grafico?.destroy();

  const tema = getComputedStyle(document.documentElement);
  const corTexto = tema.getPropertyValue("--fh-muted").trim();
  const corGrid = tema.getPropertyValue("--fh-border").trim();

  const resumo = document.getElementById(
    "dashboard-chart-summary"
  );

  if (resumo) {
    resumo.textContent =
      dados.dispensacoesSemanais
        .map(
          (item) =>
            `${formatarDia(item.data)}: ${item.quantidade}`
        )
        .join("; ");
  }

  grafico = new Chart(canvas, {
    type: "bar",

    data: {
      labels: dados.dispensacoesSemanais.map(
        (item) => formatarDia(item.data)
      ),

      datasets: [
        {
          label: "Dispensações",

          data: dados.dispensacoesSemanais.map(
            (item) => item.quantidade
          ),

          backgroundColor: tema.getPropertyValue("--fh-link").trim(),

          borderRadius: 6,
          maxBarThickness: 38,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      animation: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? false
        : { duration: 600 },

      plugins: {
        legend: {
          display: false,
        },
      },

      scales: {
        x: {
          grid: {
            display: false,
          },

          ticks: {
            color: corTexto,
          },
        },

        y: {
          beginAtZero: true,

          ticks: {
            color: corTexto,
            precision: 0,
          },

          grid: {
            color: corGrid,
          },
        },
      },
    },
  });
}

// ==============================
// ALERTAS
// ==============================

function renderizarAlertas(
  alertas: AlertaEstoque[]
): void {

  const container = document.getElementById(
    "dashboard-alertas-lista"
  );

  if (!container) return;

  if (!alertas.length) {
    container.innerHTML = `
      <div class="dashboard-empty">

        <i class="bi bi-check-circle"></i>

        Nenhum alerta de estoque.

      </div>
    `;

    return;
  }

  const status = {
    ESTOQUE_BAIXO: {
      texto: "Estoque baixo",
      classe: "dashboard-warning",
    },

    SEM_ESTOQUE: {
      texto: "Sem estoque",
      classe: "dashboard-danger",
    },

    VENCIDO: {
      texto: "Vencido",
      classe: "dashboard-danger",
    },
  };

  container.innerHTML = alertas.map((item) => {
    const configuracao = status[item.status];

    const classe =
      configuracao?.classe ?? "dashboard-warning";

    const texto =
      configuracao?.texto ?? "Verificar estoque";

    return `
      <div class="dashboard-alert-item">

        <div class="dashboard-alert-icon ${classe}">

          <i
            class="bi bi-capsule"
            aria-hidden="true"
          ></i>

        </div>

        <div class="dashboard-alert-info">

          <strong>
            ${escapeHtml(item.nome)}
          </strong>

          <small>
            ${escapeHtml(item.lote)}
            · ${formatarNumero(item.estoque)} un.
          </small>

        </div>

        <span class="dashboard-alert-status ${classe}">
          ${texto}
        </span>

      </div>
    `;
  }).join("");
}

// ==============================
// HISTÓRICO RECENTE
// ==============================

function renderizarHistorico(
  registros: DispensacaoRecente[]
): void {

  const tbody = document.getElementById(
    "dashboard-historico-body"
  );

  if (!tbody) return;

  if (!registros.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="dashboard-empty">
          Nenhuma dispensação registrada.
        </td>
      </tr>
    `;

    return;
  }

  tbody.innerHTML = registros.map((item) => `
    <tr>

      <td>
        <strong>
          #${escapeHtml(String(item.id).padStart(4, "0"))}
        </strong>
      </td>

      <td>${escapeHtml(item.paciente)}</td>

      <td>
        <span class="dashboard-bed">
          ${escapeHtml(item.leito)}
        </span>
      </td>

      <td>${formatarData(item.criadoEm)}</td>

      <td class="dashboard-money">
        ${formatarMoeda(item.valorTotal)}
      </td>

      <td>
        <span class="dashboard-success-status">
          <i class="bi bi-check-circle"></i>
          Concluída
        </span>
      </td>

    </tr>
  `).join("");
}

// ==============================
// CICLO DE VIDA
// ==============================

export function destroyDashboard(): void {
  controller?.abort();
  controller = null;

  grafico?.destroy();
  grafico = null;

  observer?.disconnect();
  observer = null;
}

// ==============================
// INICIALIZAÇÃO
// ==============================

export function initDashboard(): void {

  destroyDashboard();

  const pagina = document.querySelector<HTMLElement>(
    ".dashboard-page"
  );

  const botao =
    document.querySelector<HTMLButtonElement>(
      "#dashboard-refresh"
    );

  const feedback = document.getElementById(
    "dashboard-feedback"
  );

  const atualizado = document.getElementById(
    "dashboard-atualizado"
  );

  if (!pagina || !botao || !feedback || !atualizado) {
    return;
  }

  let dadosAtuais: DashboardResponse | null = null;

  async function carregar(): Promise<void> {

    if (!pagina?.isConnected || !botao || !feedback) {
      return;
    }

    controller?.abort();

    const requisicao = new AbortController();

    controller = requisicao;

    botao.disabled = true;

    botao.innerHTML = `
      <span
        class="spinner-border spinner-border-sm"
        aria-hidden="true"
      ></span>

      Atualizando...
    `;

    feedback.replaceChildren();

    pagina.setAttribute("aria-busy", "true");

    try {
      const dados =
        await dashboardService.obterResumo(
          requisicao.signal
        );

      if (
        !pagina.isConnected ||
        requisicao.signal.aborted
      ) {
        return;
      }

      dadosAtuais = dados;

      atualizarIndicadores(dados);

      renderizarGrafico(dados);

      renderizarAlertas(dados.alertas);

      renderizarHistorico(
        dados.ultimasDispensacoes
      );

      if (atualizado) {
        atualizado.textContent =
          `Atualizado em ${formatarData(
            dados.atualizadoEm
          )}`;
      }

    } catch (error) {

      if (
        requisicao.signal.aborted ||
        !pagina.isConnected
      ) {
        return;
      }

      const alerta = document.createElement("div");

      alerta.className = "alert alert-danger";

      alerta.textContent =
        error instanceof Error
          ? error.message
          : "Erro ao carregar o dashboard.";

      feedback.replaceChildren(alerta);

      if (!dadosAtuais) {
        const lista = pagina.querySelector(
          "#dashboard-alertas-lista"
        );

        const tabela = pagina.querySelector(
          "#dashboard-historico-body"
        );

        if (lista) {
          lista.textContent =
            "Alertas indisponíveis.";
        }

        if (tabela) {
          tabela.innerHTML = `
            <tr>
              <td colspan="6" class="dashboard-empty">
                Movimentações indisponíveis.
              </td>
            </tr>
          `;
        }
      }

    } finally {

      if (
        pagina.isConnected &&
        controller === requisicao
      ) {

        pagina.setAttribute("aria-busy", "false");

        botao.disabled = false;

        botao.innerHTML = `
          <i class="bi bi-arrow-clockwise"></i>
          Atualizar
        `;
      }
    }
  }

  botao.addEventListener("click", () => {
    void carregar();
  });

  // Atualiza as cores do gráfico ao trocar o tema.

  observer = new MutationObserver(() => {
    if (pagina.isConnected && dadosAtuais) {
      renderizarGrafico(dadosAtuais);
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-bs-theme", "data-a11y-contrast", "data-a11y-size", "data-a11y-font", "data-a11y-spacing"],
  });

  void carregar();
}
