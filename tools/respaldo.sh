#!/usr/bin/env bash
# Copia completa del sitio en un solo archivo: todos los archivos y todo el historial.
# Uso: bash tools/respaldo.sh [carpeta de destino]
set -euo pipefail
cd "$(dirname "$0")/.."
destino="$(realpath "${1:-..}")"; dia="$(date +%F)"; t="$(mktemp -d)"; trap 'rm -rf "$t"' EXIT
d="$t/Respaldo-sitio-$dia"; mkdir -p "$d"
git archive --format=tar --prefix=sitio/ main | tar -x -C "$d"
git bundle create "$d/historial-completo.bundle" --branches --tags 2>/dev/null
git bundle verify "$d/historial-completo.bundle" >/dev/null 2>&1
cat > "$d/LEEME.txt" <<TXT
Respaldo del sitio de autor de Emanuel Elías Sánchez ($dia, versión $(git rev-parse --short main)).

sitio/                      todos los archivos, tal como estaban ese día.
historial-completo.bundle   el repositorio entero, con todos los cambios desde el principio.

Para recuperar el repositorio si se pierde GitHub:
  git clone -b main historial-completo.bundle sitio-emanuel-elias-sanchez
  cd sitio-emanuel-elias-sanchez && npm ci && npm run build
Después se sube a una cuenta nueva de GitHub y se conecta con Vercel.
TXT
rm -f "$destino/Respaldo-sitio-$dia.zip"
(cd "$t" && python3 -m zipfile -c "$destino/Respaldo-sitio-$dia.zip" "Respaldo-sitio-$dia")
ls -lh "$destino/Respaldo-sitio-$dia.zip"
