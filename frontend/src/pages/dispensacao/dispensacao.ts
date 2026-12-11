import { authStore } from "../../store/auth.store";
import { carrinho } from "../../store/carrinho.store";

import { prescricaoService, MOCK } from "../../services/prescricao.service";

import { DispensacaoError, dispensacaoService } from "../../services/dispensacao.service";

import { aberta, type PrescricaoMedica } from "../../types/prescricao.types";

import type { Medicamento } from "../../types/medicamento.types";

import { esc, moeda, erro, normalizar } from "../../utils/prescricao-ui";

export function renderDispensacao(): string {
  return `<main class="container-xl dispensacao-page"><header class="fh-section-header"><span class="fh-eyebrow">Operação farmacêutica</span><h1>Nova dispensação</h1><p class="fh-muted">Selecione uma prescrição e adicione os medicamentos manualmente.</p></header>${MOCK ? '<div class="alert alert-warning">Modo demonstração: a baixa real está desabilitada.</div>' : ""}<div id="dispensacao-feedback" role="status"></div><section class="fh-card p-3 mb-3"><label for="prescricao-filter" class="form-label">Prescrição médica</label><select id="prescricao-filter" class="form-select" disabled><option>Carregando...</option></select><div id="prescricao-dados" class="mt-3"></div></section><div class="row g-3"><section class="col-xl-7"><div class="fh-card p-3"><h2 class="h5">Medicamentos prescritos</h2><input id="busca-dispensacao" class="form-control mb-3" placeholder="Buscar medicamento" aria-label="Buscar medicamento"><div id="lista-dispensacao"></div></div></section><section class="col-xl-5"><div class="fh-card p-3 carrinho-card"><h2 class="h5">Carrinho de dispensação</h2><div id="carrinho-itens"></div><hr><div class="d-flex justify-content-between"><strong>Total estimado</strong><strong id="valor-total"></strong></div><div id="total-unidades" class="fh-muted mb-3"></div><button id="finalizar-dispensacao" class="btn btn-fh w-100 mb-2" disabled>Finalizar dispensação</button><button id="limpar-carrinho" class="btn btn-outline-secondary w-100" disabled>Limpar carrinho</button></div></section></div></main>`;
}

