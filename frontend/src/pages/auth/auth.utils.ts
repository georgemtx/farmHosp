import { renderAccessibilityButton } from "../../components/accessibility";
import { renderBrand } from "../../components/brand";
import { renderFooter } from "../../components/footer";
import { MOCK } from "../../services/api.config";

export function renderAuthLayout(content: string, cadastro = false): string {
  return `
    <header class="auth-topbar">
      <div class="fh-wrap auth-topbar-inner">
        ${renderBrand(MOCK ? "#/dashboard" : "#/login")}
        <div class="auth-topbar-actions">
          <span class="auth-portal-label"><i class="bi bi-buildings" aria-hidden="true"></i> Portal do colaborador</span>
          ${renderAccessibilityButton()}
          <button type="button" id="auth-theme-toggle" class="fh-icon-button" aria-label="Alternar tema">
            <i class="bi bi-moon-stars" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </header>
    <main class="auth-page${cadastro ? " auth-page-registration" : ""}">
      <div class="fh-wrap auth-layout">
        <section class="auth-visual" aria-label="Sobre o VidaMed">
          <div class="auth-visual-content">
            <span class="auth-visual-tag"><i class="bi bi-hospital" aria-hidden="true"></i> Farmácia hospitalar</span>
            <div class="auth-visual-text">
              <span class="auth-visual-accent" aria-hidden="true"></span>
              <h2>Excelência e Segurança<br class="d-none d-xl-block"> na saúde.</h2>
              <p>Estoque, prescrições e dispensações em um só lugar, para quem cuida todos os dias.</p>
            </div>
          </div>
        </section>
        <section class="auth-form-side" aria-labelledby="auth-title">
          <div class="auth-form-container">${content}</div>
        </section>
      </div>
    </main>
    ${renderFooter(true)}
  `;
}

export function renderUnidades(): string {
  return `
    <option value="">Selecione</option>
    <option value="CENTRAL">Farmácia Central</option>
    <option value="UTI">UTI Adulto</option>
    <option value="CENTRO_CIRURGICO">
      Centro Cirúrgico
    </option>
    <option value="ONCOLOGIA">Oncologia</option>
  `;
}

export function renderPassword(
  id: string,
  name: string,
  placeholder: string,
  autocomplete = "new-password"
): string {
  return `
    <div class="auth-input-wrapper">
      <i class="bi bi-lock auth-field-icon" aria-hidden="true"></i>
      <input
        type="password"
        id="${id}"
        name="${name}"
        placeholder="${placeholder}"
        autocomplete="${autocomplete}"
        maxlength="128"
        required
      />

      <button
        type="button"
        class="auth-toggle-password"
        data-password-target="${id}"
        aria-label="Mostrar senha"
        aria-pressed="false"
      >
        <i class="bi bi-eye" aria-hidden="true"></i>
      </button>

    </div>
  `;
}

export function initPasswordToggle(
  container: HTMLElement
): void {
  container
    .querySelectorAll<HTMLButtonElement>(
      "[data-password-target]"
    )
    .forEach((button) => {

      button.addEventListener("click", () => {

        const id = button.dataset.passwordTarget;

        if (!id) return;

        const input = document.getElementById(id);

        if (!(input instanceof HTMLInputElement)) {
          return;
        }

        const mostrar = input.type === "password";

        input.type = mostrar ? "text" : "password";

        button.innerHTML = mostrar
          ? '<i class="bi bi-eye-slash" aria-hidden="true"></i>'
          : '<i class="bi bi-eye" aria-hidden="true"></i>';

        button.setAttribute(
          "aria-label",
          mostrar ? "Ocultar senha" : "Mostrar senha"
        );

        button.setAttribute(
          "aria-pressed",
          String(mostrar)
        );
      });
    });
}

export function exibirAuthFeedback(
  elemento: HTMLElement,
  mensagem: string,
  tipo: "success" | "danger" | "warning"
): void {
  const alerta = document.createElement("div");

  alerta.className = `alert alert-${tipo}`;
  alerta.setAttribute("role", "alert");
  alerta.textContent = mensagem;

  elemento.replaceChildren(alerta);
}
