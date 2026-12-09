const KEY = "vidamed-accessibility-v1";
const groups = [
  { key: "contrast", label: "Contraste", choices: [["default", "Padrão"], ["yellow", "Fundo amarelo, texto preto"], ["black", "Fundo preto, texto branco"], ["black-yellow", "Fundo preto, texto amarelo"]] },
  { key: "size", label: "Tamanho do texto", choices: [["default", "Padrão"], ["medium", "Médio"], ["large", "Grande"]] },
  { key: "spacing", label: "Espaçamento do texto", choices: [["default", "Padrão"], ["medium", "Médio"], ["wide", "Espaçado"]] },
  { key: "font", label: "Alterar fonte", choices: [["default", "Original"], ["sans", "Arial"], ["serif", "Georgia"], ["dyslexic", "OpenDyslexic (se instalada)"]] },
] as const;

type Preference = (typeof groups)[number]["key"];
type Settings = Record<Preference, string>;
const defaults: Settings = { contrast: "default", size: "default", spacing: "default", font: "default" };
let settings = { ...defaults };

export function renderAccessibilityButton(): string {
  return `<button type="button" class="fh-icon-button a11y-trigger" data-a11y-open aria-label="Recursos de acessibilidade" aria-haspopup="dialog" aria-controls="a11y-dialog" title="Recursos de acessibilidade"><i class="bi bi-universal-access" aria-hidden="true"></i></button>`;
}

function apply(): void {
  for (const group of groups) document.documentElement.setAttribute(`data-a11y-${group.key}`, settings[group.key]);
  document.querySelectorAll<HTMLInputElement>("#a11y-dialog input[type=radio]").forEach(input => {
    input.checked = settings[input.name as Preference] === input.value;
  });
}

function save(): void {
  apply();
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* preferences still work for this visit */ }
}

export function initAccessibility(): void {
  if (document.getElementById("a11y-dialog")) return;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    for (const group of groups) {
      if (group.choices.some(([value]) => value === saved?.[group.key])) settings[group.key] = saved[group.key];
    }
  } catch { /* use defaults */ }
  const dialog = document.createElement("dialog");
  dialog.id = "a11y-dialog";
  dialog.className = "a11y-dialog";
  dialog.setAttribute("aria-labelledby", "a11y-title");
  dialog.innerHTML = `<header class="a11y-header"><div><h2 id="a11y-title">Recursos de acessibilidade</h2><p>Personalize a leitura do VidaMed.</p></div><button type="button" class="fh-icon-button" data-a11y-close aria-label="Fechar painel" autofocus><i class="bi bi-x-lg" aria-hidden="true"></i></button></header>
    <div class="a11y-grid">${groups.map(group => `<fieldset><legend>${group.label}</legend><div class="a11y-options">${group.choices.map(([value, label]) => `<label class="a11y-choice"><input type="radio" name="${group.key}" value="${value}"><span class="a11y-choice-body">${group.key === "contrast" ? `<span class="a11y-swatch a11y-${value}" aria-hidden="true">A</span>` : ""}<span>${label}</span></span></label>`).join("")}</div></fieldset>`).join("")}</div>
    <footer class="a11y-footer"><small>As preferências são salvas neste navegador. OpenDyslexic usa Arial se a fonte não estiver instalada.</small><button type="button" class="btn a11y-reset" data-a11y-reset><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Restaurar padrões</button></footer>`;
  document.body.append(dialog);
  apply();
  let opener: HTMLElement | null = null;
  document.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest<HTMLElement>("[data-a11y-open]");
    if (trigger && !dialog.open) { opener = trigger; dialog.showModal(); }
  });
  dialog.addEventListener("change", event => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const group = groups.find(item => item.key === input.name);
    if (group && group.choices.some(([value]) => value === input.value)) { settings[group.key] = input.value; save(); }
  });
  dialog.querySelector("[data-a11y-close]")?.addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-a11y-reset]")?.addEventListener("click", () => { settings = { ...defaults }; save(); });
  dialog.addEventListener("close", () => { if (opener?.isConnected) opener.focus(); opener = null; });
  window.addEventListener("hashchange", () => { if (dialog.open) dialog.close(); });
}
