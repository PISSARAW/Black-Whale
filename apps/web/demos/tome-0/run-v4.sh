#!/bin/bash
set -eu
cd "$(dirname "$0")"
export FILM_DIR="$(cd ../../../../output/tome-0-tour && pwd)/.v4"
export V32_SOURCE="$FILM_DIR/src" V32=1 V34=1 DUB=1 REPAIR=1
case "$1" in
 prepare) python3 prepare-v4.py "${FILM_DIR%4}34" "$FILM_DIR"; "$FILM_DIR/env/bin/python" dub-lukso.py mix tracks-only ;;
 sound) FILM_DIR="$V32_SOURCE" "$FILM_DIR/env/bin/python" sound-v3.py; "$FILM_DIR/env/bin/python" dub-lukso.py mix ;;
 export) cd ../../../..; python3 apps/web/demos/tome-0/export-v34.py ;;
 render) shift; node render-v3.cjs "$@" ;;
esac
