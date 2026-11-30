"""Interface de desktop do AccessFlow (Tk/ttk)."""

import sqlite3
import tkinter as tk
from tkinter import font, ttk

from .db import ACCESS_TYPES, ROLES, STATES
from .workflow import RuleError, history

NAVY = "#19294b"
INK = "#172740"
BLUE = "#254bba"
PALE = "#eef2fa"
WHITE = "#ffffff"
MUTED = "#465a72"
RED = "#992d36"


def label(parent, text, style="TLabel", **options):
    return ttk.Label(parent, text=text, style=style, **options)


def button(parent, text, command, primary=False):
    return ttk.Button(parent, text=text, command=command, style="Primary.TButton" if primary else "TButton")


def show_error(variable, exc):
    if isinstance(exc, sqlite3.OperationalError):
        variable.set("A base de dados está indisponível. Verifica o ficheiro e volta a tentar.")
    else:
        variable.set(str(exc))


class Desktop:
    def __init__(self, root, workflow):
        self.root, self.flow = root, workflow
        self.actor_id = None
        root.title("AccessFlow · Pedidos de acesso")
        root.geometry("1080x680")
        root.minsize(810, 545)
        families = set(font.families(root))
        self.family = next((f for f in ("Segoe UI", "Inter", "Noto Sans", "DejaVu Sans") if f in families), "Arial")
        self.style = ttk.Style(root)
        self.style.theme_use("clam")
        self.style.configure(".", font=(self.family, 10), background=WHITE, foreground=INK)
        self.style.configure("TFrame", background=WHITE)
        self.style.configure("Title.TLabel", font=(self.family, 23, "bold"))
        self.style.configure("Head.TLabel", font=(self.family, 13, "bold"))
        self.style.configure("Field.TLabel", font=(self.family, 10, "bold"))
        self.style.configure("Hint.TLabel", foreground=MUTED)
        self.style.configure("Error.TLabel", foreground=RED)
        self.style.configure("TButton", padding=(11, 7), background=PALE, borderwidth=0)
        self.style.map("TButton", background=[("active", "#dfe7f5")])
        self.style.configure("Primary.TButton", background=BLUE, foreground=WHITE)
        self.style.map("Primary.TButton", background=[("active", "#173992"), ("disabled", "#aab5cb")])
        self.style.configure("TEntry", padding=6)
        self.style.configure("TCombobox", padding=5)
        self.style.map("TCombobox", fieldbackground=[("readonly", WHITE)])
        self.style.configure("Treeview", rowheight=34, background=WHITE, fieldbackground=WHITE, borderwidth=0)
        self.style.map("Treeview", background=[("selected", "#dce7ff")], foreground=[("selected", INK)])
        self.style.configure("Treeview.Heading", font=(self.family, 10, "bold"), background=PALE, padding=(4, 8))
        self.shell = ttk.Frame(root)
        self.shell.pack(fill="both", expand=True)
        self.login_screen()

    def clear(self):
        for child in self.shell.winfo_children():
            child.destroy()

    def login_screen(self):
        self.actor_id = None
        self.clear()
        outer = ttk.Frame(self.shell)
        outer.pack(fill="both", expand=True)
        outer.columnconfigure(0, weight=4, uniform="parts")
        outer.columnconfigure(1, weight=5, uniform="parts")
        outer.rowconfigure(0, weight=1)

        side = tk.Frame(outer, background=NAVY)
        side.grid(row=0, column=0, sticky="nsew")
        tk.Label(side, text="AccessFlow", font=(self.family, 26, "bold"), fg=WHITE, bg=NAVY).pack(
            anchor="w", padx=36, pady=(42, 0))
        tk.Label(side, text="Gestão de pedidos\nde acesso", font=(self.family, 21), justify="left",
                 fg="#d7e4ff", bg=NAVY).pack(anchor="w", padx=36, pady=18)

        form = ttk.Frame(outer, padding=(30, 18))
        form.grid(row=0, column=1, sticky="ew")
        label(form, "Iniciar sessão", "Title.TLabel").pack(anchor="w", pady=(0, 20))
        self.identifier = self.text_entry(form, "Utilizador ou email")
        self.password = self.text_entry(form, "Palavra-passe", secret=True)
        self.login_error = tk.StringVar()
        ttk.Label(form, textvariable=self.login_error, style="Error.TLabel", wraplength=340).pack(anchor="w")
        button(form, "Entrar", self.sign_in, True).pack(anchor="w", pady=(8, 0))
        self.identifier.bind("<Return>", lambda _: self.password.focus_set())
        self.password.bind("<Return>", lambda _: self.sign_in())
        self.identifier.focus_set()

    @staticmethod
    def text_entry(parent, caption, secret=False):
        label(parent, caption, "Field.TLabel").pack(anchor="w", pady=(8, 3))
        entry = ttk.Entry(parent, show="*" if secret else "")
        entry.pack(fill="x", pady=(0, 6))
        return entry

    def sign_in(self):
        try:
            self.actor_id = self.flow.login(self.identifier.get(), self.password.get())
            self.dashboard()
        except (RuleError, sqlite3.OperationalError) as error:
            show_error(self.login_error, error)

    def dashboard(self, focus_id=None, notice=""):
        actor = self.flow.actor(self.actor_id)
        self.clear()
        bar = tk.Frame(self.shell, bg=NAVY, padx=22, pady=9)
        bar.pack(fill="x")
        tk.Label(bar, text="AccessFlow", bg=NAVY, fg=WHITE, font=(self.family, 16, "bold")).pack(side="left")
        button(bar, "Terminar sessão", self.login_screen).pack(side="right")
        tk.Label(bar, text=f"{actor['name']}  ·  {actor['role']}", bg=NAVY, fg=WHITE,
                 font=(self.family, 10)).pack(side="right", padx=15)
        body = ttk.Frame(self.shell, padding=(22, 14, 22, 10))
        body.pack(fill="both", expand=True)
        titles = {"Colaborador": "Os meus pedidos", "Gestor": "Pedidos da equipa", "TI": "Atribuição de acessos",
                  "Admin": "Contas e aplicações"}
        top = ttk.Frame(body)
        top.pack(fill="x")
        label(top, titles[actor["role"]], "Title.TLabel").pack(side="left")
        self.notice = tk.StringVar(value=notice)
        ttk.Label(body, textvariable=self.notice, style="Hint.TLabel", wraplength=730).pack(anchor="w", pady=(3, 8))
        if actor["role"] == "Admin":
            self.admin_view(body)
            return
        if actor["role"] == "Colaborador":
            button(top, "Novo pedido", self.new_request, True).pack(side="right")
        role = actor["role"]
        self.role = role
        filters = ttk.Frame(body)
        filters.pack(fill="x", pady=(0, 13))
        label(filters, "Estado", "Field.TLabel").pack(side="left", padx=(0, 8))
        states = ("Aprovado", "Concluído") if role == "TI" else STATES
        self.filter = ttk.Combobox(filters, values=("Todos", *states), width=15, state="readonly")
        self.filter.current(0)
        self.filter.pack(side="left")
        self.filter.bind("<<ComboboxSelected>>", lambda _: self.refresh())
        button(filters, "Atualizar", self.refresh).pack(side="left", padx=8)
        panels = ttk.Frame(body)
        panels.pack(fill="both", expand=True)
        panels.columnconfigure(0, weight=3)
        panels.columnconfigure(1, weight=2)
        panels.rowconfigure(0, weight=1)
        left = ttk.Frame(panels)
        left.grid(row=0, column=0, sticky="nsew", padx=(0, 16))
        self.table = self.make_table(left, (("id", "N.º", 48), ("app", "Aplicação", 144),
                                            ("type", "Acesso", 98), ("status", "Estado", 96)))
        self.table.bind("<<TreeviewSelect>>", lambda _: self.show_detail())
        right = ttk.Frame(panels, padding=(12, 0, 0, 0))
        right.grid(row=0, column=1, sticky="nsew")
        label(right, "Detalhe e histórico", "Head.TLabel").pack(anchor="w", pady=(0, 7))
        text_frame = ttk.Frame(right)
        text_frame.pack(fill="both", expand=True)
        self.info = tk.Text(text_frame, width=26, height=8, wrap="word", relief="flat", background=PALE,
                            foreground=INK, font=(self.family, 10), padx=12, pady=9, state="disabled")
        scroll = ttk.Scrollbar(text_frame, orient="vertical", command=self.info.yview)
        self.info.configure(yscrollcommand=scroll.set)
        scroll.pack(side="right", fill="y")
        self.info.pack(fill="both", expand=True)
        self.info.tag_configure("head", font=(self.family, 12, "bold"), foreground=NAVY)
        self.info.tag_configure("field", font=(self.family, 10, "bold"), foreground=BLUE, spacing1=9)
        self.info.tag_configure("time", foreground=MUTED)
        self.actions = ttk.Frame(right)
        self.actions.pack(fill="x", pady=(8, 0))
        self.refresh(focus_id)

    @staticmethod
    def make_table(parent, columns):
        tree = ttk.Treeview(parent, columns=[col[0] for col in columns], show="headings", selectmode="browse", height=8)
        scroll = ttk.Scrollbar(parent, orient="vertical", command=tree.yview)
        tree.configure(yscrollcommand=scroll.set)
        for key, heading, width in columns:
            tree.heading(key, text=heading, anchor="w")
            tree.column(key, width=width, minwidth=min(width, 44), anchor="w")
        scroll.pack(side="right", fill="y")
        tree.pack(fill="both", expand=True)
        return tree

    def refresh(self, focus_id=None):
        previous = self.table.selection()
        target = str(focus_id) if focus_id is not None else next(iter(previous), "")
        state = self.filter.get()
        try:
            rows = self.flow.requests(self.actor_id, None if state == "Todos" else state)
        except (RuleError, sqlite3.OperationalError) as error:
            self.login_screen()
            show_error(self.login_error, error)
            return
        self.table.delete(*self.table.get_children())
        for row in rows:
            self.table.insert("", "end", iid=str(row["id"]), values=(
                row["id"], row["app_name"], row["access_type"], row["status"]))
        if rows:
            target = target if target and self.table.exists(target) else str(rows[0]["id"])
            self.table.selection_set(target)
            self.table.see(target)
        self.show_detail()

    def show_detail(self):
        for child in self.actions.winfo_children():
            child.destroy()
        self.info.configure(state="normal")
        self.info.delete("1.0", "end")
        selected = self.table.selection()
        if not selected:
            self.info.insert("end", "Sem pedidos para apresentar.")
        else:
            request_id = int(selected[0])
            try:
                row = self.flow.detail(self.actor_id, request_id)
                self.info.insert("end", f"Pedido #{row['id']}  ·  {row['status']}\n", "head")
                self.info.insert("end", f"{row['app_name']}  ·  {row['access_type']}\n")
                self.info.insert("end", "Motivo do pedido\n", "field")
                self.info.insert("end", row["reason"] + "\n")
                if row["rejection_reason"]:
                    self.info.insert("end", "Justificação da rejeição\n", "field")
                    self.info.insert("end", row["rejection_reason"] + "\n")
                self.info.insert("end", "Histórico (UTC)\n", "field")
                for action, name, timestamp in history(row):
                    self.info.insert("end", f"{action} · {name}\n")
                    self.info.insert("end", f"{timestamp}\n", "time")
                if self.role == "Gestor" and row["status"] == "Pendente":
                    button(self.actions, "Aprovar", lambda: self.change(request_id, "Aprovado"), True).pack(side="left")
                    button(self.actions, "Rejeitar", lambda: self.reject(request_id)).pack(side="left", padx=6)
                if self.role == "TI" and row["status"] == "Aprovado":
                    button(self.actions, "Concluir atribuição", lambda: self.change(request_id, "Concluído"), True).pack(side="left")
            except (RuleError, sqlite3.OperationalError) as error:
                show_error(self.notice, error)
        self.info.configure(state="disabled")

    def change(self, request_id, state):
        try:
            if state == "Concluído":
                self.flow.complete(self.actor_id, request_id)
            else:
                self.flow.decide(self.actor_id, request_id, state)
            self.notice.set(f"Pedido #{request_id} · {state}.")
        except (RuleError, sqlite3.OperationalError) as error:
            show_error(self.notice, error)
        self.refresh(request_id)

    def dialog(self, title):
        win = tk.Toplevel(self.root)
        win.title(title)
        win.transient(self.root)
        win.resizable(True, False)
        width = min(480, self.root.winfo_width() - 30)
        x = self.root.winfo_rootx() + (self.root.winfo_width() - width) // 2
        y = self.root.winfo_rooty() + 20
        win.geometry(f"{width}x1+{x}+{y}")
        content = ttk.Frame(win, padding=(22, 12))
        content.pack(fill="both", expand=True)
        label(content, title, "Head.TLabel").pack(anchor="w", pady=(0, 8))
        win.bind("<Escape>", lambda _: win.destroy())
        win.grab_set()
        win.focus_set()
        return win, content

    def footer(self, win, content, title, on_save):
        error = tk.StringVar()
        ttk.Label(content, textvariable=error, style="Error.TLabel", wraplength=420).pack(anchor="w", pady=(6, 2))
        controls = ttk.Frame(content)
        controls.pack(fill="x", pady=(4, 2))

        def save():
            try:
                message, focus_id = on_save()
            except (RuleError, sqlite3.OperationalError) as exc:
                show_error(error, exc)
                win.update_idletasks()
                win.geometry(f"{win.winfo_width()}x{content.winfo_reqheight()}")
                return
            win.destroy()
            self.dashboard(focus_id, message)

        button(controls, "Cancelar", win.destroy).pack(side="right")
        button(controls, title, save, True).pack(side="right", padx=6)
        win.update_idletasks()
        win.geometry(f"{win.winfo_width()}x{content.winfo_reqheight()}")

    def combo(self, content, caption, values):
        label(content, caption, "Field.TLabel").pack(anchor="w", pady=(7, 2))
        field = ttk.Combobox(content, values=values, state="readonly")
        field.pack(fill="x", pady=(0, 2))
        if values:
            field.current(0)
        return field

    def textarea(self, content, caption):
        label(content, caption, "Field.TLabel").pack(anchor="w", pady=(8, 3))
        field = tk.Text(content, height=4, width=28, wrap="word", relief="solid", borderwidth=1,
                        highlightthickness=0, font=(self.family, 10), padx=6, pady=5)
        field.pack(fill="x")
        return field

    def new_request(self):
        try:
            catalog = {row["name"]: row for row in self.flow.catalog(self.actor_id)}
        except (RuleError, sqlite3.OperationalError) as exc:
            show_error(self.notice, exc)
            return
        if not catalog:
            self.notice.set("O catálogo não tem aplicações ativas.")
            return
        win, content = self.dialog("Novo pedido de acesso")
        app = self.combo(content, "Aplicação", list(catalog))
        access = self.combo(content, "Tipo de acesso", catalog[app.get()]["access_types"].split(","))

        def change_app(_):
            access.configure(values=catalog[app.get()]["access_types"].split(","))
            access.current(0)

        app.bind("<<ComboboxSelected>>", change_app)
        reason = self.textarea(content, "Motivo do pedido (até 500 caracteres)")

        def save():
            number = self.flow.submit(self.actor_id, catalog[app.get()]["id"], access.get(), reason.get("1.0", "end-1c"))
            return f"Pedido #{number} submetido.", number

        self.footer(win, content, "Submeter", save)

    def reject(self, request_id):
        win, content = self.dialog(f"Rejeitar pedido #{request_id}")
        reason = self.textarea(content, "Justificação para o colaborador (até 500 caracteres)")

        def save():
            self.flow.decide(self.actor_id, request_id, "Rejeitado", reason.get("1.0", "end-1c"))
            return f"Pedido #{request_id} rejeitado.", request_id

        self.footer(win, content, "Confirmar rejeição", save)
        reason.focus_set()

    def admin_view(self, body):
        notebook = ttk.Notebook(body)
        notebook.pack(fill="both", expand=True)
        accounts = self.flow.accounts(self.actor_id)
        apps = self.flow.catalog(self.actor_id, include_inactive=True)
        for resource, title, rows in (("Conta", "Contas", accounts), ("Aplicação", "Aplicações", apps)):
            page = ttk.Frame(notebook, padding=10)
            notebook.add(page, text=title)
            tools = ttk.Frame(page)
            tools.pack(fill="x", pady=(0, 8))
            grid = ttk.Frame(page)
            grid.pack(fill="both", expand=True)
            if resource == "Conta":
                cols = (("u", "Utilizador", 90), ("n", "Nome", 155), ("r", "Perfil", 105),
                        ("m", "Gestor", 90), ("a", "Estado", 85))
                create = self.new_account
            else:
                cols = (("n", "Aplicação", 180), ("t", "Tipos de acesso", 230), ("a", "Estado", 85))
                create = self.new_application
            tree = self.make_table(grid, cols)
            for row in rows:
                fields = (row["login"], row["name"], row["role"], row["manager_login"] or "—") if resource == "Conta" else (
                    row["name"], row["access_types"].replace(",", ", "))
                tree.insert("", "end", iid=str(row["id"]), values=(*fields, "Ativa" if row["active"] else "Inativa"))
            button(tools, "Criar conta" if resource == "Conta" else "Criar aplicação", create, True).pack(side="left")
            button(tools, "Ativar / desativar", lambda r=resource, t=tree: self.toggle(r, t)).pack(side="left", padx=6)
        if getattr(self, "admin_tab", None) == "Aplicação":
            notebook.select(1)
        notebook.bind("<<NotebookTabChanged>>", lambda _: setattr(
            self, "admin_tab", "Aplicação" if notebook.index("current") == 1 else "Conta"))

    def toggle(self, resource, tree):
        selection = tree.selection()
        if not selection:
            self.notice.set("Seleciona um registo na lista.")
            return
        active = tree.item(selection[0], "values")[-1] != "Ativa"
        try:
            self.flow.set_active(self.actor_id, resource, int(selection[0]), active)
        except (RuleError, sqlite3.OperationalError) as exc:
            show_error(self.notice, exc)
            return
        self.dashboard(notice=f"{resource} {'ativada' if active else 'desativada'}.")

    def new_account(self):
        managers = {row["login"]: row["id"] for row in self.flow.accounts(self.actor_id)
                    if row["role"] == "Gestor" and row["active"]}
        win, content = self.dialog("Criar conta")
        name = self.text_entry(content, "Nome")
        login = self.text_entry(content, "Utilizador")
        email = self.text_entry(content, "Email")
        password = self.text_entry(content, "Palavra-passe", secret=True)
        role = self.combo(content, "Perfil", ROLES)
        manager = self.combo(content, "Gestor do colaborador", list(managers))
        role.bind("<<ComboboxSelected>>", lambda _: manager.configure(
            state="readonly" if role.get() == "Colaborador" else "disabled"))

        def save():
            self.flow.create_account(self.actor_id, login.get(), email.get(), name.get(), password.get(),
                                     role.get(), managers.get(manager.get()))
            return "Conta criada.", None

        self.footer(win, content, "Criar conta", save)

    def new_application(self):
        win, content = self.dialog("Criar aplicação")
        name = self.text_entry(content, "Nome da aplicação")
        label(content, "Tipos de acesso", "Field.TLabel").pack(anchor="w", pady=(8, 2))
        choices = {kind: tk.BooleanVar(value=kind == "Leitura") for kind in ACCESS_TYPES}
        for kind, option in choices.items():
            ttk.Checkbutton(content, text=kind, variable=option).pack(anchor="w")

        def save():
            self.flow.create_application(self.actor_id, name.get(), [k for k, v in choices.items() if v.get()])
            return "Aplicação criada.", None

        self.footer(win, content, "Criar aplicação", save)
