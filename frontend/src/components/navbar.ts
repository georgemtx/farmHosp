export function renderNavbar(): string {
  return `
    <nav class="navbar navbar-expand-lg
                navbar-dark fh-navbar">

      <div class="container-xl">

        <a class="navbar-brand fw-bold" href="#/dashboard">
          <i class="bi bi-plus-square-fill me-2"></i>
          FarmaHosp
        </a>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMenu"
          aria-controls="navbarMenu"
          aria-expanded="false"
          aria-label="Abrir menu">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse"
             id="navbarMenu">

          <ul class="navbar-nav mx-auto">

            

            <li class="nav-item">

  <a class="nav-link" href="#/dashboard">

    <i class="bi bi-grid me-2"></i>

    Visão Geral

  </a>

</li>

            <li class="nav-item">
              <a class="nav-link" href="#/medicamentos">
                  <i class="bi bi-capsule me-1"></i>
                      Medicamentos
              </a>
            </li>

            <li class="nav-item">
              <a class="nav-link" href="#/prescricoes"><i class="bi bi-clipboard-list me-1"></i>Prescrições</a>
            </li><li class="nav-item">
              <a class="nav-link" href="#/dispensacao">
                  <i class="bi bi-clipboard-plus me-1"></i>
                      Dispensação
              </a>
            </li>

            <li class="nav-item">
              <a class="nav-link" href="#/historico"><i class="bi bi-clock-history me-1"></i>Histórico</a>
            </li>



          <li class="nav-item dropdown d-none" id="admin-menu"><button class="nav-link dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false"><i class="bi bi-shield-check me-1"></i>Administração</button><ul class="dropdown-menu"><li><a class="dropdown-item" href="#/usuarios">Usuários</a></li><li><a class="dropdown-item" href="#/auditoria">Logs e auditoria</a></li></ul></li>
          </ul>

          <div class="d-flex align-items-center gap-2 flex-wrap">
          <button
            id="theme-toggle"
            class="btn btn-outline-light"
            aria-label="Alternar tema">
            <i class="bi bi-moon-stars"></i>
          </button>
          <div id="user-menu-container"></div>
          </div>

        </div>
      </div>
    </nav>
  `;
}
