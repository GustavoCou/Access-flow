import tempfile
import unittest
from pathlib import Path
from time import perf_counter

from accessflow.db import DEMO_PASSWORD, connect
from accessflow.demo import ADMIN_REASON, READ_REASON, REFUSAL
from accessflow.workflow import Workflow

try:
    import tkinter as tk
    from tkinter import ttk
    from accessflow.ui import Desktop
except ImportError:
    tk = None


def descendants(parent, widget_type):
    found = []
    for child in parent.winfo_children():
        if isinstance(child, widget_type):
            found.append(child)
        found.extend(descendants(child, widget_type))
    return found


@unittest.skipIf(tk is None, "Tkinter indisponível")
class DesktopTests(unittest.TestCase):
    def setUp(self):
        try:
            self.root = tk.Tk()
        except tk.TclError:
            self.skipTest("A sessão não tem uma janela Tk disponível.")
        self.addCleanup(self.root.destroy)
        self.callback_errors = []
        self.root.report_callback_exception = lambda kind, error, trace: self.callback_errors.append(str(error))
        self.addCleanup(lambda: self.assertEqual(self.callback_errors, []))
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.db = connect(Path(folder.name) / "desktop.db")
        self.addCleanup(self.db.close)
        self.flow = Workflow(self.db)
        self.ui = Desktop(self.root, self.flow)
        self.root.update()

    def click(self, caption, parent=None):
        for item in descendants(parent if parent is not None else self.root, ttk.Button):
            if item.winfo_ismapped() and item.cget("text") == caption:
                item.invoke()
                self.root.update()
                return
        self.fail(f"Botão em falta: {caption}")

    def sign_in(self, login):
        if self.ui.actor_id is not None:
            self.click("Terminar sessão")
        self.ui.identifier.insert(0, login)
        self.ui.password.insert(0, DEMO_PASSWORD)
        self.click("Entrar")
        self.assertIsNotNone(self.ui.actor_id)

    def open_form(self, app, access_type, reason):
        self.click("Novo pedido")
        dialog = descendants(self.root, tk.Toplevel)[0]
        catalog, access = descendants(dialog, ttk.Combobox)
        catalog.set(app)
        catalog.event_generate("<<ComboboxSelected>>")
        self.root.update()
        access.set(access_type)
        descendants(dialog, tk.Text)[0].insert("1.0", reason)
        return dialog

    def select(self, number):
        self.ui.table.selection_set(str(number))
        self.root.update()

    def test_both_paths_through_the_windows(self):
        self.sign_in("ana")
        self.click("Submeter", self.open_form("Atlas BI", "Leitura", READ_REASON))
        self.click("Submeter", self.open_form("Nexo CRM", "Administração", ADMIN_REASON))
        self.assertEqual(len(self.ui.table.get_children()), 2)
        self.sign_in("sofia")
        self.assertEqual(self.ui.table.get_children(), ())
        self.sign_in("rui")
        self.select(1)
        self.click("Aprovar")
        self.select(2)
        self.click("Rejeitar")
        dialog = descendants(self.root, tk.Toplevel)[0]
        self.click("Confirmar rejeição", dialog)
        self.assertTrue(dialog.winfo_exists())
        self.assertIn("Pendente", self.ui.info.get("1.0", "end"))
        descendants(dialog, tk.Text)[0].insert("1.0", REFUSAL)
        self.click("Confirmar rejeição", dialog)
        self.sign_in("ines")
        self.assertEqual(self.ui.table.get_children(), ("1",))
        self.click("Concluir atribuição")
        self.sign_in("ana")
        self.assertIn(REFUSAL, self.ui.info.get("1.0", "end"))
        self.ui.filter.set("Concluído")
        self.ui.filter.event_generate("<<ComboboxSelected>>")
        self.root.update()
        self.assertEqual(self.ui.table.get_children(), ("1",))
        detail = self.ui.info.get("1.0", "end")
        for expected in ("Ana Silva", "Rui Costa", "Inês Rocha", "Concluído"):
            self.assertIn(expected, detail)

    def test_admin_windows_and_new_login(self):
        self.sign_in("admin")
        notebook = descendants(self.root, ttk.Notebook)[0]
        notebook.select(1)
        self.root.update()
        self.click("Criar aplicação")
        modal = descendants(self.root, tk.Toplevel)[0]
        descendants(modal, ttk.Entry)[0].insert(0, "Inventário")
        self.click("Criar aplicação", modal)
        notebook = descendants(self.root, ttk.Notebook)[0]
        notebook.select(0)
        self.root.update()
        self.click("Criar conta")
        modal = descendants(self.root, tk.Toplevel)[0]
        for widget, value in zip(descendants(modal, ttk.Entry), ("Sara", "sara", "sara@example.test", DEMO_PASSWORD)):
            widget.insert(0, value)
        self.click("Criar conta", modal)
        self.sign_in("sara")
        self.click("Submeter", self.open_form("Inventário", "Leitura", "Consultar equipamento."))
        self.assertIn("Inventário", self.ui.info.get("1.0", "end"))

    def test_list_with_100_rows_in_window(self):
        self.sign_in("ana")
        app_id = self.flow.catalog(self.ui.actor_id)[0]["id"]
        for _ in range(100):
            self.flow.submit(self.ui.actor_id, app_id, "Leitura", "Teste de lista.")
        self.sign_in("rui")
        start = perf_counter()
        self.click("Atualizar")
        elapsed = perf_counter() - start
        self.assertEqual(len(self.ui.table.get_children()), 100)
        self.assertLess(elapsed, 3.0)


if __name__ == "__main__":
    unittest.main()
