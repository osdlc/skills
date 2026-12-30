# uv

- **Outdated:** `uv tree --outdated --frozen`. Without `--frozen` it can rewrite the lockfile.
- **Advisories:** `uv audit --frozen`, or `uvx pip-audit` on an exported requirements file.
- **Release date:** `upload_time` under `urls` in `https://pypi.org/pypi/<package>/<version>/json`.
- **Update, inside the range:** `uv lock --upgrade-package <package>`, or
  `uv lock --upgrade-package '<package>==<version>'` to stop at an older one.
- **Update, past the range:** `uv add '<package>>=<version>'`, with `--group <name>` or
  `--optional <name>` when it is declared there. Without it, uv adds a second entry.
- **Lock check:** `uv sync --locked`.
- **Age setting:** `exclude-newer` under `[tool.uv]` in `pyproject.toml`, or in `uv.toml`, as `"7 days"` or a
  date. Exceptions: `exclude-newer-package = { <package> = "0 days" }`. Do not use `--exclude-newer` for one run: it is written into the lockfile and
  can move every package back. Check the dates in the diff instead.
- **Traps:** none known.
