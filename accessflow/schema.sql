PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS role (
    name TEXT PRIMARY KEY NOT NULL
);
CREATE TABLE IF NOT EXISTS request_status (
    name TEXT PRIMARY KEY NOT NULL
);
CREATE TABLE IF NOT EXISTS user_account (
    id INTEGER PRIMARY KEY,
    login TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL REFERENCES role(name),
    manager_id INTEGER REFERENCES user_account(id),
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
    CHECK ((role = 'Colaborador' AND manager_id IS NOT NULL)
        OR (role <> 'Colaborador' AND manager_id IS NULL))
);
CREATE TABLE IF NOT EXISTS application (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    access_types TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);
CREATE TABLE IF NOT EXISTS access_request (
    id INTEGER PRIMARY KEY,
    owner_id INTEGER NOT NULL REFERENCES user_account(id),
    reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 1 AND 500),
    status TEXT NOT NULL DEFAULT 'Pendente' REFERENCES request_status(name),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    decided_by INTEGER REFERENCES user_account(id),
    decided_at TEXT,
    rejection_reason TEXT,
    completed_by INTEGER REFERENCES user_account(id),
    completed_at TEXT,
    CHECK ((status = 'Pendente' AND decided_by IS NULL AND decided_at IS NULL)
        OR (status <> 'Pendente' AND decided_by IS NOT NULL AND decided_at IS NOT NULL)),
    CHECK ((status = 'Rejeitado' AND rejection_reason IS NOT NULL
                AND length(trim(rejection_reason)) BETWEEN 1 AND 500)
        OR (status <> 'Rejeitado' AND rejection_reason IS NULL)),
    CHECK ((status = 'Concluído' AND completed_by IS NOT NULL AND completed_at IS NOT NULL)
        OR (status <> 'Concluído' AND completed_by IS NULL AND completed_at IS NULL))
);
CREATE TABLE IF NOT EXISTS request_application (
    request_id INTEGER PRIMARY KEY REFERENCES access_request(id),
    application_id INTEGER NOT NULL REFERENCES application(id),
    access_type TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_request_owner ON access_request(owner_id);
CREATE INDEX IF NOT EXISTS idx_request_status ON access_request(status);
