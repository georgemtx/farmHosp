export function renderFooter(isAuth = false): string {
  const images = `${import.meta.env.BASE_URL}images/`;
  return `
    <footer class="fh-footer${isAuth ? " fh-footer-auth" : " d-none"}">
      <div class="fh-wrap fh-footer-inner">
        <div class="fh-footer-brand">
          <strong>VidaMed</strong>
          <span>Gestão Farmacêutica Hospitalar</span>
        </div>
        <div class="fh-footer-institutions">
          <span>Instituições do projeto</span>
          <div class="institutional-logos">
            <img src="${images}einstein.png" alt="Hospital Israelita Albert Einstein" />
            <img src="${images}j&amp;j.png" alt="Johnson &amp; Johnson" />
            <img src="${images}soul-code.png" alt="SoulCode Academy" />
          </div>
        </div>
      </div>
    </footer>
  `;
}
