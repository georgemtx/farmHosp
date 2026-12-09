import { authStore } from "../../store/auth.store";
import { carrinho } from "../../store/carrinho.store";
import { prescricaoService, MOCK } from "../../services/prescricao.service";
import {
  DispensacaoError,
  dispensacaoService,
} from "../../services/dispensacao.service";
import {
  aberta,
  type ItemPrescricao,
  type PrescricaoMedica,
} from "../../types/prescricao.types";
import { esc, moeda, erro, normalizar } from "../../utils/prescricao-ui";

export function renderDispensacao(): string {
  return `<main class="container-xl dispensacao-page"><h1>Nova dispensação</h1><p class="fh-muted">Selecione uma prescrição e adicione os itens prescritos disponíveis.</p>${MOCK ? '<div class="alert alert-warning">Modo demonstração: dispensações reais estão desabilitadas.</div>' : ""}<div id="dispensacao-feedback" role="status"></div><section class="fh-card p-3 mb-3"><label for="prescricao-filter" class="form-label">Prescrição médica</label><select id="prescricao-filter" class="form-select" disabled><option>Carregando...</option></select><div id="prescricao-dados" class="mt-3"></div></section><div class="row g-3"><section class="col-xl-7"><div class="fh-card p-3"><h2 class="h5">Medicamentos prescritos</h2><input id="busca-dispensacao" class="form-control mb-3" placeholder="Buscar medicamento" aria-label="Buscar medicamento"><div id="lista-dispensacao"></div></div></section><section class="col-xl-5"><div class="fh-card p-3 carrinho-card"><h2 class="h5">Carrinho de dispensação</h2><div id="carrinho-itens"></div><hr><div class="d-flex justify-content-between"><strong>Total estimado</strong><strong id="valor-total"></strong></div><div id="total-unidades" class="fh-muted mb-3"></div><button id="finalizar-dispensacao" class="btn btn-fh w-100 mb-2" disabled>Finalizar dispensação</button><button id="limpar-carrinho" class="btn btn-outline-secondary w-100" disabled>Limpar carrinho</button></div></section></div></main>`;
}

function itemVencido(item: ItemPrescricao): boolean {
  const agora = new Date();
  const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;
  return item.validade.slice(0, 10) < hoje;
}

let payloadAnterior = "";
const MARCADOR_INCERTO = "farmahosp:dispensacao-pendente";
let resultadoIncerto = false;
try {
  resultadoIncerto = sessionStorage.getItem(MARCADOR_INCERTO) === "1";
} catch {
  // Keep the in-memory guard if session storage is unavailable.
}

function marcarResultadoIncerto(valor: boolean): void {
  resultadoIncerto = valor;
  try {
    if (valor) sessionStorage.setItem(MARCADOR_INCERTO, "1");
    else sessionStorage.removeItem(MARCADOR_INCERTO);
  } catch {
    // Keep the in-memory guard if session storage is unavailable.
  }
}

