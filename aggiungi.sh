#!/bin/bash
# Uso: ./aggiungi.sh ["messaggio commit"]
#   ./aggiungi.sh --no-push   -> prepara e fa il commit, senza inviare
# Le foto nuove vanno messe in content/projects/<progetto>/ (es. 08.jpg).
cd "$(dirname "$0")" || exit 1
PUSH=1; MSG="Aggiorna il portfolio"
for a in "$@"; do [ "$a" = "--no-push" ] && PUSH=0 || MSG="$a"; done

# 1. ridimensiona le foto (max 1600 px, JPEG q82)
python3 - <<'PY'
import glob
from PIL import Image, ImageOps
for p in sorted(glob.glob("content/projects/*/*.[jJ][pP]*[gG]")):
    im = Image.open(p)
    if max(im.size) > 1600 or __import__("os").path.getsize(p) > 600_000:
        im = ImageOps.exif_transpose(im).convert("RGB"); im.thumbnail((1600, 1600))
        im.save(p, "JPEG", quality=82, progressive=True, optimize=True)
        print("ridimensionata", p)
PY

# 2. rigenera il sito
python3 build.py || exit 1

# 3. commit (+ push)
git add -A content docs build.py
if git diff --cached --quiet; then echo "Nessuna modifica da pubblicare."; exit 0; fi
git commit -q -m "$MSG" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01HdRC4Zs3ceARgYXT1GgfQK" && echo "Commit fatto."
[ $PUSH = 1 ] && git push && echo "Online tra ~10 minuti."
