#!/bin/sh
# Livrarea aplicației Destinație, într-un singur pas (Tudor, 2026-12-08):
#   1. build Release, cu versiunea = data și ora (CFBundleVersion AAAAMMZZHHMMSS);
#   2. bundle-ul instalat până acum merge în arhiva/, cu data;
#   3. cel nou ajunge pe calea fixă.
# Aplicația pornită de pe calea fixă vede versiunea nouă și se repornește singură (Actualizare.swift).
#
#   ./instaleaza.sh                     # livrarea obișnuită
#   ./instaleaza.sh inainte-de-ceva     # adaugă o etichetă la numele din arhivă
#   DESTINATIE_INSTALAT=/tmp/x/Destinatie.app DESTINATIE_BUILD=/tmp/x/build ./instaleaza.sh
#                                       # proba: altă cale de instalare (aceeași variabilă o citește aplicația) și alt folder de build
set -eu

AICI="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$AICI/../.." && pwd)"
INSTALAT="${DESTINATIE_INSTALAT:-$REPO/.claude/agent-memory-local/tudor/aplicatie-destinatie/v1/Destinatie.app}"
ARHIVA="$(dirname "$INSTALAT")/arhiva"
# Pe calea fixă stă o legătură către ~/Applications/Destinatie.app (2026-12-26): Spotlight nu caută în foldere ascunse
# și deschidea un build vechi. Înlocuim aplicația, nu legătura; arhiva rămâne lângă legătură.
if [ -L "$INSTALAT" ]; then INSTALAT="$(readlink "$INSTALAT")"; fi
DIR="$(dirname "$INSTALAT")"
VERSIUNE="$(date +%Y%m%d%H%M%S)"
ETICHETA="${1:+-$1}"
BUILD="${DESTINATIE_BUILD:-$AICI/build}"
PLIST=/usr/libexec/PlistBuddy

cd "$AICI"
echo "build v$VERSIUNE…"
xcodebuild -project Destinatie.xcodeproj -scheme Destinatie -configuration Release \
  -derivedDataPath "$BUILD" CURRENT_PROJECT_VERSION="$VERSIUNE" -quiet build
NOU="$BUILD/Build/Products/Release/Destinatie.app"
GASIT="$("$PLIST" -c 'Print CFBundleVersion' "$NOU/Contents/Info.plist")"
if [ "$GASIT" != "$VERSIUNE" ]; then
  echo "EROARE: build-ul are versiunea $GASIT, nu $VERSIUNE. Nu instalez." >&2
  exit 1
fi

# Copia nouă se pregătește lângă calea fixă (același disc), ca mutarea de la final să fie dintr-o bucată:
# aplicația care rulează nu vede niciodată un bundle pe jumătate.
mkdir -p "$DIR" "$ARHIVA"
PREGATIT="$DIR/.Destinatie-$VERSIUNE.app"
rm -rf "$PREGATIT"
ditto "$NOU" "$PREGATIT"

if [ -d "$INSTALAT" ]; then
  VECHI="$("$PLIST" -c 'Print CFBundleVersion' "$INSTALAT/Contents/Info.plist" 2>/dev/null || echo '?')"
  LA="$ARHIVA/Destinatie-$(date +%Y-%m-%d-%H%M%S)-v$VECHI$ETICHETA.app"
  mv "$INSTALAT" "$LA"
  echo "vechiul (v$VECHI) → arhiva/$(basename "$LA")"
fi
mv "$PREGATIT" "$INSTALAT"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$INSTALAT" || true
echo "instalat v$VERSIUNE → $INSTALAT"

if pgrep -f "$INSTALAT/Contents/MacOS/Destinatie" >/dev/null 2>&1; then
  echo "aplicația deschisă de aici se repornește singură (imediat, sau după ce Alex lasă aplicația 20 s)."
fi
