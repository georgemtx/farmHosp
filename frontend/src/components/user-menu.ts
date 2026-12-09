import { authStore } from "../store/auth.store";
import { authService } from "../services/auth.service";
import { carrinho } from "../store/carrinho.store";
import { Dropdown } from "bootstrap";
const perfis: Record<string, string> = {
  FARMACEUTICO: "Farmacêutico",
  ENFERMEIRO: "Enfermeiro",
  TECNICO_ENFERMAGEM: "Técnico de enfermagem",
  MEDICO: "Médico",
  ADMIN: "Administrador",
  ADMINISTRADOR: "Administrador",
};
const unidades: Record<string, string> = {
  CENTRAL: "Farmácia Central",
  UTI: "UTI Adulto",
  CENTRO_CIRURGICO: "Centro Cirúrgico",
  ONCOLOGIA: "Oncologia",
};
function texto(id: string, valor: string): void {
  const el = document.getElementById(id);
  if (el) el.textContent = valor;
}
export function initUserMenu(): void {
  const container = document.getElementById("user-menu-container");
  if (!container) return;
  const anterior = container.querySelector('[data-bs-toggle="dropdown"]');
  if (anterior) Dropdown.getInstance(anterior)?.dispose();
  const usuario = authStore.obterUsuario();
  container.innerHTML = `<div class="dropdown fh-user-menu"><button type="button" class="fh-user-trigger" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Minha conta"><span class="fh-user-avatar" id="fh-avatar"><i class="bi bi-person" aria-hidden="true"></i></span><span class="fh-user-label" id="fh-user-name">Minha conta</span><i class="bi bi-chevron-down" aria-hidden="true"></i></button><div class="dropdown-menu dropdown-menu-end fh-user-dropdown">${usuario ? `<div class="px-3 py-2"><strong id="fh-profile-name"></strong><div class="small text-body-secondary" id="fh-profile-role"></div><div class="small text-body-secondary" id="fh-profile-unit"></div></div><hr class="dropdown-divider"><button type="button" class="dropdown-item text-danger" id="fh-logout"><i class="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Sair da conta</button>` : `<div class="px-3 py-2"><strong>Minha conta</strong></div><a class="dropdown-item" href="#/login"><i class="bi bi-box-arrow-in-right me-2" aria-hidden="true"></i>Entrar no sistema</a><a class="dropdown-item" href="#/cadastro"><i class="bi bi-person-plus me-2" aria-hidden="true"></i>Criar conta</a>`}</div></div>`;
  if (!usuario) return;
  texto(
    "fh-avatar",
    usuario.nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase() || "U",
  );
  texto("fh-user-name", usuario.nome);
  texto("fh-profile-name", usuario.nome);
  texto("fh-profile-role", perfis[usuario.perfil] ?? usuario.perfil);
  texto("fh-profile-unit", unidades[usuario.unidade] ?? usuario.unidade);
  const botao = container.querySelector<HTMLButtonElement>("#fh-logout");
  botao?.addEventListener("click", async () => {
    botao.disabled = true;
    try {
      if (carrinho.emEnvio()) throw new Error("Aguarde a dispensação terminar antes de sair.");
      await authService.logout();
      carrinho.limpar();
      carrinho.selecionarPrescricao(null);
      authStore.limpar();
      window.location.hash = "#/login";
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Não foi possível sair.");
    } finally {
      botao.disabled = false;
    }
  });
}
