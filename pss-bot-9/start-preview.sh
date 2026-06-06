#!/bin/sh
# Starts the Vite dev server (if needed) and opens the bot in Cursor's Simple Browser.
PREVIEW_URL="http://localhost:8765/sidepanel.html"
ROOT="$(cd "$(dirname "$0")" && pwd)"
CURSOR="/Applications/Cursor.app/Contents/Resources/app/bin/cursor"
LOG="/tmp/tiny-isaac-vite.log"
VITE="$ROOT/node_modules/.bin/vite"

if [ ! -x "$CURSOR" ]; then
  cursor="cursor"
else
  cursor="$CURSOR"
fi

cd "$ROOT" || exit 1

wait_for_server() {
  i=0
  while [ "$i" -lt 60 ]; do
    if curl -sf "$PREVIEW_URL" >/dev/null 2>&1; then
      return 0
    fi
    i=$((i + 1))
    sleep 0.25
  done
  return 1
}

start_server() {
  if [ ! -x "$VITE" ]; then
    npm install >>"$LOG" 2>&1 || return 1
  fi
  nohup "$VITE" --open false >>"$LOG" 2>&1 &
}

if ! curl -sf "$PREVIEW_URL" >/dev/null 2>&1; then
  start_server || exit 1
  wait_for_server || exit 1
fi

"$cursor" --open-url "vscode://vscode.simple-browser/show?url=${PREVIEW_URL}" >/dev/null 2>&1 &
