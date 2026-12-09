import { authStore } from "../../store/auth.store";
import { authService } from "../../services/auth.service";
import { DEMO_AVAILABLE, MOCK } from "../../services/api.config";

import type {
  LoginDTO,
} from "../../types/auth.types";

import {
  renderAuthLayout,
  renderPassword,
  initPasswordToggle,
  exibirAuthFeedback,
} from "./auth.utils";

export function renderLogin(): string {
  return renderAuthLayout(`
          <header class="auth-header">
            <div class="auth-user-icon"><i class="bi bi-person" aria-hidden="true"></i></div>
            <span class="fh-eyebrow">Acesso ao sistema</span>
            <h1 id="auth-title">Bem-vindo de volta</h1>
            <p>Entre com suas credenciais para acessar o VidaMed.</p>
          </header>

          <div
            id="login-feedback"
            aria-live="polite"
          ></div>

          <form id="auth-login-form">

            <div class="auth-field">

              <label for="login-usuario">
                E-mail institucional
              </label>

              <div class="auth-input-wrapper">
                <i class="bi bi-envelope auth-field-icon" aria-hidden="true"></i>
                <input type="email" id="login-usuario" name="usuario"
                  placeholder="nome@hospital.com.br" autocomplete="username" required />
              </div>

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
              Entrar no VidaMed <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </button>

          </form>

          <div class="auth-bottom-link">

            Não possui conta?

            <a href="#/cadastro">
              Solicitar cadastro
            </a>

          </div>

          <div class="auth-footer">
            <i class="bi bi-shield-check" aria-hidden="true"></i>
            <span>Uso exclusivo de colaboradores autorizados.</span>
          </div>
          ${MOCK || DEMO_AVAILABLE ? `
            <a class="auth-demo-link" href="${MOCK ? "#/dashboard" : "?demo=1#/dashboard"}">
              <i class="bi bi-grid" aria-hidden="true"></i> Explorar demonstração
              <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
            </a>` : ""}
  `);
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

    };

    if (!dados.usuario || !dados.senha) {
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

      window.location.hash = "#/dashboard";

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
        submit.innerHTML = 'Entrar no VidaMed <i class="bi bi-arrow-right" aria-hidden="true"></i>';
      }
    }
  });
}
