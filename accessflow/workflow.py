"""Regras do protótipo. A interface e a demonstração usam as mesmas operações."""

import re
import sqlite3

from .db import ACCESS_TYPES, ROLES, password_matches, password_record, transaction


class RuleError(ValueError):
    """Mensagem que o utilizador pode corrigir através da interface."""


SELECT_REQUEST = """
    SELECT r.*, owner.name AS owner_name, owner.manager_id AS team_manager,
           a.name AS app_name, link.access_type,
           manager.name AS decision_author, tech.name AS completion_author
      FROM access_request AS r
      JOIN user_account AS owner ON owner.id = r.owner_id
      JOIN request_application AS link ON link.request_id = r.id
      JOIN application AS a ON a.id = link.application_id
      LEFT JOIN user_account AS manager ON manager.id = r.decided_by
      LEFT JOIN user_account AS tech ON tech.id = r.completed_by
"""


def history(row):
    events = [("Submetido", row["owner_name"], row["created_at"])]
    if row["decided_at"]:
        action = "Rejeitado" if row["status"] == "Rejeitado" else "Aprovado"
        events.append((action, row["decision_author"], row["decided_at"]))
    if row["completed_at"]:
        events.append(("Concluído", row["completion_author"], row["completed_at"]))
    return events


def required_reason(value, label):
    value = value.strip()
    if not 1 <= len(value) <= 500:
        raise RuleError(f"{label} deve ter entre 1 e 500 caracteres.")
    return value


