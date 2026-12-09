import { authService } from "../../services/auth.service";

import type {
  CadastroDTO,
  UnidadeFarmaceutica,
  PerfilProfissional,
} from "../../types/auth.types";

import {
  renderAuthLayout,
  renderUnidades,
  renderPassword,
  initPasswordToggle,
  exibirAuthFeedback,
} from "./auth.utils";

export function renderCadastro(): string {
  return renderAuthLayout(`
          <header class="auth-header">
            <a href="#/login" class="auth-back-link"><i class="bi bi-arrow-left" aria-hidden="true"></i> Voltar ao login</a>
            <span class="fh-eyebrow">Primeiro acesso</span>
            <h1 id="auth-title">Solicite seu cadastro</h1>
            <p>Preencha seus dados profissionais para solicitar acesso ao VidaMed.</p>
          </header>

          <div
            id="cadastro-feedback"
            aria-live="polite"
          ></div>

          <form id="auth-cadastro-form">

            <div class="auth-field">

              <label for="cadastro-nome">
                Nome completo
              </label>

              <input
                type="text"
                class="form-control"
                id="cadastro-nome"
                name="nome"
                placeholder="Seu nome completo"
                autocomplete="name"
                minlength="3"
                maxlength="120"
                required
              />

            </div>

            <div class="auth-field">

              <label for="cadastro-email">
                E-mail institucional
              </label>

              <input
                type="email"
                class="form-control"
                id="cadastro-email"
                name="email"
                placeholder="nome@hospital.com.br"
                autocomplete="email"
                maxlength="150"
                required
              />

            </div>

            <div class="auth-field">

              <label for="cadastro-matricula">
                Matrícula
              </label>

              <input
                type="text"
                class="form-control"
                id="cadastro-matricula"
                name="matricula"
                placeholder="Sua matrícula"
                maxlength="30"
                required
              />

            </div>

            <div class="row gx-3">

              <div class="col-12 col-sm-6">

                <div class="auth-field">

                  <label for="cadastro-unidade">
                    Unidade
                  </label>

                  <select
                    class="form-select"
                    id="cadastro-unidade"
                    name="unidade"
                    required
                  >
                    ${renderUnidades()}
                  </select>

                </div>

              </div>

              <div class="col-12 col-sm-6">

                <div class="auth-field">

                  <label for="cadastro-perfil">
                    Perfil profissional
                  </label>

                  <select
                    class="form-select"
                    id="cadastro-perfil"
                    name="perfil"
                    required
                  >

                    <option value="">Selecione</option>

                    <option value="FARMACEUTICO">
                      Farmacêutico
                    </option>

                    <option value="ENFERMEIRO">
                      Enfermeiro
                    </option>

                    <option value="TECNICO_ENFERMAGEM">
                      Técnico de enfermagem
                    </option>

                    <option value="MEDICO">
                      Médico
                    </option>

                  </select>

                </div>

              </div>

            </div>

            <div class="auth-field">

              <label for="cadastro-senha">
                Senha
              </label>

              ${renderPassword(
                "cadastro-senha",
                "senha",
                "Mínimo de 8 caracteres"
              )}

              <div class="auth-password-meter">

                <div class="auth-meter-track">
                  <div id="password-strength-bar"></div>
                </div>

                <small id="password-strength-text">
                  Utilize pelo menos 8 caracteres.
                </small>

              </div>

            </div>

            <div class="auth-field">

              <label for="cadastro-confirmar-senha">
                Confirmar senha
              </label>

              ${renderPassword(
                "cadastro-confirmar-senha",
                "confirmarSenha",
                "Repita sua senha"
              )}

            </div>

            <button
              type="submit"
              id="cadastro-submit"
              class="auth-submit"
            >
              Solicitar cadastro <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </button>

          </form>

          <div class="auth-bottom-link">
            Já possui uma conta?
            <a href="#/login">Entrar</a>
          </div>

          <div class="auth-footer">

            <i class="bi bi-shield-check" aria-hidden="true"></i>

            <span>
              Acesso sujeito à autorização institucional.
            </span>

          </div>
  `, true);
}

