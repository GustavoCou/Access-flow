import argparse
import sqlite3
from contextlib import closing
from pathlib import Path

from .db import DEFAULT_DB, connect


def main():
    parser = argparse.ArgumentParser(description="AccessFlow · Gestão de pedidos de acesso")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--db", type=Path, help="Ficheiro SQLite da aplicação de desktop")
    mode.add_argument("--demo", action="store_true", help="Executar os dois percursos numa base temporária")
    args = parser.parse_args()
    if args.demo:
        from .demo import run
        run()
        return
    try:
        import tkinter as tk
        from .ui import Desktop
    except ImportError:
        parser.exit(1, "O Python precisa de Tkinter para abrir a janela. Consulta o README ou usa --demo.\n")
    try:
        root = tk.Tk()
    except tk.TclError:
        parser.exit(1, "Não foi possível abrir a janela Tk. Usa uma sessão gráfica ou executa com --demo.\n")
    try:
        from .workflow import Workflow
        with closing(connect((args.db or DEFAULT_DB).expanduser())) as db:
            Desktop(root, Workflow(db))
            root.mainloop()
    except (sqlite3.Error, OSError) as exc:
        parser.exit(1, f"Não foi possível abrir a base de dados: {exc}\n")


if __name__ == "__main__":
    main()
