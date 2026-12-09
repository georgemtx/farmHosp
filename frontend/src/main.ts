import { initAccessibility } from "./components/accessibility";
import { adminAutorizado, initAdmin, renderAdmin } from "./pages/admin/admin";
import { MOCK } from "./services/api.config";
import { initUserMenu } from "./components/user-menu";
import { authStore } from "./store/auth.store";
import { authService } from "./services/auth.service";
import {
  renderPrescricoes,
  initPrescricoes,
} from "./pages/prescricoes/prescricoes";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import { Collapse } from "bootstrap";

import "./styles/global.css";
import "./components/user-menu.css";
import "./pages/prescricoes/prescricoes.css";
import "./pages/dashboard/dashboard.css";
import "./pages/medicamentos/medicamentos.css";
import "./pages/dispensacao/dispensacao.css";
import "./pages/historico/historico.css";

import { renderNavbar } from "./components/navbar";
import { renderFooter } from "./components/footer";

import {
  renderDashboard,
  initDashboard,
  destroyDashboard,
} from "./pages/dashboard/dashboard";

import { renderHistorico, initHistorico } from "./pages/historico/historico";

import {
  renderMedicamentos,
  initMedicamentos,
} from "./pages/medicamentos/medicamentos";

import {
  renderDispensacao,
  initDispensacao,
} from "./pages/dispensacao/dispensacao";

import { initTheme, syncThemeControls, toggleTheme } from "./utils/theme";

import "./pages/auth/auth.css";
import "./components/accessibility.css";

import { renderLogin, initLogin } from "./pages/auth/login";

import { renderCadastro, initCadastro } from "./pages/auth/cadastro";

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

const pageContent = document.querySelector<HTMLDivElement>("#page-content");

if (!pageContent) {
  throw new Error("Elemento #page-content não encontrado.");
}

function atualizarMenuAtivo(rota: string): void {
  document
    .querySelectorAll<HTMLAnchorElement>(".navbar .nav-link")
    .forEach((link) => {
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
  // Garante que o elemento existe antes de renderizar
  if (!pageContent) return;

  destroyDashboard();

  const rota = (window.location.hash.split("?")[0] || (MOCK ? "#/dashboard" : "#/login"));
  if (!MOCK && !authStore.obterUsuario() && rota !== "#/login" && rota !== "#/cadastro") {
    window.location.hash = "#/login";
    return;
  }

  if (!MOCK && authStore.obterUsuario() && rota === "#/login") { window.location.hash = "#/dashboard"; return; }
  if ((rota === "#/usuarios" || rota === "#/auditoria") && !adminAutorizado()) { window.location.hash = "#/dashboard"; return; }
  const navbar = document.querySelector<HTMLElement>(".fh-navbar");

  const footer = document.querySelector<HTMLElement>("#app > footer");

  const rotaAuth = rota === "#/login" || rota === "#/cadastro";

  navbar?.classList.toggle("d-none", rotaAuth);
  footer?.classList.toggle("d-none", rotaAuth);
  const menu = document.getElementById("navbarMenu");
  if (menu) Collapse.getInstance(menu)?.hide();

  switch (rota) {
    case "#/dashboard":
      pageContent.innerHTML = renderDashboard();

      initDashboard();

      atualizarMenuAtivo(rota);

      break;

    case "#/usuarios":
    case "#/auditoria":
      pageContent.innerHTML = renderAdmin(rota === "#/auditoria");
      initAdmin(rota === "#/auditoria");
      atualizarMenuAtivo(rota);
      break;
    case "#/login":
      pageContent.innerHTML = renderLogin();
      initLogin();
      break;

    case "#/cadastro":
      pageContent.innerHTML = renderCadastro();
      initCadastro();
      break;

    case "#/medicamentos":
      pageContent.innerHTML = renderMedicamentos();
      void initMedicamentos();
      atualizarMenuAtivo(rota);
      break;

    case "#/prescricoes":
      pageContent.innerHTML = renderPrescricoes();
      void initPrescricoes();
      atualizarMenuAtivo(rota);
      break;

    case "#/dispensacao":
      pageContent.innerHTML = renderDispensacao();
      void initDispensacao();
      atualizarMenuAtivo(rota);
      break;

    case "#/historico":
      pageContent.innerHTML = renderHistorico();
      void initHistorico();
      atualizarMenuAtivo(rota);
      break;

    default:
      window.location.hash = "#/login";
      return;
  }

  document
    .getElementById("auth-theme-toggle")
    ?.addEventListener("click", toggleTheme);
  syncThemeControls();
  window.scrollTo(0, 0);
}

/* ==========================================
   CONFIGURAÇÃO DO TEMA
========================================== */

initTheme();
initAccessibility();

document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);

/* ==========================================
   EVENTOS DE NAVEGAÇÃO
========================================== */

window.addEventListener("hashchange", () => { if (sessaoPronta) renderPage(); });

/* ==========================================
   RENDERIZAÇÃO INICIAL
========================================== */

initUserMenu();
window.addEventListener("auth:changed", initUserMenu);
window.addEventListener("auth:changed", () => { document.getElementById("admin-menu")?.classList.toggle("d-none", !adminAutorizado()); });
let sessaoPronta = false;
let sessaoAlterada = false;
window.addEventListener("auth:changed", () => {
  sessaoAlterada = true;
});
void authService
  .obterSessao()
  .then((usuario) => {
    if (!sessaoAlterada && usuario) authStore.definirUsuario(usuario);
  })
  .catch((error) => console.warn("Sessão indisponível:", error))
  .finally(() => { sessaoPronta = true; renderPage(); });
