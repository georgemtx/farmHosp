import { authStore } from "../../store/auth.store";
import { authService } from "../../services/auth.service";

import type {
  LoginDTO,
  UnidadeFarmaceutica,
} from "../../types/auth.types";

import {
  renderAuthVisual,
  renderUnidades,
  renderPassword,
  initPasswordToggle,
  exibirAuthFeedback,
} from "./auth.utils";

export function renderLogin(): string {
  return `
    <main class="auth-page">

      ${renderAuthVisual()}

      <section class="auth-form-side">
        <div class="auth-topbar"><a href="#/medicamentos" class="auth-back-link"><i class="bi bi-arrow-left" aria-hidden="true"></i> Voltar ao início</a><button type="button" id="auth-theme-toggle" class="auth-theme-button" aria-label="Alternar tema"><i class="bi bi-circle-half" aria-hidden="true"></i></button></div>

        <div class="auth-form-container">

          <header class="auth-header"><div class="auth-user-icon"><i class="bi bi-person" aria-hidden="true"></i></div>

            <h2>Bem-vindo de volta</h2>

            <p>Acesse sua conta para continuar.</p>

          </header>

          <div
            id="login-feedback"
            aria-live="polite"
          ></div>

          <form id="auth-login-form">

            <div class="auth-field">

              <label for="login-unidade">
                Unidade / Farmácia
              </label>

              <select
                class="form-select"
                id="login-unidade"
                name="unidade"
                required
              >
                ${renderUnidades()}
              </select>

            </div>

            <div class="auth-field">

              <label for="login-usuario">
                Matrícula ou e-mail
              </label>

              <input
                type="text"
                class="form-control"
                id="login-usuario"
                name="usuario"
                placeholder="Informe seu usuário"
                autocomplete="username"
                required
              />

            </div>

            <div class="auth-field">

              <label for="login-senha">
                Senha
              </label>

              ${renderPassword(
                "login-senha",
                "senha",
                "Digite sua senha",
                "current-password"
              )}

            </div>

            <button
              type="submit"
              id="login-submit"
              class="auth-submit"
            >
              Entrar
            </button>

          </form>

          <div class="auth-bottom-link">

            Não possui conta?

            <a href="#/cadastro">
              Solicitar cadastro
            </a>

          </div>

          <footer class="auth-footer">

            <i class="bi bi-shield-check"></i>

            <span>
              Uso exclusivo de colaboradores autorizados.
            </span>

          </footer>

        </div>

      </section>

    </main>
  `;
}

export function initLogin(): void {
  const form = document.querySelector<HTMLFormElement>(
    "#auth-login-form"
  );

  const feedback = document.querySelector<HTMLElement>(
    "#login-feedback"
  );

  const submit = document.querySelector<HTMLButtonElement>(
    "#login-submit"
  );

  if (!form || !feedback || !submit) return;

  initPasswordToggle(form);

  let enviando = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (enviando) return;

    feedback.replaceChildren();

    if (!form.reportValidity()) return;

    const formData = new FormData(form);

    const dados: LoginDTO = {
      usuario: String(
        formData.get("usuario") ?? ""
      ).trim(),

      senha: String(formData.get("senha") ?? ""),

      unidade: String(
        formData.get("unidade") ?? ""
      ) as UnidadeFarmaceutica,
    };

    if (!dados.usuario || !dados.senha || !dados.unidade) {
      exibirAuthFeedback(
        feedback,
        "Preencha todos os campos.",
        "warning"
      );

      return;
    }

    enviando = true;
    submit.disabled = true;

    submit.innerHTML = `
      <span
        class="spinner-border spinner-border-sm"
        aria-hidden="true"
      ></span>
      Entrando...
    `;

    try {
      const resultado = await authService.login(dados);

      if (!form.isConnected) return;

      if (!resultado.usuario?.id) {
        throw new Error("Resposta de autenticação inválida.");
      }

      authStore.definirUsuario(resultado.usuario);
      form.reset();

      window.location.hash = "#/medicamentos";

    } catch (error) {
      if (!form.isConnected) return;

      exibirAuthFeedback(
        feedback,
        error instanceof Error
          ? error.message
          : "Não foi possível realizar o login.",
        "danger"
      );

    } finally {
      enviando = false;

      if (form.isConnected) {
        submit.disabled = false;
        submit.textContent = "Entrar";
      }
    }
  });
}