
type Theme = "light" | "dark";

export function initTheme(): void {
  const saved = localStorage.getItem("farmahosp-theme");

  const theme: Theme =
    saved === "dark" ? "dark" : "light";

  applyTheme(theme);
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute(
    "data-bs-theme",
    theme
  );

  localStorage.setItem("farmahosp-theme", theme);
  syncThemeControls();
}

export function syncThemeControls(): void {
  const dark = document.documentElement.getAttribute("data-bs-theme") === "dark";
  document.querySelectorAll("#theme-toggle, #auth-theme-toggle").forEach((button) => {
    button.innerHTML = `<i class="bi ${dark ? "bi-sun" : "bi-moon-stars"}" aria-hidden="true"></i>`;
    const action = dark ? "Ativar tema claro" : "Ativar tema escuro";
    button.setAttribute("aria-label", action);
    button.setAttribute("title", action);
  });
}

export function toggleTheme(): void {
  const current =
    document.documentElement.getAttribute("data-bs-theme");

  applyTheme(current === "dark" ? "light" : "dark");
}
