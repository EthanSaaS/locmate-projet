#!/bin/bash
# Ouvre la démo MVP de LocMate en local (sans Internet pour l'app). Touche P dans LocMate : fenêtre présentateur.
cd "$(dirname "$0")/maquette"
[ -d dist-mvp ] || npm run build:mvp
(sleep 2; open "http://localhost:4790/") &
npx vite preview --outDir dist-mvp --port 4790 --strictPort
