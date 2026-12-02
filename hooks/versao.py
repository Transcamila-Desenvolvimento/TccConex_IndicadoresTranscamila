"""Define a versão exibida no cabeçalho do MkDocs.

A tag vX.Y.Z mais recente alcançável a partir do commit vale.
Se o clone não tiver tags, vale docs/versao.txt.
"""
from __future__ import annotations

import subprocess
from pathlib import Path


def _tag_mais_recente(raiz: Path) -> str:
    try:
        saida = subprocess.run(
            ["git", "describe", "--tags", "--abbrev=0", "--match", "v[0-9]*"],
            cwd=raiz,
            check=True,
            capture_output=True,
            text=True,
        )
    except (OSError, subprocess.CalledProcessError):
        return ""
    return saida.stdout.strip()


def on_config(config):
    raiz = Path(config.config_file_path).resolve().parent
    arquivo = raiz / "docs" / "versao.txt"
    registrada = arquivo.read_text(encoding="utf-8").strip() if arquivo.is_file() else ""
    config.extra["versao"] = _tag_mais_recente(raiz) or registrada
    if not config.extra["versao"]:
        raise SystemExit("Versão ausente: crie uma tag vX.Y.Z ou preencha docs/versao.txt.")
    return config
