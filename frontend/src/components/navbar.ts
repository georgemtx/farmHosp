import { renderAccessibilityButton } from "./accessibility";
import { renderBrand } from "./brand";
import { DEMO_AVAILABLE, MOCK } from "../services/api.config";

const modules = [
  ["dashboard", "grid-1x2", "Visão geral"],
  ["medicamentos", "capsule", "Medicamentos"],
  ["prescricoes", "clipboard2-pulse", "Prescrições"],
  ["dispensacao", "box-seam", "Dispensação"],
  ["historico", "clock-history", "Histórico"],
];

export function renderNavbar(): string {
  return `
    <header class="fh-navbar d-none">
      <div class="fh-utility">
        <div class="fh-wrap">
          <span><i class="bi bi-plus" aria-hidden="true"></i> Gestão farmacêutica hospitalar</span>
          ${MOCK && DEMO_AVAILABLE ? '<a href="./#/login">Sair da demonstração <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i></a>' : '<span>Portal do colaborador</span>'}
        </div>
      </div>
      <div class="fh-navbar-top fh-wrap">
        ${renderBrand("#/dashboard")}
        <div class="fh-navbar-actions">
          ${renderAccessibilityButton()}
          <button type="button" id="theme-toggle" class="fh-icon-button" aria-label="Alternar tema">
            <i class="bi bi-moon-stars" aria-hidden="true"></i>
          </button>
          <div id="user-menu-container"></div>
        </div>
      </div>
      <nav class="navbar navbar-expand-lg fh-navigation" aria-label="Navegação principal">
        <div class="fh-wrap">
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMenu"
            aria-controls="navbarMenu" aria-expanded="false">
            <i class="bi bi-list" aria-hidden="true"></i> <span>Menu de módulos</span>
          </button>
          <div class="collapse navbar-collapse" id="navbarMenu">
            <ul class="navbar-nav">
              ${modules
                .map(([route, icon, label]) => `
                  <li class="nav-item">
                    <a class="nav-link" href="#/${route}"><i class="bi bi-${icon}" aria-hidden="true"></i>${label}</a>
                  </li>`)
                .join("")}
              <li class="nav-item dropdown d-none" id="admin-menu">
                <button class="nav-link dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                  <i class="bi bi-shield-check" aria-hidden="true"></i> Administração
                </button>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" href="#/usuarios">Usuários</a></li>
                  <li><a class="dropdown-item" href="#/auditoria">Logs e auditoria</a></li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  `;
}
