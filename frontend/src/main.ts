
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap";

import "./styles/global.css";
import "./pages/medicamentos/medicamentos.css";

import { renderNavbar } from "./components/navbar";
import { renderFooter } from "./components/footer";

import {
  renderMedicamentos,
  initMedicamentos
} from "./pages/medicamentos/medicamentos";

import {
  initTheme,
  toggleTheme
} from "./utils/theme";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Elemento app não encontrado.");
}

app.innerHTML = `
  ${renderNavbar()}
  ${renderMedicamentos()}
  ${renderFooter()}
`;

initTheme();

initMedicamentos();

document.querySelector("#theme-toggle")
  ?.addEventListener("click", toggleTheme);
