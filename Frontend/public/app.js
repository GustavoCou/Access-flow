"use strict";

const byId = id => document.getElementById(id);
let account = null;

function message(text, error = false) {
  byId("notice").textContent = text;
  byId("notice").classList.toggle("error", error);
}

async function api(path, method = "GET", body) {
  const options = { method, cache: "no-store" };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch("http://mc.gushub.net:3000/api/" + path, options);
  } catch {
    throw new Error(method === "PATCH"
      ? "Não foi possível confirmar a alteração. Atualize a lista para verificar o estado do pedido. Se o problema persistir, contacte a equipa responsável pela API."
      : "Não foi possível comunicar com a API. Verifique a ligação ao servidor e a configuração de acesso do navegador.");
  }
  if (response.status === 204) return;
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    const error = new Error(result?.error?.message || "A API está indisponível. Tente novamente.");
    error.status = response.status;
    throw error;
  }
  return result;
}

function control(text, handler, primary = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn " + (primary ? "btn-primary" : "btn-outline-primary");
  button.textContent = text;
  button.addEventListener("click", handler);
  return button;
}

const headings = { colaborador: "Os meus pedidos", gestor: "Pedidos da equipa", it: "Pedidos a concluir" };
let screen = 0;

function element(tag, text, classes = "") {
  const node = document.createElement(tag);
  node.className = classes;
  node.textContent = text;
  return node;
}

function role() {
  return account.role.nome.trim().toLowerCase();
}

function page(title) {
  screen += 1;
  byId("content").replaceChildren();
  byId("commands").replaceChildren();
  byId("heading").textContent = title;
  byId("heading").focus();
  return screen;
}

function requestCard(item) {
  const card = document.createElement("article");
  card.className = "request";
  const top = element("div", "", "request-summary");
  const date = new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium" }).format(new Date(item.createdAt));
  const time = element("time", date, "meta");
  time.dateTime = item.createdAt;
  const name = element("div", "", "request-name");
  name.append(element("h2", item.aplicacoes.map(app => app.nome).join(", ")));
  if (role() !== "colaborador") name.append(element("span", item.colaborador.nome, "meta"));
  const state = element("span", item.estado.nome, "state");
  state.dataset.state = item.estado.nome;
  top.append(element("strong", "Pedido #" + item.id), name, state, time);
  card.append(top);
  const details = document.createElement(role() === "gestor" ? "div" : "details");
  details.className = "request-detail";
  if (details.tagName === "DETAILS") details.append(element("summary", "Ver motivo do pedido"));
  else details.append(element("strong", "Motivo do pedido"));
  details.append(element("p", item.motivoPedido));
  card.append(details);
  if (item.justificacao) {
    const note = element("div", "", "decision-note");
    note.append(element("strong", item.estado.nome === "Rejeitado" ? "Motivo da recusa" : "Justificação da decisão"), element("p", item.justificacao));
    card.append(note);
  }
  const actions = element("div", "", "actions");
  if (role() === "gestor" && item.estado.nome === "Pendente") {
    actions.append(control("Aprovar", () => confirmAction(card, actions, item, "validar"), true),
      control("Recusar", () => confirmAction(card, actions, item, "recusar")));
  }
  if (role() === "it" && item.estado.nome === "Aprovado") {
    actions.append(control("Registar conclusão", () => confirmAction(card, actions, item, "concluir"), true));
  }
  if (actions.childElementCount) card.append(actions);
  return card;
}

function confirmAction(card, actions, item, action) {
  const trigger = document.activeElement;
  actions.hidden = true;
  const form = element("form", "", "decision");
  const isRefusal = action === "recusar";
  const titles = { validar: "Confirmar aprovação", recusar: "Confirmar recusa", concluir: "Confirmar atribuição simulada" };
  const submit = element("button", titles[action], "btn btn-primary");
  const cancel = control("Cancelar", () => {
    form.remove();
    actions.hidden = false;
    (actions.contains(trigger) ? trigger : actions.querySelector("button")).focus();
  });
  const buttons = element("div", "", "actions");
  buttons.append(submit, cancel);
  const reason = document.createElement("textarea");
  if (isRefusal) {
    reason.id = "refusal-" + item.id;
    reason.className = "form-control mb-3";
    reason.maxLength = 500;
    reason.required = true;
    const label = element("label", "Justificação da recusa");
    label.htmlFor = reason.id;
    form.append(label, reason);
  }
  form.append(buttons);
  card.append(form);
  (isRefusal ? reason : submit).focus();
  form.onsubmit = async event => {
    event.preventDefault();
    if (isRefusal && !reason.value.trim()) {
      message("Indique a justificação da recusa.", true);
      reason.focus();
      return;
    }
    const desk = byId("desk");
    desk.inert = true;
    message("A registar a decisão…");
    try {
      await api("pedidos/" + encodeURIComponent(item.id) + "/" + action, "PATCH",
        isRefusal ? { justificacao: reason.value.trim() } : undefined);
      const states = { validar: "aprovado", recusar: "rejeitado", concluir: "concluído" };
      desk.inert = false;
      await renderDesk("Pedido #" + item.id + " " + states[action] + ".");
    } catch (error) {
      desk.inert = false;
      if (error.status === 409 || error.status === 404) {
        await renderDesk(error.message);
      } else {
        message(error.message, true);
        submit.focus();
      }
    }
  };
}

