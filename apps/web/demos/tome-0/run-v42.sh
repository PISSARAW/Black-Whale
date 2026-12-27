#!/bin/bash
set -eu
cd "$(dirname "$0")"
export FILM_DIR="$(cd ../../../../output/tome-0-tour && pwd)/.v42"
export V41=1 V32_SOURCE="$FILM_DIR/src" V32=1 V34=1 DUB=1 REPAIR=1
case "$1" in
 export) python3 export-v42.py ;;
 render) node render-v3.cjs ;;
 mix) FILM_DIR="$V32_SOURCE" "$FILM_DIR/../.v4/env/bin/python" sound-v3.py
 "$FILM_DIR/../.v4/env/bin/python" dub-lukso.py mix ;;
 audit) MEASURE=1 node birds-audit.cjs ;;
esac
