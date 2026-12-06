import { renderPrescricoes, initPrescricoes } from "./pages/prescricoes/prescricoes";
import "./pages/prescricoes/prescricoes.css";
import { renderHistorico, initHistorico } from "./pages/historico/historico";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap";

import "./styles/global.css";
import "./pages/medicamentos/medicamentos.css";
import "./pages/dispensacao/dispensacao.css";

import { renderNavbar } from "./components/navbar";
import { renderFooter } from "./components/footer";

import {
  renderMedicamentos,
  initMedicamentos
} from "./pages/medicamentos/medicamentos";

import {
  renderDispensacao,
  initDispensacao
} from "./pages/dispensacao/dispensacao";

import {
  initTheme,
  toggleTheme
} from "./utils/theme";

/* ==========================================
   INICIALIZAÇÃO DA APLICAÇÃO
========================================== */

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Elemento #app não encontrado.");
}

/* ==========================================
   ESTRUTURA PRINCIPAL
========================================== */

app.innerHTML = `
  ${renderNavbar()}

  <div id="page-content" class="flex-grow-1"></div>

  ${renderFooter()}
`;

const pageContent = document.querySelector<HTMLDivElement>(
  "#page-content"
);

if (!pageContent) {
  throw new Error("Elemento #page-content não encontrado.");
}

/* ==========================================
   ATUALIZAR MENU ATIVO
========================================== */

function atualizarMenuAtivo(rota: string): void {

  document
    .querySelectorAll<HTMLAnchorElement>(".navbar .nav-link")
    .forEach(link => {

      const ativo = link.getAttribute("href") === rota;

      link.classList.toggle("active", ativo);

      if (ativo) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }

    });
}

/* ==========================================
   ROTEAMENTO DA APLICAÇÃO
========================================== */

function renderPage(): void {

  const rota = window.location.hash.split("?")[0] || "#/medicamentos";

  if (!pageContent) return;

  switch (rota) {

    case "#/prescricoes":
      pageContent.innerHTML = renderPrescricoes();
      void initPrescricoes();
      atualizarMenuAtivo(rota);
      break;
    case "#/historico":
      pageContent.innerHTML = renderHistorico();
      void initHistorico();
      atualizarMenuAtivo(rota);
      break;
    case "#/dispensacao":

      pageContent.innerHTML = renderDispensacao();

      void initDispensacao();

      atualizarMenuAtivo("#/dispensacao");

      break;

    case "#/medicamentos":
    default:

      pageContent.innerHTML = renderMedicamentos();

      initMedicamentos();

      atualizarMenuAtivo("#/medicamentos");

      break;

  }

  window.scrollTo(0, 0);
}

/* ==========================================
   CONFIGURAÇÃO DO TEMA
========================================== */

initTheme();

document
  .getElementById("theme-toggle")
  ?.addEventListener("click", toggleTheme);

/* ==========================================
   EVENTOS DE NAVEGAÇÃO
========================================== */

window.addEventListener("hashchange", renderPage);

/* ==========================================
   RENDERIZAÇÃO INICIAL
========================================== */

renderPage();
