export function renderBrand(href: string): string {
  const base = import.meta.env.BASE_URL;
  return `
    <a class="fh-brand" href="${href}" aria-label="VidaMed — início">
      <img class="fh-brand-logo fh-brand-light" src="${base}images/vidamed-light-display.webp" alt="VidaMed" width="1720" height="408" />
      <img class="fh-brand-logo fh-brand-dark" src="${base}images/vidamed-dark-display.webp" alt="VidaMed" width="1710" height="402" />
    </a>
  `;
}
