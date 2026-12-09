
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

  const button = document.querySelector("#theme-toggle");

  if (button) {
    button.innerHTML =
      theme === "dark"
        ? '<i class="bi bi-sun"></i>'
        : '<i class="bi bi-moon-stars"></i>';

    button.setAttribute(
      "aria-label",
      theme === "dark"
        ? "Ativar modo claro"
        : "Ativar modo escuro"
    );
  }
}

export function toggleTheme(): void {
  const current =
    document.documentElement.getAttribute("data-bs-theme");

  applyTheme(current === "dark" ? "light" : "dark");
}