const vencido = (m: Medicamento) => {
  const d = new Date();
  const hoje = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return m.status === "VENCIDO" || m.validade.slice(0, 10) < hoje;
};
let chaveEnvio = "";
let payloadAnterior = "";
const MARCADOR_INCERTO = 'farmahosp:dispensacao-pendente';
let resultadoIncerto = false;
try { resultadoIncerto = sessionStorage.getItem(MARCADOR_INCERTO) === '1'; } catch { /* storage unavailable */ }
function marcarResultadoIncerto(valor: boolean): void {
  resultadoIncerto = valor;
  try { if (valor) sessionStorage.setItem(MARCADOR_INCERTO, '1'); else sessionStorage.removeItem(MARCADOR_INCERTO); } catch { /* memory guard remains */ }
}
export async function initDispensacao(): Promise<void> {
  const select =
      document.querySelector<HTMLSelectElement>("#prescricao-filter")!,
    lista = document.querySelector<HTMLElement>("#lista-dispensacao")!,
    cart = document.querySelector<HTMLElement>("#carrinho-itens")!,
    busca = document.querySelector<HTMLInputElement>("#busca-dispensacao")!,
    dados = document.querySelector<HTMLElement>("#prescricao-dados")!,
    feedback = document.querySelector<HTMLElement>("#dispensacao-feedback")!,
    finalizar = document.querySelector<HTMLButtonElement>(
      "#finalizar-dispensacao",
    )!,
    limpar = document.querySelector<HTMLButtonElement>("#limpar-carrinho")!,
    total = document.querySelector<HTMLElement>("#valor-total")!,
    unidades = document.querySelector<HTMLElement>("#total-unidades")!;
  let prescricoes: PrescricaoMedica[] = [];
  let carregando = true;
  let sequencia = 0;
  let falhaCarga = false;
  const msg = (s: string, t = "danger") => {
    feedback.innerHTML = `<div class="alert alert-${t}">${esc(s)}</div>`;
  };
  const render = () => {
    if (!lista.isConnected) return;
    const p = carrinho.obterPrescricao();
    const bloqueado = carregando || carrinho.emEnvio() || falhaCarga;
    select.disabled = bloqueado;
    busca.disabled = bloqueado || !p;
    dados.innerHTML = p
      ? `<div class="row g-2"><div class="col-md-6"><strong>Paciente:</strong> ${esc(p.paciente.nome)}<br><strong>Leito:</strong> ${esc(p.paciente.leito)}</div><div class="col-md-6"><strong>Médico:</strong> ${esc(p.medico.nome)}<br>${esc(p.medico.especialidade)}</div></div>`
      : "";
    const itens = carrinho.listarItens();
    const termo = normalizar(busca.value);
    lista.innerHTML = carregando
      ? "Carregando..."
      : !p
        ? "Selecione uma prescrição."
        : p.medicamentos
            .filter((i) => normalizar(i.nomeMedicamento).includes(termo))
            .map(
              (i) =>
                `<article class="border rounded p-3 mb-2"><strong>${esc(i.nomeMedicamento)}</strong> · ${esc(i.dosagem)}<div class="fh-muted small">Prescrito: ${esc(i.quantidade)} · Restante: ${esc(i.quantidade - i.quantidadeDispensada)}</div>${
                  i.lotes
                    .map((m) => {
                      const qtd =
                        itens.find((x) => x.medicamento.id === m.id)
                          ?.quantidade ?? 0;
                      const limite = carrinho.limite(m);
                      return `<div class="d-flex justify-content-between align-items-center gap-2 border-top mt-2 pt-2"><div><div>Lote ${esc(m.lote)} · ${esc(moeda(m.preco))}</div><small>${vencido(m) ? "Vencido" : `Estoque: ${esc(m.estoque)} · No carrinho: ${qtd}`}</small></div><button class="btn btn-fh btn-sm" data-add="${esc(m.id)}" aria-label="Adicionar ${esc(m.nome)}" ${bloqueado || vencido(m) || qtd >= limite ? "disabled" : ""}>+</button></div>`;
                    })
                    .join("") ||
                  '<p class="text-danger">Sem lote disponível.</p>'
                }</article>`,
            )
            .join("") || "Nenhum medicamento encontrado.";
    cart.innerHTML =
      itens
        .map(
          (i) =>
            `<div class="border-bottom py-2"><strong>${esc(i.medicamento.nome)}</strong><div class="small">Lote ${esc(i.medicamento.lote)} · ${esc(moeda(carrinho.calcularSubtotal(i)))}</div><div class="d-flex align-items-center gap-2"><button class="btn btn-outline-secondary btn-sm" data-action="minus" data-id="${i.medicamento.id}" ${bloqueado ? "disabled" : ""}>−</button>${i.quantidade}<button class="btn btn-outline-secondary btn-sm" data-action="plus" data-id="${i.medicamento.id}" ${bloqueado || i.quantidade >= carrinho.limite(i.medicamento) || vencido(i.medicamento) ? "disabled" : ""}>+</button><button class="btn btn-outline-danger btn-sm ms-auto" data-action="remove" data-id="${i.medicamento.id}" ${bloqueado ? "disabled" : ""}>Remover</button></div></div>`,
        )
        .join("") || "Carrinho vazio.";
    total.textContent = moeda(carrinho.calcularTotal());
    unidades.textContent = `${carrinho.totalUnidades()} unidades`;
    finalizar.disabled = bloqueado || MOCK || resultadoIncerto || !p || !itens.length;
    finalizar.textContent = carrinho.emEnvio() ? "Processando dispensação..." : resultadoIncerto ? "Confirme operação anterior com a equipe" : "Finalizar dispensação";
    limpar.disabled = bloqueado || !itens.length;
  };
  async function escolher(id: number) {
    const anterior = carrinho.obterPrescricao();
    if (carrinho.emEnvio()) return;
    if (
      anterior?.id !== id &&
      !carrinho.estaVazio() &&
      !window.confirm("Trocar prescrição e limpar o carrinho?")
    ) {
      select.value = String(anterior?.id ?? "");
      return;
    }
    const seq = ++sequencia;
    carregando = true;
    render();
    try {
      const p = id ? await prescricaoService.buscarPorId(id) : null;
      if (!lista.isConnected || seq !== sequencia) return;
      if (p && !aberta(p)) throw new Error("Prescrição não está disponível.");
      carrinho.selecionarPrescricao(p);
      select.value = id ? String(id) : "";
      busca.value = "";
      feedback.innerHTML = "";
    } catch (e) {
      if (lista.isConnected && seq === sequencia) {
        select.value = String(anterior?.id ?? "");
        falhaCarga = true;
        msg(erro(e) + " Atualize a página para consultar a prescrição novamente.");
      }
    } finally {
      if (seq === sequencia) {
        carregando = false;
        render();
      }
    }
  }
  select.addEventListener("change", () => void escolher(Number(select.value)));
  busca.addEventListener("input", render);
  lista.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("[data-add]");
    if (!b || b.disabled || carregando) return;
    const m = carrinho
      .obterPrescricao()
      ?.medicamentos.flatMap((i) => i.lotes)
      .find((m) => m.id === Number(b.dataset.add));
    if (!m) return;
    try {
      carrinho.adicionar(m);
      feedback.innerHTML = "";
      render();
    } catch (e) {
      msg(erro(e));
    }
  });
  cart.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>("[data-action]");
    if (!b || b.disabled || carregando) return;
    const i = carrinho
      .listarItens()
      .find((i) => i.medicamento.id === Number(b.dataset.id));
    if (!i) return;
    try {
      if (b.dataset.action === "plus") carrinho.adicionar(i.medicamento);
      else if (b.dataset.action === "minus")
        carrinho.atualizarQuantidade(i.medicamento.id, i.quantidade - 1);
      else carrinho.remover(i.medicamento.id);
      render();
    } catch (e) {
      msg(erro(e));
    }
  });
  limpar.addEventListener("click", () => {
    if (!carrinho.emEnvio() && window.confirm("Limpar carrinho?")) {
      carrinho.limpar();
      render();
    }
  });
  finalizar.addEventListener("click", async () => {
    if (finalizar.disabled || carrinho.emEnvio()) return;
    try {
      const payload = carrinho.gerarPayload();
      if (!window.confirm("Confirmar dispensação?")) return;
      const json = JSON.stringify(payload);
      if (resultadoIncerto && json !== payloadAnterior) throw new Error("Resultado anterior incerto. Consulte o histórico antes de alterar a operação.");
      if (json !== payloadAnterior) {
        chaveEnvio = crypto.randomUUID();
        payloadAnterior = json;
      }
      carrinho.definirEnvio(true);
      render();
      marcarResultadoIncerto(true);
      let r: Awaited<
        ReturnType<typeof dispensacaoService.finalizar>
      >;
      try {
        r = await dispensacaoService.finalizar(payload, chaveEnvio);
      } catch (e) {
        const erroDefinitivo =
          e instanceof DispensacaoError &&
          e.status !== 500;

        if (erroDefinitivo) throw e;

        r = await dispensacaoService.finalizar(payload, chaveEnvio);
      }
      marcarResultadoIncerto(false);
      carrinho.definirEnvio(false);
      carrinho.limpar();
      carrinho.selecionarPrescricao(null);
      payloadAnterior = "";
      if (lista.isConnected) {
        window.location.hash = `#/historico?confirmada=${r.id}`;
      }
    } catch (e) {
      if (e instanceof DispensacaoError && [400,401,403,404,409,422].includes(e.status)) marcarResultadoIncerto(false);
      if (lista.isConnected) msg(resultadoIncerto ? "Resultado da dispensação incerto. Não repita a operação; confirme com a equipe e consulte o histórico." : erro(e));
    } finally {
      carrinho.definirEnvio(false);
      if (!MOCK && !authStore.obterUsuario()) { carrinho.limpar(); carrinho.selecionarPrescricao(null); }
      render();
    }
  });
  async function carregar() {
    falhaCarga = false;
    carregando = true;
    render();
    try {
      prescricoes = (await prescricaoService.listar()).filter(aberta);
      if (!lista.isConnected) return;
      select.replaceChildren(
        new Option("Selecione uma prescrição", ""),
        ...prescricoes.map(
          (p) =>
            new Option(
              `#${p.id} — ${p.paciente.nome} — ${p.paciente.leito}`,
              String(p.id),
            ),
        ),
      );
      const atual = carrinho.obterPrescricao();
      if (
        atual &&
        !prescricoes.some((p) => p.id === atual.id) &&
        !carrinho.emEnvio()
      ) {
        carrinho.selecionarPrescricao(null);
        msg("A prescrição anterior não está mais disponível.", "warning");
      }
      select.value = String(carrinho.obterPrescricao()?.id ?? "");
    } catch (e) {
      falhaCarga = true;
      if (lista.isConnected) msg(erro(e));
    } finally {
      carregando = false;
      render();
    }
  }
  await carregar();
  const id = Number(
    new URLSearchParams(location.hash.split("?")[1] ?? "").get("prescricao"),
  );
  if (id && lista.isConnected && prescricoes.some((p) => p.id === id))
    await escolher(id);
  else if (carrinho.obterPrescricao() && !carrinho.emEnvio() && !falhaCarga)
    await escolher(carrinho.obterPrescricao()!.id);
}
