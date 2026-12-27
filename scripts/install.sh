#!/bin/sh
# Klavuro installer for Mac and Linux.
#
#   curl -LsSf https://raw.githubusercontent.com/Suma-Udd/klavuro/main/scripts/install.sh | sh
#
# Downloads the newest Klavuro from the releases page and adds it to your
# apps. No admin rights needed. Run it again to update.
set -e

say() { printf '\033[1;32m==>\033[0m %s\n' "$1"; }
stop() { echo "$1" >&2; exit 1; }

case "$(uname -s)-$(uname -m)" in
Darwin-arm64)  FILE='mac-arm64\.dmg' ;;
Darwin-x86_64) FILE='mac-x64\.dmg' ;;
Linux-x86_64)  FILE='linux-x64\.tar\.gz' ;;
*) stop "Sorry, there's no Klavuro for this computer ($(uname -s) $(uname -m)) yet." ;;
esac

say "Looking for the newest Klavuro"
URL="$(curl -fsSL https://api.github.com/repos/Suma-Udd/klavuro/releases/latest |
    grep -o "https://[^\"]*/releases/download/[^\"]*$FILE" | head -n 1)" || true
[ -n "$URL" ] || stop "Couldn't find the download. Are you online?"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
say "Downloading ${URL##*/}"
curl -fL --progress-bar -o "$TMP/download" "$URL"

BIN="$HOME/.local/bin"
mkdir -p "$BIN"
# the app was called NoteFall up to 7.1, and older versions of this script used uv
if command -v uv >/dev/null 2>&1; then uv tool uninstall notefall >/dev/null 2>&1 || true; fi

say "Installing Klavuro"
if [ "$(uname -s)" = Darwin ]; then
    APPS="$HOME/Applications"
    mkdir -p "$APPS" "$TMP/image"
    hdiutil attach -quiet -nobrowse -readonly -mountpoint "$TMP/image" "$TMP/download"
    [ -d "$TMP/image/Klavuro.app" ] || { hdiutil detach -quiet "$TMP/image"; stop "Klavuro isn't out for Mac yet, try again soon."; }
    rm -rf "$APPS/Klavuro.app"
    ditto "$TMP/image/Klavuro.app" "$APPS/Klavuro.app" || { hdiutil detach -quiet "$TMP/image"; exit 1; }
    hdiutil detach -quiet "$TMP/image"
    ln -sf "$APPS/Klavuro.app/Contents/MacOS/Klavuro" "$BIN/klavuro"
    rm -rf "$APPS/NoteFall.app"
    rm -f "$BIN/notefall"
else
    DATA="${XDG_DATA_HOME:-$HOME/.local/share}"
    APP="$DATA/klavuro-app"
    tar -xzf "$TMP/download" -C "$TMP"
    [ -d "$TMP/Klavuro" ] || stop "Klavuro isn't out for Linux yet, try again soon."
    rm -rf "$APP"
    mkdir -p "$DATA/applications" "$DATA/icons"
    mv "$TMP/Klavuro" "$APP"
    rm -rf "$DATA/notefall-app"
    rm -f "$BIN/notefall" "$DATA/icons/notefall.png" "$DATA/applications/notefall.desktop" "$BIN/klavuro"
    ln -s "$APP/Klavuro" "$BIN/klavuro"
    cp "$APP/klavuro.png" "$DATA/icons/klavuro.png"
    cat > "$DATA/applications/klavuro.desktop" <<DT
[Desktop Entry]
Type=Application
Name=Klavuro
Comment=Turn piano music into a falling notes video
Exec="$APP/Klavuro" --open %f
Icon=$DATA/icons/klavuro.png
StartupWMClass=Klavuro
MimeType=audio/midi;audio/x-midi;audio/mpeg;audio/mp4;audio/x-wav;audio/flac;audio/ogg;video/mp4;video/quicktime;
Categories=AudioVideo;Music;
Terminal=false
DT
    # so "Open With" finds it right away
    if command -v update-desktop-database >/dev/null 2>&1; then update-desktop-database -q "$DATA/applications" || true; fi
    # it says itself what's missing on this computer, if anything is
    "$APP/Klavuro" --version >/dev/null || stop "Klavuro is installed, it only needs that one thing first."
fi

say "Done! Open Klavuro from your apps."
