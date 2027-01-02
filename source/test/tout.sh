#!/bin/sh
# sh test/tout.sh : tous les contrôles de contenu et de règles, une ligne chacun (une minute environ). À lancer avant chaque publication ; l'interface se contrôle avec test/tour/tour2.js.
cd "$(dirname "$0")/.."; export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
for t in images chiffres ecrases saves contenu effets passifs calendrier counters npc duel camp dots elites depart stress panoplie mysteres sceaux invariants; do printf "%-11s" $t; node test/$t.js 2>&1 | tail -1 | cut -c1-150; done
printf "%-11s" robots; (cd test && node sim.js 5 12 4 | tail -1)
