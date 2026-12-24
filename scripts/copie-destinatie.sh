#!/bin/bash
# Copia de siguranță a datelor din Destinație, în iCloud Drive (Alex, 2026-12-24: „istoricul acestei aplicații,
# vreau să-l ținem dacă se poate ani de acum încolo”; „Da, în iCloud”).
#
#   scripts/copie-destinatie.sh             face copia de azi (o rescrie dacă există)
#
# Rulează zilnic din taskul programat Claude `copie-destinatie` (~21:30; dacă aplicația Claude e închisă, la următoarea
# deschidere). Nu din launchd: macOS blochează accesul la iCloud Drive pentru scripturile pornite de sistem.
#
# Unde: iCloud Drive/Destinatie copii/destinatie-AAAA-LL-ZZ.zip. Doar folderul de date al aplicației, nimic altceva.
# Ce se păstrează: toate copiile din ultimele 60 de zile, apoi prima din fiecare lună, pentru totdeauna.
# Restaurare: dezarhivezi copia dorită și pui folderul `destinatie` în .claude/agent-memory-local/.
# Dacă nu reușește, iese cu eroare și apare o notificare pe Mac.
set -euo pipefail

REPO="$(cd "$(dirname "$0")/.." && pwd)"
SURSA="${COPIE_SURSA:-$REPO/.claude/agent-memory-local/destinatie}"
DEST="${COPIE_DEST:-$HOME/Library/Mobile Documents/com~apple~CloudDocs/Destinatie copii}"
AZI="${COPIE_AZI:-$(date +%F)}"

TMP="$(mktemp -d)"
gata() {
  local cod=$?
  rm -rf "$TMP"
  if [ $cod -ne 0 ]; then
    echo "$(date '+%F %T') EROARE (cod $cod): copia nu s-a făcut"
    osascript -e 'display notification "Copia de azi în iCloud nu s-a făcut. Spune-i lui Tudor." with title "Destinație"' 2>/dev/null || true
  fi
}
trap gata EXIT

[ -f "$SURSA/destinatie.json" ] || { echo "Nu găsesc datele: $SURSA"; exit 1; }
mkdir -p "$DEST"

# Arhiva se face și se verifică local (restaurată și comparată fișier cu fișier), abia apoi ajunge în iCloud.
ditto "$SURSA" "$TMP/destinatie"
ditto -c -k --keepParent "$TMP/destinatie" "$TMP/copie.zip"
ditto -x -k "$TMP/copie.zip" "$TMP/proba"
diff -r "$TMP/destinatie" "$TMP/proba/destinatie" >/dev/null || { echo "Arhiva nu e identică cu datele"; exit 1; }

ANTERIOARA="$(find "$DEST" -maxdepth 1 -name 'destinatie-????-??-??.zip' ! -name "destinatie-$AZI.zip" | sort | tail -1)"
cp "$TMP/copie.zip" "$DEST/.destinatie-$AZI.partial"
mv -f "$DEST/.destinatie-$AZI.partial" "$DEST/destinatie-$AZI.zip"
MARIME=$(stat -f %z "$DEST/destinatie-$AZI.zip")
echo "$(date '+%F %T') gata: destinatie-$AZI.zip, $((MARIME / 1024)) KB, $(find "$TMP/destinatie" -type f | wc -l | tr -d ' ') fișiere"

# Dacă datele s-au micșorat brusc, nu ștergem nicio copie veche: poate s-a pierdut ceva.
if [ -n "$ANTERIOARA" ] && [ "$MARIME" -lt $(( $(stat -f %z "$ANTERIOARA") * 7 / 10 )) ]; then
  echo "ATENȚIE: copia e mult mai mică decât $(basename "$ANTERIOARA"). Copiile vechi rămân toate."
  osascript -e 'display notification "Datele de azi sunt mult mai puține decât ieri. Copiile vechi sunt păstrate." with title "Destinație"' 2>/dev/null || true
  exit 0
fi

LIMITA="$(date -j -v-60d -f %F "$AZI" +%F)"
LUNA_VAZUTA=""
while IFS= read -r f; do
  z="$(basename "$f" .zip)"; z="${z#destinatie-}"
  [[ "$z" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || continue
  if [ "${z%-*}" != "$LUNA_VAZUTA" ]; then LUNA_VAZUTA="${z%-*}"; continue; fi   # prima din lună rămâne
  if [[ "$z" < "$LIMITA" ]]; then rm -f "$f"; echo "  curățat: $(basename "$f")"; fi
done < <(find "$DEST" -maxdepth 1 -name 'destinatie-????-??-??.zip' | sort)
