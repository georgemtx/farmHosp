export function renderAuthVisual(): string {
  return `
    <section class="auth-visual">

      <div class="auth-image"></div>
      <div class="auth-overlay"></div>

      <div class="auth-visual-content">

        <div class="auth-brand">
          <i class="bi bi-hospital"></i>
          <span>FarmaHosp</span>
        </div>

        <div class="auth-visual-text">

          <h1>
            Cuidado em cada dispensação.
          </h1>

          <p>
            Gestão farmacêutica hospitalar.
          </p>

        </div>

      </div>

    </section>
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
        <i class="bi bi-eye"></i>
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
          ? '<i class="bi bi-eye-slash"></i>'
          : '<i class="bi bi-eye"></i>';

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