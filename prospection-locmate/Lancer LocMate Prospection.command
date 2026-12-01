#!/bin/zsh
cd "$(dirname "$0")"
(sleep 1.5 && open http://localhost:4600) &
npm start
