#!/bin/bash
set -eu
cd "$(dirname "$0")"
export FILM_DIR="$(cd ../../../../output/tome-0-tour && pwd)/.v41"
export V41=1 V32_SOURCE="$FILM_DIR/src" V32=1 V34=1 DUB=1 REPAIR=1
case "$1" in
 prepare)
 mkdir -p "$V32_SOURCE" "$FILM_DIR/diagnostic"
 cp "$FILM_DIR"/../.v4/{*.npy,lines.json,tracks.json,captions.json,music.m4a} "$FILM_DIR/"
 cp "$FILM_DIR"/../.v4/src/{chapters.txt,list.json,music.m4a} "$V32_SOURCE/"
 python3 -c 'import json,sys; p=sys.argv[1]; rows=json.load(open(p));json.dump([dict(r,v41=True) for r in rows],open(p,"w"))' "$V32_SOURCE/list.json" ;;
 voice) ~/.venvs/black-whale-qwen3/bin/python voix-v41.py ;;
 mix) "$FILM_DIR/../.v4/env/bin/python" dub-lukso.py mix ;;
 export) cd ../../../..; python3 apps/web/demos/tome-0/export-v34.py ;;
 render) shift; node render-v3.cjs "$@" ;;
esac
