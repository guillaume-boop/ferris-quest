#!/bin/sh
# Construit la version artifact (claude.ai) dans le dossier donné : la page sans <html>/<head>/<body>, plus css/ js/ data/.
set -e
SRC=$(cd "$(dirname "$0")" && pwd)
OUT=${1:?usage: sh build-artifact.sh <dossier-de-sortie>}
rm -rf "$OUT" && mkdir -p "$OUT"
cp -R "$SRC/css" "$SRC/js" "$SRC/data" "$OUT/"
python3 - "$SRC/index.html" "$OUT/ferris-quest.html" <<'PY'
import re, sys
s = open(sys.argv[1]).read()
s = re.sub(r'<!DOCTYPE html>\s*<html[^>]*>\s*<head>\s*', '', s)
s = re.sub(r'<meta charset[^>]*>\s*<meta name="viewport"[^>]*>\s*', '', s)
s = s.replace('</head>\n<body>\n', '<style>:root { color-scheme: dark; }</style>\n')
s = re.sub(r'<title>.*?</title>', '<title>Ferris Quest</title>', s)
s = re.sub(r'</body>\s*</html>\s*$', '', s)
open(sys.argv[2], 'w').write(s)
PY
echo "$OUT/ferris-quest.html"
