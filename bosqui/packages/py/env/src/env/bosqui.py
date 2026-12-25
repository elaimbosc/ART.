from pathlib import Path

from env._base import BaseEnv


def app_root() -> Path:
    for parent in Path(__file__).resolve().parents:
        if (parent / "package.json").is_file() and (parent / "pyproject.toml").is_file():
            return parent
    return Path.cwd()


class Env(BaseEnv):
    bosqui_model: str = "mistral-small-latest"
    bosqui_database_url: str = f"sqlite:///{app_root() / 'data' / 'bosqui.db'}"


env = Env()
