#!/bin/bash
set -eu
cd "$(dirname "$0")"
export FILM_DIR="$(cd ../../../../output/tome-0-tour && pwd)/.v51" V5=1 V32=1 V34=1 REPAIR=1 DUB=1
export V32_SOURCE="$FILM_DIR/../.v42/src"
mkdir -p "$FILM_DIR"
for n in tracks captions; do cp "$FILM_DIR/../.v5/$n.json" "$FILM_DIR"; done
"$FILM_DIR/../.v4/env/bin/python" duel-v51.py "$1"
if [[ "$1" == render ]];then node render-v3.cjs; fi
