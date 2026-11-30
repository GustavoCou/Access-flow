"""SQLite, credenciais e dados fictícios para o primeiro arranque."""

import hashlib
import hmac
import secrets
import sqlite3
from contextlib import contextmanager
from pathlib import Path

ROLES = ("Colaborador", "Gestor", "TI", "Admin")
STATES = ("Pendente", "Aprovado", "Rejeitado", "Concluído")
ACCESS_TYPES = ("Leitura", "Edição", "Administração")
DEMO_PASSWORD = "Demo-Acesso1!"
DEFAULT_DB = Path.home() / ".accessflow" / "accessflow.db"


def password_record(password):
    salt = secrets.token_hex(16)
    rounds = 600_000
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), rounds)
    return f"{rounds}:{salt}:{digest.hex()}"


def password_matches(password, record):
    rounds, salt, expected = record.split(":")
    actual = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), int(rounds))
    return hmac.compare_digest(actual.hex(), expected)


@contextmanager
def transaction(db):
    """Reserve the write lock before reading a request's current state."""
    db.execute("BEGIN IMMEDIATE")
    try:
        yield
        db.commit()
    except BaseException:
        db.rollback()
        raise


def connect(path):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(path, isolation_level=None, timeout=5)
    try:
        db.row_factory = sqlite3.Row
        db.executescript(Path(__file__).with_name("schema.sql").read_text(encoding="utf-8"))
        with transaction(db):
            if not db.execute("SELECT 1 FROM role LIMIT 1").fetchone():
                seed(db)
        return db
    except BaseException:
        db.close()
        raise


def seed(db):
    db.executemany("INSERT INTO role VALUES (?)", [(role,) for role in ROLES])
    db.executemany("INSERT INTO request_status VALUES (?)", [(state,) for state in STATES])
    users = [
        (1, "rui", "Rui Costa", "Gestor", None),
        (2, "sofia", "Sofia Dias", "Gestor", None),
        (3, "ana", "Ana Silva", "Colaborador", 1),
        (4, "leo", "Leo Matos", "Colaborador", 2),
        (5, "ines", "Inês Rocha", "TI", None),
        (6, "admin", "Alex Reis", "Admin", None),
    ]
    for user_id, login, name, role, manager in users:
        db.execute(
            """INSERT INTO user_account (id, login, email, name, password_hash, role, manager_id)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (user_id, login, f"{login}@example.test", name, password_record(DEMO_PASSWORD), role, manager),
        )
    db.executemany("INSERT INTO application (name, access_types) VALUES (?, ?)", [
        ("Atlas BI", "Leitura,Edição"),
        ("Nexo CRM", "Leitura,Edição,Administração"),
        ("Base de Conhecimento", "Leitura,Edição"),
    ])
