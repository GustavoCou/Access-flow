"use strict";

const byId = id => document.getElementById(id);
const apiBase = new URL(window.ACCESSFLOW_ENV.apiBase.replace(/\/?$/, "/"), location.href).href;
const prefix = "accessflow:" + apiBase + ":";
function read(key) {
  try { return JSON.parse(sessionStorage.getItem(prefix + key)); }
  catch { return null; }
}
function save(key, value) {
  if (value === null) sessionStorage.removeItem(prefix + key);
  else sessionStorage.setItem(prefix + key, JSON.stringify(value));
}
let account = read("account");
let sending = false;
function userKey(name) { return account.id + ":" + name; }

function localError(form, text) {
  let alert = form.querySelector(".local-error");
  if (!alert) {
    alert = element("p", "", "local-error field-error");
    alert.setAttribute("role", "alert");
    form.append(alert);
  }
  alert.textContent = text;
  alert.scrollIntoView({ block: "nearest" });
}

function message(text, error = false) {
  byId("notice").textContent = text;
  byId("notice").classList.toggle("error", error);
}

async function api(path, method = "GET", body) {
  const signal = AbortSignal.timeout(12000);
  const options = { method, cache: "no-store", signal };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  let response;
  let result;
  try {
    response = await fetch(apiBase + path, options);
    if (response.status === 204) return;
    result = await response.json();
  } catch {
    if (signal.aborted) throw new Error("O servidor não respondeu em 12 segundos. Consulte a lista antes de repetir a operação.");
    throw new Error(method === "PATCH"
      ? "Não foi possível confirmar a alteração. Atualize a lista para verificar o estado do pedido. Se o problema persistir, contacte a equipa responsável pela API."
      : "Não foi possível comunicar com a API. Verifique a ligação ao servidor e a configuração de acesso do navegador.");
  }
  if (!response.ok || result === null) {
    const error = new Error(({ INVALID_CREDENTIALS: "Verifique o nome de utilizador e a palavra-passe.", PEDIDO_MANAGER_REQUIRED: "É necessário ter um gestor associado para criar pedidos." })[result?.error?.code] || result?.error?.message || "A API está indisponível. Tente novamente.");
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

const headings = { colaborador: "Os meus pedidos", gestor: "Pedidos por decidir", it: "Pedidos a concluir" };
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
  byId("content").inert = byId("commands").inert = false;
  byId("content").replaceChildren();
  byId("commands").replaceChildren();
  byId("heading").textContent = title;
  byId("heading").focus();
  return screen;
}

function applications(item) {
  return Array.isArray(item?.aplicacoes) ? item.aplicacoes.filter(Boolean) : [];
}

function dateLabel(label, raw) {
  const date = raw ? new Date(raw) : null;
  const valid = date && Number.isFinite(date.getTime());
  const node = element(valid ? "time" : "span", label + " " + (valid ? date.toLocaleDateString("pt-PT") : "—"), "meta d-block");
  if (valid) node.dateTime = date.toISOString();
  return node;
}

function requestCard(item, readOnly = false) {
  item = item || {};
  const status = item.estado?.nome || "Estado indisponível";
  const card = document.createElement("article");
  card.className = "request";
  const top = element("div", "", "request-summary");
  const dates = element("div", "");
  dates.append(dateLabel("Submetido em", item.createdAt));
  if (status === "Concluído" || item.completedAt) dates.append(dateLabel("Concluído em", item.completedAt));
  const name = element("div", "", "request-name");
  name.append(element("h2", applications(item).map(app => app.nome).filter(Boolean).join(", ") || "Aplicação indisponível"));
  if (role() !== "colaborador") name.append(element("span", item.colaborador?.nome || "Pessoa indisponível", "meta"));
  const state = element("span", status, "state");
  state.dataset.state = status;
  top.append(element("strong", "Pedido #" + (item.id ?? "—")), name, state, dates);
  card.append(top);
  const details = document.createElement(role() === "gestor" ? "div" : "details");
  details.className = "request-detail";
  if (details.tagName === "DETAILS") details.append(element("summary", "Ver motivo do pedido"));
  else details.append(element("strong", "Motivo do pedido"));
  details.append(element("p", item.motivoPedido));
  if (item.motivoPedido) card.append(details);
  if (item.justificacao) {
    const note = element("div", "", "decision-note");
    note.append(element("strong", status === "Rejeitado" ? "Motivo da rejeição" : "Justificação da decisão"), element("p", item.justificacao));
    card.append(note);
  }
  if (readOnly) return card;
  const actions = element("div", "", "actions");
  if (role() === "gestor" && item.id && status === "Pendente") {
    actions.append(control("Aprovar", () => confirmAction(card, actions, item, "validar"), true),
      control("Rejeitar", () => confirmAction(card, actions, item, "recusar")));
    actions.lastChild.className = "btn btn-outline-danger";
  }
  if (role() === "it" && item.id && status === "Aprovado") {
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
  const titles = { validar: "Confirmar aprovação", recusar: "Confirmar rejeição", concluir: "Confirmar atribuição simulada" };
  const submit = element("button", titles[action], isRefusal ? "btn btn-danger" : "btn btn-primary");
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
    const label = element("label", "Justificação da rejeição");
    label.htmlFor = reason.id;
    form.append(label, reason);
  }
  form.append(buttons);
  card.append(form);
  form.addEventListener("keydown", event => {
    if (event.key === "Escape" && !byId("desk").inert) {
      event.preventDefault();
      cancel.click();
    }
  });
  (isRefusal ? reason : submit).focus();
  form.onsubmit = async event => {
    event.preventDefault();
    if (isRefusal && !reason.value.trim()) {
      localError(form, "Indique a justificação da rejeição.");
      reason.focus();
      return;
    }
    const desk = byId("desk");
    desk.inert = true;
    submit.textContent = "A registar…";
    message("A registar a decisão…");
    try {
      const updated = await api("pedidos/" + encodeURIComponent(item.id) + "/" + action, "PATCH",
        isRefusal ? { justificacao: reason.value.trim() } : undefined);
      const labels = { validar: "Aprovado", recusar: "Rejeitado", concluir: "Concluído" };
      rememberRequests([{ ...item, justificacao: updated?.justificacao ?? (isRefusal ? reason.value.trim() : null),
        completedAt: updated?.completedAt, estado: { nome: labels[action] } }]);
      const states = { validar: "aprovado", recusar: "rejeitado", concluir: "concluído" };
      desk.inert = false;
      await renderDesk("Pedido #" + item.id + " " + states[action] + ".");
    } catch (error) {
      desk.inert = false;
      if (error.status === 409 || error.status === 404) {
        await renderDesk(error.message);
      } else {
        submit.textContent = titles[action];
        localError(form, error.message);
        submit.focus();
      }
    }
  };
}

function addRequestSearch() {
  const content = byId("content");
  const cards = Array.from(content.querySelectorAll("article"));
  const search = element("input", "", "form-control");
  search.id = "request-search";
  search.type = "search";
  search.placeholder = "Número, aplicação ou estado";
  const label = element("label", "Procurar pedidos");
  label.htmlFor = search.id;
  const count = element("span", "", "meta");
  count.setAttribute("role", "status");
  const filter = element("div", "", "request-filter");
  filter.append(label, search, count);
  content.prepend(filter);
  function normalize(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }
  function update() {
    const term = normalize(search.value.trim());
    let visible = 0;
    for (const card of cards) {
      card.hidden = !normalize(card.querySelector(".request-summary").textContent).includes(term);
      if (!card.hidden) visible++;
    }
    count.textContent = visible === 0 ? "Sem resultados. Altere a pesquisa." : visible + (visible === 1 ? " pedido" : " pedidos");
  }
  search.addEventListener("input", update);
  update();
}

function rememberRequests(rows) {
  const key = userKey("observed-" + role());
  const byId = new Map((read(key) || []).map(row => [String(row.id), row]));
  for (const row of rows) {
    if (row?.id) byId.set(String(row.id), row);
  }
  // A local storage limit must not turn a successful API decision into an error.
  try { save(key, [...byId.values()]); }
  catch { message("O navegador não conseguiu guardar o histórico desta sessão.", true); }
}

const viewLinks = {
  gestor: { pedidos: headings.gestor, historico: "Histórico da equipa" },
  it: { pedidos: headings.it, historico: "Acessos por colaborador", aplicacoes: "Aplicações" },
  administrador: { aplicacoes: "Aplicações", pedidos: "Apagar pedido" }
};

function renderViews(active) {
  const views = byId("views");
  views.replaceChildren();
  const links = viewLinks[role()];
  views.hidden = !links;
  if (views.hidden) return;
  for (const [view, title] of Object.entries(links)) {
    const link = element("a", title);
    link.href = "#" + view;
    if (view === active) link.setAttribute("aria-current", "page");
    views.append(link);
  }
  return links[active];
}

function renderHistory() {
  const manager = role() === "gestor";
  page(renderViews("historico"));
  const rows = read(userKey("observed-" + role())) || [];
  const content = byId("content");
  message(manager
    ? "Pedidos da sua equipa consultados neste separador desde a entrada. O estado apresentado é o último observado."
    : "Atribuições simuladas que confirmou neste separador desde a entrada. A API não disponibiliza o inventário global.");
  if (!rows.length) {
    content.append(element("p", manager ? "Ainda não consultou pedidos da equipa nesta sessão." : "Ainda não confirmou atribuições nesta sessão.", "surface empty-state"));
    return;
  }
  if (manager) {
    rows.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    content.append(...rows.map(row => requestCard(row, true)));
    if (rows.length > 1) addRequestSearch();
    return;
  }
  const people = new Map();
  for (const row of rows) {
    const person = row.colaborador;
    if (!person?.id || row.estado?.nome !== "Concluído") continue;
    const key = String(person.id);
    if (!people.has(key)) people.set(key, { name: person.nome, apps: new Map() });
    for (const app of applications(row)) {
      if (app.id && app.nome) people.get(key).apps.set(String(app.id), app.nome);
    }
  }
  for (const person of [...people.values()].sort((a,b) => String(a.name).localeCompare(String(b.name), "pt"))) {
    const card = element("article", "", "request");
    const list = element("ul", "", "mb-0");
    const names = [...person.apps.values()].sort((a,b) => a.localeCompare(b, "pt"));
    for (const name of names) list.append(element("li", name));
    card.append(element("h2", person.name || "Pessoa indisponível"), list);
    content.append(card);
  }
}

async function renderDesk(feedback = "") {
  renderViews("pedidos");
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
  const create = control("Novo pedido", () => navigate("novo"), true);
  message(feedback || "A carregar pedidos…");
  try {
    const { data } = await listRequests();
    if (current !== screen) return;
    reconcile(data);
    if (role() === "gestor") rememberRequests(data);
    byId("content").replaceChildren(...data.map(item => requestCard(item)));
    if (!data.length) {
      const empty = { colaborador: "Ainda não submeteu pedidos.", gestor: "Não tem pedidos pendentes para decidir.", it: "Não há pedidos aprovados a aguardar conclusão." };
      byId("content").append(element("p", empty[role()], "surface empty-state"));
    } else if (data.length > 1) {
      addRequestSearch();
    }
    message(feedback);
    if (role() === "colaborador") {
      if (read(userKey("pending"))) {
        message("Há uma submissão por confirmar. Atualize a lista antes de voltar a submeter.");
      } else {
        const { data: catalog } = await api("aplicacoes");
        if (screen === current && availableApps(catalog, data).length) byId("commands").append(create);
      }
    }
  } catch (error) {
    if (current === screen) message([feedback, error.message].filter(Boolean).join(" "), true);
  }
}

async function showCatalog(feedback = "") {
  const current = page(renderViews("aplicacoes"));
  const content = byId("content");
  byId("commands").append(control("Atualizar", () => showCatalog()));
  message(feedback || "A carregar o catálogo…");
  try {
    const { data } = await api("aplicacoes");
    if (current !== screen) return;
    const template = byId("catalog-form").content.cloneNode(true);
    const form = template.querySelector("form");
    const panel = template.querySelector("details");
    content.append(template);
    if (!data.length) content.append(element("p", "O catálogo ainda não tem aplicações ativas.", "surface empty-state"));

    async function change(method, path, body, target, success) {
      if (content.inert) return;
      content.inert = true;
      byId("commands").inert = true;
      target.querySelector(".local-error")?.remove();
      message(method === "POST" ? "A criar aplicação…" : "A desativar aplicação…");
      try {
        await api(path, method, { ...body, colaboradorId: String(account.id) });
      } catch (error) {
        if (screen === current) {
          message("");
          localError(target, error.status ? error.message : "Não foi possível confirmar a operação. Atualize o catálogo antes de repetir.");
        }
        return;
      } finally {
        if (screen === current) content.inert = byId("commands").inert = false;
      }
      if (current === screen) await showCatalog(success);
    }

    form.onsubmit = event => {
      event.preventDefault();
      const nome = form.elements.nome.value.trim();
      const descricao = form.elements.descricao.value.trim();
      if (!nome || !descricao) {
        localError(form, "Preencha o nome e a descrição da aplicação.");
        form.elements[nome ? "descricao" : "nome"].focus();
        return;
      }
      change("POST", "aplicacoes", { nome, descricao }, form, "Aplicação criada: " + nome + ".");
    };
    for (const app of data) {
      const card = element("article", "", "request");
      const deactivate = control("Desativar", () => {
        if (!window.confirm("Desativar “" + app.nome + "”? Esta aplicação deixará de estar disponível para novos pedidos.")) return;
        change("DELETE", "aplicacoes/" + encodeURIComponent(app.id), {}, card, "Aplicação desativada: " + app.nome + ".");
      });
      deactivate.className = "btn btn-outline-danger";
      card.append(element("h2", app.nome), element("p", app.descricao), deactivate);
      content.append(card);
    }
    if (!data.length) panel.open = true;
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
  const submit = element("button", "Consultar antes de apagar", "btn btn-outline-danger mt-3");
  const hint = element("p", "Confirme a pessoa e as aplicações antes de apagar. A eliminação é definitiva.", "field-hint");
  hint.id = "delete-hint";
  input.setAttribute("aria-describedby", hint.id);
  form.append(label, input, hint, submit);
  byId("content").append(form);
  form.onsubmit = async event => {
    event.preventDefault();
    const id = input.value;

    input.disabled = submit.disabled = true;
    message("A consultar os dados do pedido…");
    try {
      form.querySelector(".local-error")?.remove();
      const { data } = await listRequests();
      const item = data.find(row => String(row?.id) === id);
      const apps = applications(item);
      if (!item?.colaborador?.nome || !apps.length || apps.some(app => !app.nome)) {
        throw new Error("Dados insuficientes para confirmar a pessoa e as aplicações deste pedido.");
      }
      message("");
      if (!window.confirm("Apagar definitivamente o pedido #" + id + "?\n" + item.colaborador.nome + "\n" + apps.map(app => app.nome).join(", "))) return;
      await api("pedidos/" + encodeURIComponent(id), "DELETE", { colaboradorId: String(account.id) });
      form.reset();
      message("Pedido #" + id + " apagado.");
    } catch (error) {
      message("");
      localError(form, error.status === 403 ? "A API não permite ao administrador consultar os dados necessários para confirmar este pedido." : error.message);
    } finally {
      input.disabled = submit.disabled = false;
      input.focus();
    }
  };
}

function listRequests() {
  return api("pedidos?colaboradorId=" + encodeURIComponent(account.id));
}

function availableApps(catalog, rows) {
  const used = new Set(rows.filter(row => row && row.estado?.nome !== "Rejeitado")
    .flatMap(row => applications(row).map(app => String(app.id))));
  return catalog.filter(app => app?.id && !used.has(String(app.id)));
}

function reconcile(rows) {
  const pending = read(userKey("pending"));
  if (!pending) return;
  const found = rows.some(row => row?.motivoPedido === pending.reason &&
    !pending.previous.includes(String(row.id)) &&
    applications(row).length === pending.ids.length &&
    applications(row).every(app => pending.ids.includes(String(app.id))));
  if (found) {
    save(userKey("pending"), null);
    save(userKey("draft"), null);
  }
}

async function newRequest() {
  const current = page("Novo pedido");
  const back = control("Voltar aos pedidos", () => navigate("pedidos"));
  byId("commands").append(back);
  message("A carregar aplicações…");
  try {
    const [{ data: catalog }, { data: rows }] = await Promise.all([api("aplicacoes"), listRequests()]);
    if (current !== screen) return;
    reconcile(rows);
    const pending = read(userKey("pending"));
    const data = availableApps(catalog, rows);
    if (pending) {
      message("Há uma submissão por confirmar. Consulte os pedidos e atualize antes de voltar a submeter. Se continuar em falta, contacte a equipa.");
      return;
    }
    if (!data.length) {
      message("Não existem aplicações disponíveis para um novo pedido.");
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
    const draftHint = element("p", "O rascunho fica guardado neste separador até submeter ou sair.", "field-hint");
    form.append(apps, label, reason, counter, reasonError, draftHint, submit);
    const draft = read(userKey("draft")) || { ids: [], reason: "" };
    reason.value = draft.reason;
    for (const check of apps.querySelectorAll("input")) check.checked = draft.ids.includes(check.value);
    reason.oninput();
    apps.onchange();
    form.oninput = () => save(userKey("draft"), { ids: new FormData(form).getAll("aplicacao"), reason: reason.value });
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
      if (sending || read(userKey("pending"))) return;
      sending = true;
      save(userKey("pending"), { ids, reason: reason.value.trim(), previous: rows.filter(Boolean).map(row => String(row.id)) });
      back.disabled = submit.disabled = reason.disabled = apps.disabled = byId("logout").disabled = true;
      submit.textContent = "A submeter…";
      message("A submeter pedido…");
      try {
        const created = await api("pedidos", "POST", {
          colaboradorId: String(account.id), motivoPedido: reason.value.trim(), aplicacaoIds: ids
        });
        save(userKey("pending"), null);
        save(userKey("draft"), null);
        history.replaceState(null, "", "#pedidos");
        await renderDesk("Pedido #" + created.id + " submetido.");
      } catch (error) {
        if (error.status >= 400 && error.status < 500) save(userKey("pending"), null);
        message("");
        localError(form, error.message + (read(userKey("pending")) ? " Volte aos pedidos para confirmar a submissão." : ""));
      } finally {
        sending = false;
        submit.textContent = "Submeter pedido";
        if (current === screen && location.hash !== "#novo") route();
        back.disabled = byId("logout").disabled = false;
        submit.disabled = reason.disabled = apps.disabled = Boolean(read(userKey("pending")));
      }
    };
  } catch (error) {
    if (current === screen) {
      message(error.message, true);
      byId("commands").append(control("Tentar novamente", newRequest));
    }
  }
}

byId("reveal").addEventListener("click", event => {
  const visible = byId("password").type === "password";
  byId("password").type = visible ? "text" : "password";
  event.currentTarget.setAttribute("aria-pressed", String(visible));
  event.currentTarget.textContent = visible ? "Ocultar" : "Mostrar";
});

byId("login").addEventListener("submit", async event => {
  event.preventDefault();
  const button = event.currentTarget.querySelector(".btn-primary");
  button.disabled = true;
  message("A verificar as credenciais…");
  try {
    byId("login").querySelector(".local-error")?.remove();
    const result = await api("auth/login", "POST", {
      username: byId("username").value.trim().toLowerCase(), password: byId("password").value
    });
    account = { id: result.data.id, nome: result.data.nome, role: { nome: result.data.role.nome } };
    save("account", account);
    byId("password").value = "";
    enter();
  } catch (error) {
    message("");
    localError(byId("login"), error.message);
  } finally {
    button.disabled = false;
  }
});

function navigate(view) {
  if (!sending) location.hash = view;
}

function route() {
  if (!account || sending) return;
  if (location.hash === "#novo" && role() === "colaborador") newRequest();
  else if (location.hash === "#aplicacoes" && viewLinks[role()]?.aplicacoes) showCatalog();
  else if (location.hash === "#historico" && ["gestor", "it"].includes(role())) renderHistory();
  else renderDesk();
}

function enter() {
  byId("identity").textContent = account.nome + " · " + (role() === "it" ? "TI" : account.role.nome);
  byId("entry").hidden = true;
  byId("desk").hidden = byId("logout").hidden = false;
  message("");
  if (!location.hash) location.replace("#pedidos");
  else route();
}

window.addEventListener("hashchange", route);
byId("logout").addEventListener("click", () => {
  save(userKey("draft"), null);
  save(userKey("observed-" + role()), null);
  save("account", null);
  location.reload();
});
if (account?.id && account.role?.nome) enter();