class Workflow:
    def __init__(self, db):
        self.db = db

    def login(self, identifier, password):
        row = self.db.execute(
            "SELECT * FROM user_account WHERE active = 1 AND (login = ? OR email = ?)",
            (identifier.strip(), identifier.strip()),
        ).fetchone()
        if not row or not password_matches(password, row["password_hash"]):
            raise RuleError("Verifica as credenciais e se a conta está ativa.")
        return row["id"]

    def actor(self, actor_id, *roles):
        row = self.db.execute(
            "SELECT id, login, name, role, manager_id FROM user_account WHERE active = 1 AND id = ?",
            (actor_id,),
        ).fetchone()
        if not row or (roles and row["role"] not in roles):
            raise RuleError("A conta não tem permissão para esta operação.")
        return row

    def catalog(self, actor_id, *, include_inactive=False):
        roles = ("Admin",) if include_inactive else ROLES
        self.actor(actor_id, *roles)
        sql = "SELECT * FROM application"
        if not include_inactive:
            sql += " WHERE active = 1"
        return self.db.execute(sql + " ORDER BY name").fetchall()

    def submit(self, actor_id, app_id, access_type, reason):
        reason = required_reason(reason, "O motivo")
        with transaction(self.db):
            self.actor(actor_id, "Colaborador")
            app = self.db.execute("SELECT * FROM application WHERE id = ? AND active = 1", (app_id,)).fetchone()
            if not app or access_type not in app["access_types"].split(","):
                raise RuleError("Escolhe uma aplicação ativa e um tipo de acesso disponível.")
            cursor = self.db.execute("INSERT INTO access_request (owner_id, reason) VALUES (?, ?)", (actor_id, reason))
            request_id = cursor.lastrowid
            self.db.execute("INSERT INTO request_application VALUES (?, ?, ?)", (request_id, app_id, access_type))
        return request_id

    def _scope(self, actor_id):
        role = self.actor(actor_id, "Colaborador", "Gestor", "TI")["role"]
        if role == "Colaborador":
            return "r.owner_id = ?", [actor_id]
        if role == "Gestor":
            return "owner.manager_id = ?", [actor_id]
        return "r.status IN ('Aprovado', 'Concluído')", []

    def requests(self, actor_id, state=None):
        scope, params = self._scope(actor_id)
        if state:
            scope += " AND r.status = ?"
            params.append(state)
        return self.db.execute(SELECT_REQUEST + " WHERE " + scope + " ORDER BY r.id DESC", params).fetchall()

    def detail(self, actor_id, request_id):
        scope, params = self._scope(actor_id)
        row = self.db.execute(SELECT_REQUEST + " WHERE " + scope + " AND r.id = ?", [*params, request_id]).fetchone()
        if not row:
            raise RuleError("Pedido indisponível para esta conta.")
        return row

    def decide(self, actor_id, request_id, decision, reason=""):
        if decision not in ("Aprovado", "Rejeitado"):
            raise RuleError("Escolhe aprovar ou rejeitar o pedido.")
        justification = required_reason(reason, "A justificação") if decision == "Rejeitado" else None
        with transaction(self.db):
            self.actor(actor_id, "Gestor")
            row = self.detail(actor_id, request_id)
            if row["status"] != "Pendente":
                raise RuleError("Só podes decidir um pedido pendente.")
            self.db.execute(
                """UPDATE access_request SET status = ?, decided_by = ?, decided_at = CURRENT_TIMESTAMP,
                          rejection_reason = ? WHERE id = ?""",
                (decision, actor_id, justification, request_id),
            )

    def complete(self, actor_id, request_id):
        with transaction(self.db):
            self.actor(actor_id, "TI")
            row = self.detail(actor_id, request_id)
            if row["status"] != "Aprovado":
                raise RuleError("Só podes concluir um pedido aprovado.")
            self.db.execute(
                """UPDATE access_request SET status = 'Concluído', completed_by = ?,
                          completed_at = CURRENT_TIMESTAMP WHERE id = ?""", (actor_id, request_id),
            )

    def accounts(self, actor_id):
        self.actor(actor_id, "Admin")
        return self.db.execute(
            """SELECT u.id, u.login, u.email, u.name, u.role, u.active, m.login AS manager_login
               FROM user_account u LEFT JOIN user_account m ON m.id = u.manager_id ORDER BY u.login"""
        ).fetchall()

    def create_account(self, actor_id, login, email, name, password, role, manager_id=None):
        login, email, name = login.strip().lower(), email.strip().lower(), name.strip()
        with transaction(self.db):
            self.actor(actor_id, "Admin")
            if not re.fullmatch(r"[a-z0-9._-]{1,50}", login) or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
                raise RuleError("Indica um utilizador (letras a–z, algarismos, ponto, hífen ou _) e um email válido.")
            if not name or not password.strip() or role not in ROLES:
                raise RuleError("Preenche o nome, a palavra-passe e o perfil.")
            if role == "Colaborador":
                self.actor(manager_id, "Gestor")
            else:
                manager_id = None
            try:
                cursor = self.db.execute(
                    """INSERT INTO user_account (login, email, name, password_hash, role, manager_id)
                       VALUES (?, ?, ?, ?, ?, ?)""",
                    (login, email, name, password_record(password), role, manager_id),
                )
            except sqlite3.IntegrityError as error:
                raise RuleError("Já existe uma conta com esse utilizador ou email.") from error
        return cursor.lastrowid

    def create_application(self, actor_id, name, types):
        name = name.strip()
        with transaction(self.db):
            self.actor(actor_id, "Admin")
            if not name or not types or not set(types).issubset(ACCESS_TYPES):
                raise RuleError("Indica um nome e pelo menos um tipo de acesso válido.")
            enabled = ",".join(kind for kind in ACCESS_TYPES if kind in types)
            try:
                cursor = self.db.execute("INSERT INTO application (name, access_types) VALUES (?, ?)", (name, enabled))
            except sqlite3.IntegrityError as error:
                raise RuleError("Já existe uma aplicação com esse nome.") from error
        return cursor.lastrowid

    def set_active(self, actor_id, resource, item_id, active):
        with transaction(self.db):
            self.actor(actor_id, "Admin")
            if resource == "Conta":
                if item_id == actor_id and not active:
                    raise RuleError("A tua conta tem de permanecer ativa durante a sessão.")
                if not active and self.db.execute(
                    "SELECT 1 FROM user_account WHERE manager_id = ? AND active = 1", (item_id,)
                ).fetchone():
                    raise RuleError("Este gestor ainda tem colaboradores ativos.")
                if not active and self.db.execute(
                    """SELECT 1 FROM access_request r JOIN user_account u ON u.id = r.owner_id
                       WHERE u.manager_id = ? AND r.status = 'Pendente'""", (item_id,)
                ).fetchone():
                    raise RuleError("Este gestor ainda tem pedidos pendentes para decidir.")
                if active and self.db.execute(
                    """SELECT 1 FROM user_account u JOIN user_account m ON m.id = u.manager_id
                       WHERE u.id = ? AND m.active = 0""", (item_id,)
                ).fetchone():
                    raise RuleError("Ativa primeiro o gestor deste colaborador.")
                table = "user_account"
            elif resource == "Aplicação":
                table = "application"
            else:
                raise RuleError("Recurso desconhecido.")
            cursor = self.db.execute(f"UPDATE {table} SET active = ? WHERE id = ?", (int(bool(active)), item_id))
            if not cursor.rowcount:
                raise RuleError("O registo já não existe.")