export async function initDispensacao(): Promise<void> {
  const select = document.querySelector<HTMLSelectElement>("#prescricao-filter")!;
  const lista = document.querySelector<HTMLElement>("#lista-dispensacao")!;
  const cart = document.querySelector<HTMLElement>("#carrinho-itens")!;
  const busca = document.querySelector<HTMLInputElement>("#busca-dispensacao")!;
  const dados = document.querySelector<HTMLElement>("#prescricao-dados")!;
  const feedback = document.querySelector<HTMLElement>("#dispensacao-feedback")!;
  const finalizar = document.querySelector<HTMLButtonElement>(
    "#finalizar-dispensacao",
  )!;
  const limpar = document.querySelector<HTMLButtonElement>("#limpar-carrinho")!;
  const total = document.querySelector<HTMLElement>("#valor-total")!;
  const unidades = document.querySelector<HTMLElement>("#total-unidades")!;
  let prescricoes: PrescricaoMedica[] = [];
  let carregando = true;
  let sequencia = 0;
  let falhaCarga = false;

  const msg = (mensagem: string, tipo = "danger") => {
    feedback.innerHTML = `<div class="alert alert-${tipo}">${esc(mensagem)}</div>`;
  };
  const leito = (prescricao: PrescricaoMedica) =>
    prescricao.leito ??
    (prescricao.leitoId === undefined ? "Não informado" : `ID ${prescricao.leitoId}`);

  const render = () => {
    if (!lista.isConnected) return;
    const prescricao = carrinho.obterPrescricao();
    const bloqueado = carregando || carrinho.emEnvio() || falhaCarga;
    select.disabled = bloqueado;
    busca.disabled = bloqueado || !prescricao;
    const faltamIds =
      prescricao?.medicamentos.some((item) => item.itemPrescricaoId === null) ??
      false;
    dados.innerHTML = prescricao
      ? `<div><strong>Prescrição:</strong> #${esc(prescricao.id)}<br><strong>Leito:</strong> ${esc(leito(prescricao))}</div>${faltamIds ? '<div class="alert alert-warning mt-3 mb-0">Dispensação bloqueada: a API não retorna item_prescricao_id, identificador obrigatório para registrar cada item e atualizar o saldo correto.</div>' : ""}`
      : "";

    const itens = carrinho.listarItens();
    const termo = normalizar(busca.value);
    lista.innerHTML = carregando
      ? "Carregando..."
      : !prescricao
        ? "Selecione uma prescrição."
        : prescricao.medicamentos
            .filter((item) => normalizar(item.nome).includes(termo))
            .map((item) => {
              const quantidade =
                itens.find(
                  (selecionado) =>
                    selecionado.itemPrescricaoId === item.itemPrescricaoId,
                )?.quantidade ?? 0;
              const limite = carrinho.limite(item);
              const idAusente = item.itemPrescricaoId === null;
              return `<article class="border rounded p-3 mb-2">
                <strong>${esc(item.nome)}</strong>
                <div class="fh-muted small">Lote ${esc(item.lote)} · ${esc(moeda(item.preco))}</div>
                <div class="fh-muted small">Prescrito: ${esc(item.quantidadePrescrita)} · Dispensado: ${esc(item.quantidadeDispensada)} · Restante: ${esc(item.quantidadeRestante)} · Estoque: ${esc(item.estoque)}</div>
                <div class="d-flex justify-content-between align-items-center gap-2 border-top mt-2 pt-2">
                  <small>${itemVencido(item) ? "Vencido" : `No carrinho: ${quantidade}`}</small>
                  <button class="btn btn-fh btn-sm" data-add="${esc(item.itemPrescricaoId ?? "")}" aria-label="Adicionar ${esc(item.nome)}" ${bloqueado || idAusente || itemVencido(item) || quantidade >= limite ? "disabled" : ""}>+</button>
                </div>
              </article>`;
            })
            .join("") || "Nenhum medicamento encontrado.";

    cart.innerHTML =
      itens
        .map((item) => {
          const prescrito = prescricao?.medicamentos.find(
            (linha) => linha.itemPrescricaoId === item.itemPrescricaoId,
          );
          const limite = prescrito ? carrinho.limite(prescrito) : 0;
          return `<div class="border-bottom py-2"><strong>${esc(item.medicamento.nome)}</strong><div class="small">Lote ${esc(item.medicamento.lote)} · ${esc(moeda(carrinho.calcularSubtotal(item)))}</div><div class="d-flex align-items-center gap-2"><button class="btn btn-outline-secondary btn-sm" data-action="minus" data-id="${item.itemPrescricaoId}" ${bloqueado ? "disabled" : ""}>−</button>${item.quantidade}<button class="btn btn-outline-secondary btn-sm" data-action="plus" data-id="${item.itemPrescricaoId}" ${bloqueado || item.quantidade >= limite ? "disabled" : ""}>+</button><button class="btn btn-outline-danger btn-sm ms-auto" data-action="remove" data-id="${item.itemPrescricaoId}" ${bloqueado ? "disabled" : ""}>Remover</button></div></div>`;
        })
        .join("") || "Carrinho vazio.";
    total.textContent = moeda(carrinho.calcularTotal());
    unidades.textContent = `${carrinho.totalUnidades()} unidades`;
    finalizar.disabled =
      bloqueado ||
      MOCK ||
      resultadoIncerto ||
      !prescricao ||
      !itens.length ||
      faltamIds;
    finalizar.textContent = carrinho.emEnvio()
      ? "Processando dispensação..."
      : resultadoIncerto
        ? "Confirme operação anterior com a equipe"
        : "Finalizar dispensação";
    limpar.disabled = bloqueado || !itens.length;
  };

  async function escolher(id: number): Promise<void> {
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

    const atual = ++sequencia;
    carregando = true;
    render();
    try {
      const encontrada = id ? await prescricaoService.buscarPorId(id) : null;
      if (!lista.isConnected || atual !== sequencia) return;
      if (encontrada && !aberta(encontrada))
        throw new Error("Prescrição não está disponível.");
      carrinho.selecionarPrescricao(encontrada);
      select.value = id ? String(id) : "";
      busca.value = "";
      feedback.innerHTML = "";
    } catch (error) {
      if (lista.isConnected && atual === sequencia) {
        select.value = String(anterior?.id ?? "");
        falhaCarga = true;
        msg(`${erro(error)} Atualize a página para consultar novamente.`);
      }
    } finally {
      if (atual === sequencia) {
        carregando = false;
        render();
      }
    }
  }

  select.addEventListener("change", () => void escolher(Number(select.value)));
  busca.addEventListener("input", render);
  lista.addEventListener("click", (event) => {
    const botao = (event.target as Element).closest<HTMLButtonElement>(
      "[data-add]",
    );
    if (!botao || botao.disabled || carregando) return;
    const item = carrinho
      .obterPrescricao()
      ?.medicamentos.find(
        (linha) => linha.itemPrescricaoId === Number(botao.dataset.add),
      );
    if (!item) return;
    try {
      carrinho.adicionar(item);
      feedback.innerHTML = "";
      render();
    } catch (error) {
      msg(erro(error));
    }
  });
  cart.addEventListener("click", (event) => {
    const botao = (event.target as Element).closest<HTMLButtonElement>(
      "[data-action]",
    );
    if (!botao || botao.disabled || carregando) return;
    const itemId = Number(botao.dataset.id);
    const item = carrinho.listarItens().find(
      (selecionado) => selecionado.itemPrescricaoId === itemId,
    );
    const linha = carrinho
      .obterPrescricao()
      ?.medicamentos.find((prescrito) => prescrito.itemPrescricaoId === itemId);
    if (!item || !linha) return;
    try {
      if (botao.dataset.action === "plus") carrinho.adicionar(linha);
      else if (botao.dataset.action === "minus")
        carrinho.atualizarQuantidade(itemId, item.quantidade - 1);
      else carrinho.remover(itemId);
      render();
    } catch (error) {
      msg(erro(error));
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
      if (resultadoIncerto && json !== payloadAnterior)
        throw new Error(
          "Resultado anterior incerto. Consulte o histórico antes de alterar a operação.",
        );
      payloadAnterior = json;
      carrinho.definirEnvio(true);
      render();
      marcarResultadoIncerto(true);
      const resultado = await dispensacaoService.finalizar(payload);
      marcarResultadoIncerto(false);
      carrinho.definirEnvio(false);
      carrinho.limpar();
      carrinho.selecionarPrescricao(null);
      payloadAnterior = "";
      if (lista.isConnected) {
        window.location.hash = `#/historico?confirmada=${resultado.dispensacao.id}`;
      }
    } catch (error) {
      if (
        error instanceof DispensacaoError &&
        [400, 401, 403, 404, 409, 422].includes(error.status)
      )
        marcarResultadoIncerto(false);
      if (lista.isConnected)
        msg(
          resultadoIncerto
            ? "Resultado da dispensação incerto. Não repita a operação; consulte o histórico e confirme com a equipe."
            : erro(error),
        );
    } finally {
      carrinho.definirEnvio(false);
      if (!MOCK && !authStore.obterUsuario()) {
        carrinho.limpar();
        carrinho.selecionarPrescricao(null);
      }
      render();
    }
  });

  async function carregar(): Promise<void> {
    falhaCarga = false;
    carregando = true;
    render();
    try {
      prescricoes = (await prescricaoService.listar()).filter(aberta);
      if (!lista.isConnected) return;
      select.replaceChildren(
        new Option("Selecione uma prescrição", ""),
        ...prescricoes.map(
          (prescricao) =>
            new Option(
              `#${prescricao.id} — Leito ${leito(prescricao)}`,
              String(prescricao.id),
            ),
        ),
      );
      const atual = carrinho.obterPrescricao();
      if (
        atual &&
        !prescricoes.some((prescricao) => prescricao.id === atual.id) &&
        !carrinho.emEnvio()
      ) {
        carrinho.selecionarPrescricao(null);
        msg("A prescrição anterior não está mais disponível.", "warning");
      }
      select.value = String(carrinho.obterPrescricao()?.id ?? "");
    } catch (error) {
      falhaCarga = true;
      if (lista.isConnected) msg(erro(error));
    } finally {
      carregando = false;
      render();
    }
  }

  await carregar();
  const id = Number(
    new URLSearchParams(location.hash.split("?")[1] ?? "").get("prescricao"),
  );
  if (id && lista.isConnected && prescricoes.some((item) => item.id === id))
    await escolher(id);
  else if (carrinho.obterPrescricao() && !carrinho.emEnvio() && !falhaCarga)
    await escolher(carrinho.obterPrescricao()!.id);
}
