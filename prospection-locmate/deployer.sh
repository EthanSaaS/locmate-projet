#!/bin/bash
# Envoie la version locale de l'outil sur le VPS et le redémarre. Les données du serveur (base, comptes, .env) ne sont jamais touchées.
set -e
cd "$(dirname "$0")"
VPS=root@2.25.9.43; KEY=~/.ssh/locmate_vps; DEST=/opt/locmate-prospection
# Le calendrier de la LP sert aussi à l'aperçu de l'espace interne des démos
cp "../LP LOCMATE/reservation.js" "../LP LOCMATE/reservation.css" public/demos/
rsync -az --delete -e "ssh -i $KEY" \
  --exclude node_modules --exclude .env --exclude '.git' --exclude 'data/locmate.db*' --exclude data/users.json --exclude data/photos --exclude data/artefact.json --exclude 'sauvegardes' \
  --exclude artifact/dist --exclude 'ACCES*.txt' --exclude '*.command' \
  ./ "$VPS:$DEST/"
ssh -i $KEY $VPS "cd $DEST && chown -R prospection:prospection . && sudo -u prospection npm ci --omit=dev --silent && systemctl restart locmate-prospection && sleep 2 && systemctl is-active locmate-prospection"
