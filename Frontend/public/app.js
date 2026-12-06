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
  const response = await fetch("/api/" + path, options);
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

function renderDesk() {
  byId("heading").textContent = "Área de trabalho";
  byId("heading").focus();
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
