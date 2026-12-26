#!/usr/bin/env bash
# Audio Engine V1 – Earshot (https://github.com/Leonxlnx/earshot) in einer eigenen Python-Umgebung einrichten.
#
#   bash scripts/audio/setup-earshot.sh            # .cache/earshot-venv (gitignored), fester Commit
#   EARSHOT_VENV=/pfad bash scripts/audio/setup-earshot.sh
#
# - Installiert NUR die schlanke Basis (numpy, scipy, soundfile, soxr, numba ≈ 350 MB), KEINE Listening-Modelle
#   (das Extra „listen“ lädt ≈ 1,1 GB Modelle – bewusst nicht Teil der Produktion).
# - Quelle ist das offizielle GitHub-Repository mit festem Commit (reproduzierbar). NICHT das gleichnamige PyPI-Paket
#   „earshot“ – das gehört zu einem anderen Projekt.
# - Wird nur zum ERZEUGEN neuer Effekte gebraucht. Der normale Render-Workflow braucht Earshot nicht: alle freigegebenen
#   Sounds liegen fertig in public/sfx/earshot/.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CONFIG="$ROOT/config/sfx-earshot.json"
VENV="${EARSHOT_VENV:-$ROOT/.cache/earshot-venv}"
PY="${PYTHON:-python3}"

COMMIT="$(node -p "require('$CONFIG').earshot.commit")"
VERSION="$(node -p "require('$CONFIG').earshot.version")"
REPO="$(node -p "require('$CONFIG').earshot.repository")"

"$PY" - <<'EOF'
import sys
if sys.version_info < (3, 10):
    sys.exit(f"Earshot braucht Python ≥ 3.10 (gefunden: {sys.version.split()[0]})")
EOF

if [ -x "$VENV/bin/earshot" ] && [ "$("$VENV/bin/earshot" --version 2>/dev/null)" = "earshot $VERSION" ] \
	&& "$VENV/bin/python" -m pip freeze 2>/dev/null | grep -q "earshot @ git+.*@$COMMIT"; then
	echo "✔ Earshot $VERSION ($COMMIT) bereits eingerichtet: $VENV"
	exit 0
fi

echo "→ Python-Umgebung $VENV"
"$PY" -m venv "$VENV"
"$VENV/bin/python" -m pip install -q --upgrade pip
echo "→ Earshot $VERSION aus $REPO @ $COMMIT (Basis, ohne Listening-Modelle)"
"$VENV/bin/python" -m pip install -q "earshot @ git+$REPO@$COMMIT"

GOT="$("$VENV/bin/earshot" --version)"
if [ "$GOT" != "earshot $VERSION" ]; then
	echo "✘ Erwartet earshot $VERSION, installiert: $GOT" >&2
	exit 1
fi

"$VENV/bin/python" -m pip freeze | grep -q "earshot @ git+.*@$COMMIT" || {
	echo "✘ Installierter Earshot-Commit stimmt nicht mit config/sfx-earshot.json überein ($COMMIT)." >&2
	exit 1
}

echo "✔ $GOT ($COMMIT) – $VENV"
echo "  Erzeugen: $VENV/bin/python -I scripts/audio/generate-earshot-sfx.py"
