#!/usr/bin/env bash
# Crée release/PrepaCivique2-android.zip : le projet Android autonome, compilable sans Node.js.
# À lancer depuis la racine du projet, après « npm run build:android » (ou « npm run apk »).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME=PrepaCivique2-android
OUT="$ROOT/release"
STAGE="$(mktemp -d)"
DEST="$STAGE/$NAME"
mkdir -p "$DEST" "$OUT"

# 1. Le projet Android, sans les fichiers de compilation ni la configuration locale.
(cd "$ROOT/android" && tar --exclude=./build --exclude=./.gradle --exclude=./app/build \
  --exclude=./local.properties --exclude=./.idea --exclude=./capacitor-cordova-android-plugins/build \
  -cf - .) | tar -xf - -C "$DEST"

# 2. La bibliothèque Capacitor, recopiée depuis node_modules.
mkdir -p "$DEST/capacitor-android"
(cd "$ROOT/node_modules/@capacitor/android/capacitor" && tar --exclude=./build -cf - .) | tar -xf - -C "$DEST/capacitor-android"
cp "$ROOT/node_modules/@capacitor/android/LICENSE" "$DEST/capacitor-android/LICENSE" 2>/dev/null || true
cat > "$DEST/capacitor.settings.gradle" <<'GRADLE'
// Version autonome du projet : la bibliothèque Capacitor est incluse dans le dossier capacitor-android/
// (au lieu de ../node_modules/@capacitor/android/capacitor dans le dépôt).
include ':capacitor-android'
project(':capacitor-android').projectDir = new File(settingsDir, 'capacitor-android')
GRADLE

# 3. Le mode d'emploi.
cp "$ROOT/scripts/android-LISEZ-MOI.txt" "$DEST/LISEZ-MOI.txt"

rm -f "$OUT/$NAME.zip"
(cd "$STAGE" && zip -qr -X "$OUT/$NAME.zip" "$NAME")
rm -rf "$STAGE"
echo "Créé : $OUT/$NAME.zip"
