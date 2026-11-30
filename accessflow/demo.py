"""Demonstração repetível numa base descartável."""

from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

from .db import DEMO_PASSWORD, connect
from .workflow import RuleError, Workflow, history

READ_REASON = "Preciso de consultar o relatório semanal de vendas."
ADMIN_REASON = "Preciso de consultar as fichas dos clientes da minha carteira."
REFUSAL = "A consulta de fichas de cliente só exige Leitura. Submete um novo pedido com esse tipo de acesso."


def run():
    with TemporaryDirectory(prefix="accessflow-demo-") as folder, closing(connect(Path(folder) / "demo.db")) as db:
        flow = Workflow(db)
        ana, rui, ines, sofia = [flow.login(login, DEMO_PASSWORD) for login in ("ana", "rui", "ines", "sofia")]
        apps = {app["name"]: app["id"] for app in flow.catalog(ana)}
        first = flow.submit(ana, apps["Atlas BI"], "Leitura", READ_REASON)
        second = flow.submit(ana, apps["Nexo CRM"], "Administração", ADMIN_REASON)
        try:
            flow.decide(sofia, first, "Aprovado")
        except RuleError:
            print("Gestora de outra equipa impedida de decidir o pedido.")
        else:
            raise RuntimeError("Falhou a validação da equipa.")
        flow.decide(rui, first, "Aprovado")
        flow.complete(ines, first)
        try:
            flow.decide(rui, second, "Rejeitado", " ")
        except RuleError:
            print("Rejeição sem justificação impedida. O pedido continua pendente.")
        else:
            raise RuntimeError("Falhou a validação da justificação.")
        flow.decide(rui, second, "Rejeitado", REFUSAL)
        for number in (first, second):
            row = flow.detail(ana, number)
            print(f"\nPedido #{number} | {row['app_name']} | {row['access_type']} | {row['status']}")
            for action, author, when in history(row):
                print(f"  {when} UTC  {action:<10}  {author}")
            if row["rejection_reason"]:
                print("  " + row["rejection_reason"])
        print("\nDemonstração concluída numa base temporária.")