async function renderDesk(feedback = "") {
  if (role() === "administrador") {
    showAdmin(feedback);
    return;
  }
  const title = headings[role()];
  const current = page(title || "Área de trabalho");
  if (!title) {
    message("A API não disponibiliza operações para este perfil.");
    return;
  }
  byId("commands").append(control("Atualizar", () => renderDesk()));
  if (role() === "colaborador") {
    byId("commands").append(control("Novo pedido", newRequest, true));
  }
  message(feedback || "A carregar pedidos…");
  try {
    const { data } = await api("pedidos?colaboradorId=" + encodeURIComponent(account.id));
    if (current !== screen) return;
    byId("content").replaceChildren(...data.map(requestCard));
    if (!data.length) byId("content").append(element("p", "Sem pedidos nesta lista.", "surface"));
    message(feedback);
  } catch (error) {
    if (current === screen) message([feedback, error.message].filter(Boolean).join(" "), true);
  }
}

function showAdmin(feedback) {
  page("Apagar pedido");
  message(feedback);
  const form = element("form", "", "surface");
  const label = element("label", "Número do pedido");
  label.htmlFor = "delete-id";
  const input = document.createElement("input");
  input.id = label.htmlFor;
  input.className = "form-control";
  input.inputMode = "numeric";
  input.pattern = "[1-9][0-9]{0,18}";
  input.maxLength = 19;
  input.required = true;
  const submit = element("button", "Apagar pedido", "btn btn-danger mt-3");
  form.append(label, input, submit);
  byId("content").append(form);
  form.onsubmit = async event => {
    event.preventDefault();
    const id = input.value;
    if (!window.confirm("Apagar definitivamente o pedido #" + id + "?")) return;
    input.disabled = submit.disabled = true;
    message("A apagar o pedido #" + id + "…");
    try {
      await api("pedidos/" + encodeURIComponent(id), "DELETE", { colaboradorId: String(account.id) });
      form.reset();
      message("Pedido #" + id + " apagado.");
    } catch (error) {
      message(error.message, true);
    } finally {
      input.disabled = submit.disabled = false;
      input.focus();
    }
  };
}

async function newRequest() {
  const current = page("Novo pedido");
  const back = control("Voltar aos pedidos", () => renderDesk());
  byId("commands").append(back);
  message("A carregar aplicações…");
  try {
    const { data } = await api("aplicacoes");
    if (current !== screen) return;
    if (!data.length) {
      message("O catálogo está vazio.");
      return;
    }
    const form = element("form", "", "surface");
    form.noValidate = true;
    const apps = document.createElement("fieldset");
    const selected = element("span", "0 selecionadas", "field-hint");
    selected.setAttribute("role", "status");
    const appError = element("p", "", "field-error");
    appError.id = "application-error";
    apps.setAttribute("aria-describedby", appError.id);
    apps.append(element("legend", "Selecione uma ou mais aplicações"), selected, appError);
    apps.onchange = () => {
      const count = apps.querySelectorAll(":checked").length;
      selected.textContent = count === 1 ? "1 selecionada" : count + " selecionadas";
      if (count) appError.textContent = "";
    };
    for (const app of data) {
      const label = element("label", "", "choice");
      const check = document.createElement("input");
      check.type = "checkbox";
      check.name = "aplicacao";
      check.value = app.id;
      label.append(check, element("span", app.nome), element("small", app.descricao));
      apps.append(label);
    }
    const label = element("label", "Motivo do pedido");
    label.htmlFor = "reason";
    const reason = document.createElement("textarea");
    reason.id = "reason";
    reason.className = "form-control";
    reason.rows = 3;
    reason.required = true;
    reason.maxLength = 500;
    const counter = element("small", "0 / 500 caracteres", "field-hint");
    counter.id = "reason-count";
    const reasonError = element("p", "", "field-error");
    reasonError.id = "reason-error";
    reason.setAttribute("aria-describedby", "reason-count reason-error");
    reason.oninput = () => {
      counter.textContent = reason.value.length + " / 500 caracteres";
      if (reason.value.trim()) {
        reasonError.textContent = "";
        reason.removeAttribute("aria-invalid");
      }
    };
    const submit = element("button", "Submeter pedido", "btn btn-primary mt-3");
    form.append(apps, label, reason, counter, reasonError, submit);
    byId("content").append(form);
    message("");
    form.onsubmit = async event => {
      event.preventDefault();
      const ids = new FormData(form).getAll("aplicacao");
      appError.textContent = ids.length ? "" : "Selecione pelo menos uma aplicação.";
      reasonError.textContent = reason.value.trim() ? "" : "Indique o motivo do pedido.";
      reason.setAttribute("aria-invalid", String(!reason.value.trim()));
      if (!ids.length || !reason.value.trim()) {
        (!ids.length ? apps.querySelector("input") : reason).focus();
        return;
      }
      back.disabled = submit.disabled = true;
      message("A submeter pedido…");
      try {
        const created = await api("pedidos", "POST", {
          colaboradorId: String(account.id), motivoPedido: reason.value.trim(), aplicacaoIds: ids
        });
        await renderDesk("Pedido #" + created.id + " submetido.");
      } catch (error) {
        message(error.message, true);
      } finally {
        back.disabled = submit.disabled = false;
      }
    };
  } catch (error) {
    if (current === screen) {
      message(error.message, true);
      byId("commands").append(control("Tentar novamente", newRequest));
    }
  }
}

byId("login").addEventListener("submit", async event => {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button");
  button.disabled = true;
  message("A verificar as credenciais…");
  try {
    const result = await api("auth/login", "POST", {
      username: byId("username").value.trim(), password: byId("password").value
    });
    account = result.data;
    byId("password").value = "";
    byId("identity").textContent = account.nome + " · " + account.role.nome;
    byId("entry").hidden = true;
    byId("desk").hidden = byId("logout").hidden = false;
    message("");
    renderDesk();
  } catch (error) {
    message(error.message, true);
  } finally {
    button.disabled = false;
  }
});

byId("logout").addEventListener("click", () => location.reload());
