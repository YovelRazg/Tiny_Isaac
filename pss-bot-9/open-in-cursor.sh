#!/bin/sh
# Vite calls this via BROWSER= to open the preview inside Cursor, not Safari/Chrome.
url="$1"
cursor="/Applications/Cursor.app/Contents/Resources/app/bin/cursor"
if [ ! -x "$cursor" ]; then
  cursor="cursor"
fi
exec "$cursor" --open-url "vscode://vscode.simple-browser/show?url=${url}"
