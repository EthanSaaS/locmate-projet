#!/bin/sh
# Reconstruit « LocMate Compagnon.app » dans le dossier parent. Nécessite les outils en ligne de commande d'Apple (swiftc).
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
APP="$SRC/../LocMate Compagnon.app"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
swiftc -O "$SRC/main.swift" -o "$APP/Contents/MacOS/LocMateCompagnon" -framework AppKit -framework QuartzCore -framework ServiceManagement
cp "$SRC/ressources/mate.png" "$SRC/ressources/menubar.png" "$SRC/ressources/AppIcon.icns" "$APP/Contents/Resources/"
cat > "$APP/Contents/Info.plist" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>LocMate Compagnon</string>
  <key>CFBundleDisplayName</key><string>LocMate Compagnon</string>
  <key>CFBundleIdentifier</key><string>app.locmate.compagnon</string>
  <key>CFBundleExecutable</key><string>LocMateCompagnon</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>LSUIElement</key><true/>
  <key>NSHighResolutionCapable</key><true/>
</dict></plist>
EOF
xattr -cr "$APP"
codesign --force --sign - "$APP"
echo "Construit : $APP"
