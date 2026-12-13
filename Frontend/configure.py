"""Generate the static site's public API configuration."""

import json
from os import getenv
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent
base = getenv("ACCESSFLOW_API_BASE")

if base is None:
    env_file = root / ".env"
    if not env_file.is_file():
        raise SystemExit("Defina ACCESSFLOW_API_BASE no ambiente ou em Frontend/.env.")

    lines = env_file.read_text(encoding="utf-8-sig").splitlines()
    values = [
        line.partition("=")[2].strip()
        for line in lines
        if line.startswith("ACCESSFLOW_API_BASE=")
    ]
    if len(values) != 1:
        raise SystemExit("Defina ACCESSFLOW_API_BASE uma vez em Frontend/.env.")
    base = values[0]

base = base.strip()
url = urlsplit(base)
relative = base.startswith("/") and not base.startswith("//")
absolute = url.scheme in {"http", "https"} and url.hostname

if not (relative or absolute) or url.username or url.password or url.query or url.fragment:
    raise SystemExit("Use um URL HTTP(S) público ou um caminho como /api/.")

config = json.dumps({"apiBase": base})
(root / "public/env.js").write_text(
    f"window.ACCESSFLOW_ENV = {config};\n",
    encoding="utf-8",
)