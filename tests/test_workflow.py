import shutil
import sqlite3
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path
from threading import Barrier
from time import perf_counter

from accessflow.db import DEMO_PASSWORD, connect
from accessflow.workflow import RuleError, Workflow, history


class WorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.base.cleanup)
        cls.template = Path(cls.base.name) / "seed.db"
        with closing(connect(cls.template)) as db:
            flow = Workflow(db)
            cls.ana, cls.rui, cls.ines, cls.admin, cls.leo, cls.sofia = [
                flow.login(name, DEMO_PASSWORD) for name in ("ana", "rui", "ines", "admin", "leo", "sofia")]
            cls.apps = {row["name"]: row["id"] for row in flow.catalog(cls.ana)}

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / "test.db"
        shutil.copyfile(self.template, self.path)
        self.db = connect(self.path)
        self.addCleanup(self.db.close)
        self.flow = Workflow(self.db)

    def new(self, owner=None, reason="Preparar o relatório."):
        return self.flow.submit(owner or self.ana, self.apps["Atlas BI"], "Leitura", reason)

    def test_login_by_name_or_email_and_inactive_account(self):
        self.assertEqual(self.flow.login(" ANA@example.test ", DEMO_PASSWORD), self.ana)
        with self.assertRaises(RuleError):
            self.flow.login("ana", "errada")
        self.flow.set_active(self.admin, "Conta", self.ana, False)
        with self.assertRaises(RuleError):
            self.flow.login("ana", DEMO_PASSWORD)
        with self.assertRaises(RuleError):
            self.new()

    def test_approval_completion_audit_persists_after_reopen(self):
        number = self.new()
        self.flow.decide(self.rui, number, "Aprovado")
        self.assertEqual([r["id"] for r in self.flow.requests(self.ines, "Aprovado")], [number])
        self.flow.complete(self.ines, number)
        with closing(connect(self.path)) as other:
            row = Workflow(other).detail(self.ana, number)
            self.assertEqual(row["status"], "Concluído")
            self.assertEqual([(s, a) for s, a, _ in history(row)],
                             [("Submetido", "Ana Silva"), ("Aprovado", "Rui Costa"), ("Concluído", "Inês Rocha")])
            self.assertTrue(all(len(t) == 19 for _, _, t in history(row)))
            self.assertEqual(other.execute("PRAGMA foreign_key_check").fetchall(), [])

    def test_rejection_requires_reason_and_ends_the_request(self):
        number = self.new()
        for reason in (" ", "x" * 501):
            with self.assertRaises(RuleError):
                self.flow.decide(self.rui, number, "Rejeitado", reason)
        self.assertEqual(self.flow.detail(self.ana, number)["status"], "Pendente")
        self.flow.decide(self.rui, number, "Rejeitado", "Basta Leitura.")
        row = self.flow.detail(self.ana, number)
        self.assertEqual(row["rejection_reason"], "Basta Leitura.")
        self.assertEqual([s for s, _, _ in history(row)], ["Submetido", "Rejeitado"])
        self.assertEqual(self.flow.requests(self.ines), [])
        with self.assertRaises(RuleError):
            self.flow.decide(self.rui, number, "Aprovado")
        with self.assertRaises(RuleError):
            self.flow.complete(self.ines, number)
        self.assertNotEqual(number, self.new())

    def test_scoped_reads_and_role_checks(self):
        own, other = self.new(), self.new(self.leo)
        self.assertEqual([r["id"] for r in self.flow.requests(self.rui)], [own])
        self.assertEqual([r["id"] for r in self.flow.requests(self.ana)], [own])
        for actor in (self.ana, self.rui, self.ines, self.admin):
            with self.assertRaises(RuleError):
                self.flow.detail(actor, other)
        with self.assertRaises(RuleError):
            self.flow.decide(self.sofia, own, "Aprovado")
        for actor in (self.ana, self.ines, self.admin):
            with self.assertRaises(RuleError):
                self.flow.decide(actor, own, "Aprovado")
        with self.assertRaises(RuleError):
            self.flow.complete(self.ines, own)
        self.flow.decide(self.rui, own, "Aprovado")
        with self.assertRaises(RuleError):
            self.flow.complete(self.rui, own)
        self.flow.complete(self.ines, own)
        with self.assertRaises(RuleError):
            self.flow.complete(self.ines, own)

    def test_inactive_application_and_access_type_validation(self):
        with self.assertRaises(RuleError):
            self.flow.submit(self.ana, self.apps["Atlas BI"], "Administração", "Teste")
        for reason in ("", " ", "x" * 501):
            with self.assertRaises(RuleError):
                self.new(reason=reason)
        number = self.new(reason="x" * 500)
        self.flow.set_active(self.admin, "Aplicação", self.apps["Atlas BI"], False)
        self.assertNotIn("Atlas BI", [a["name"] for a in self.flow.catalog(self.ana)])
        with self.assertRaises(RuleError):
            self.new()
        self.assertEqual(self.flow.detail(self.ana, number)["app_name"], "Atlas BI")

    def test_admin_can_create_user_and_catalog_entry(self):
        portal = self.flow.create_application(self.admin, "Portal", ["Leitura"])
        sara = self.flow.create_account(self.admin, "sara", "sara@example.test", "Sara", "Teste-local", "Colaborador", self.rui)
        self.assertEqual(self.flow.login("sara", "Teste-local"), sara)
        number = self.flow.submit(sara, portal, "Leitura", "Consultar.")
        self.assertEqual(self.flow.detail(self.rui, number)["owner_name"], "Sara")
        with self.assertRaises(RuleError):
            self.flow.create_account(self.admin, "SARA", "s2@example.test", "Sara", "Teste", "TI")
        with self.assertRaises(RuleError):
            self.flow.create_application(self.admin, "PORTAL", ["Edição"])
        for actor in (self.ana, self.rui, self.ines):
            with self.assertRaises(RuleError):
                self.flow.create_application(actor, "Outra", ["Leitura"])
        with self.assertRaises(RuleError):
            self.flow.set_active(self.admin, "Conta", self.admin, False)

    def test_disabled_manager_and_inactive_account(self):
        with self.assertRaises(RuleError):
            self.flow.set_active(self.admin, "Conta", self.rui, False)
        number = self.new()
        self.flow.set_active(self.admin, "Conta", self.ana, False)
        with self.assertRaises(RuleError):
            self.flow.set_active(self.admin, "Conta", self.rui, False)
        self.flow.decide(self.rui, number, "Rejeitado", "Conta desativada.")
        self.flow.set_active(self.admin, "Conta", self.rui, False)
        with self.assertRaises(RuleError):
            self.flow.set_active(self.admin, "Conta", self.ana, True)
        with self.assertRaises(RuleError):
            self.flow.create_account(self.admin, "user", "user@example.test", "User", "Pass", "Colaborador", self.rui)

    def test_submission_is_atomic(self):
        self.db.execute("""CREATE TRIGGER simulate_failure BEFORE INSERT ON request_application
                          BEGIN SELECT RAISE(ABORT, 'falha de teste'); END""")
        with self.assertRaises(sqlite3.IntegrityError):
            self.new()
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM access_request").fetchone()[0], 0)

    def test_two_decisions_on_same_request(self):
        number = self.new()
        gate = Barrier(2)

        def attempt(state):
            with closing(connect(self.path)) as db:
                worker = Workflow(db)
                gate.wait(timeout=5)
                try:
                    worker.decide(self.rui, number, state, "Teste.")
                    return True
                except RuleError:
                    return False

        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(attempt, ["Aprovado", "Rejeitado"]))
        self.assertCountEqual(results, [True, False])
        self.assertEqual(len(history(self.flow.detail(self.ana, number))), 2)

    def test_list_budget_for_100_requests(self):
        for _ in range(100):
            self.new()
        start = perf_counter()
        self.assertEqual(len(self.flow.requests(self.rui)), 100)
        self.assertLess(perf_counter() - start, 3.0)


if __name__ == "__main__":
    unittest.main()