export function initCadastro(): void {
  const form = document.querySelector<HTMLFormElement>(
    "#auth-cadastro-form"
  );

  const feedback = document.querySelector<HTMLElement>(
    "#cadastro-feedback"
  );

  const submit = document.querySelector<HTMLButtonElement>(
    "#cadastro-submit"
  );

  const senha = document.querySelector<HTMLInputElement>(
    "#cadastro-senha"
  );

  const confirmarSenha =
    document.querySelector<HTMLInputElement>(
      "#cadastro-confirmar-senha"
    );

  const barra = document.querySelector<HTMLElement>(
    "#password-strength-bar"
  );

  const texto = document.querySelector<HTMLElement>(
    "#password-strength-text"
  );

  if (
    !form ||
    !feedback ||
    !submit ||
    !senha ||
    !confirmarSenha ||
    !barra ||
    !texto
  ) {
    return;
  }

  initPasswordToggle(form);

  let enviando = false;
  let concluido = false;

  function validarConfirmacao(): void {
    confirmarSenha?.setCustomValidity(
      senha?.value !== confirmarSenha?.value
        ? "As senhas não coincidem."
        : ""
    );
  }

  senha.addEventListener("input", () => {
    const valor = senha.value;

    validarConfirmacao();

    if (!valor) {
      barra.style.width = "0%";

      texto.textContent =
        "Utilize pelo menos 8 caracteres.";

      return;
    }

    if (valor.length < 8) {
      barra.style.width = "25%";
      barra.style.background = "#dc3545";
      texto.textContent = "Senha muito curta";

    } else if (valor.length < 12) {
      barra.style.width = "60%";
      barra.style.background = "#d97706";
      texto.textContent = "Prefira uma senha mais longa";

    } else {
      barra.style.width = "100%";
      barra.style.background = "#087f72";
      texto.textContent = "Comprimento recomendado atingido";
    }
  });

  confirmarSenha.addEventListener(
    "input",
    validarConfirmacao
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (enviando || concluido) return;

    feedback.replaceChildren();

    validarConfirmacao();

    if (!form.reportValidity()) return;

    const formData = new FormData(form);

    const dados: CadastroDTO = {
      nome: String(formData.get("nome") ?? "").trim(),

      email: String(
        formData.get("email") ?? ""
      ).trim().toLowerCase(),

      matricula: String(
        formData.get("matricula") ?? ""
      ).trim(),

      unidade: String(
        formData.get("unidade") ?? ""
      ) as UnidadeFarmaceutica,

      perfil: String(
        formData.get("perfil") ?? ""
      ) as PerfilProfissional,

      senha: senha.value,
    };

    if (
      dados.nome.length < 3 ||
      !dados.email ||
      !dados.matricula ||
      !dados.unidade ||
      !dados.perfil
    ) {
      exibirAuthFeedback(
        feedback,
        "Preencha todos os campos obrigatórios.",
        "warning"
      );

      return;
    }

    if (dados.senha.length < 8) {
      exibirAuthFeedback(
        feedback,
        "A senha deve possuir pelo menos 8 caracteres.",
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
      Enviando...
    `;

    try {
      const resultado =
        await authService.cadastrar(dados);

      if (!form.isConnected) return;

      concluido = true;

      exibirAuthFeedback(
        feedback,
        resultado.message ??
          "Solicitação de cadastro recebida.",
        "success"
      );

      form.reset();

      confirmarSenha.setCustomValidity("");

      barra.style.width = "0%";

      texto.textContent =
        "Utilize pelo menos 8 caracteres.";

      form.querySelectorAll<
        HTMLInputElement |
        HTMLSelectElement |
        HTMLButtonElement
      >("input, select, button").forEach((elemento) => {
        elemento.disabled = true;
      });

      submit.innerHTML = `
        <i class="bi bi-check-circle"></i>
        Solicitação enviada
      `;

    } catch (error) {
      if (!form.isConnected) return;

      exibirAuthFeedback(
        feedback,
        error instanceof Error
          ? error.message
          : "Não foi possível realizar o cadastro.",
        "danger"
      );

    } finally {
      enviando = false;

      if (form.isConnected && !concluido) {
        submit.disabled = false;
        submit.innerHTML = 'Solicitar cadastro <i class="bi bi-arrow-right" aria-hidden="true"></i>';
      }
    }
  });
}
