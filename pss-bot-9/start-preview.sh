#!/bin/sh
# Starts the Vite dev server (if needed) and opens the bot in Cursor's Simple Browser.
PREVIEW_URL="http://localhost:8765/sidepanel.html"
ROOT="$(cd "$(dirname "$0")" && pwd)"
CURSOR="/Applications/Cursor.app/Contents/Resources/app/bin/cursor"

if [ ! -x "$CURSOR" ]; then
  cursor="cursor"
else
  cursor="$CURSOR"
fi

cd "$ROOT" || exit 1

if ! curl -sf "$PREVIEW_URL" >/dev/null 2>&1; then
  nohup npm run dev:server >>/tmp/tiny-isaac-vite.log 2>&1 &
  i=0
  while [ "$i" -lt 40 ]; do
    curl -sf "$PREVIEW_URL" >/dev/null 2>&1 && break
    i=$((i + 1))
    sleep 0.25
  done
fi

# Background open so the folder-open task finishes without hanging.
"$cursor" --open-url "vscode://vscode.simple-browser/show?url=${PREVIEW_URL}" >/dev/null 2>&1 &
