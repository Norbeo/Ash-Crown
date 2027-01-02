#!/bin/bash
# antre_note.sh <N° fait> <média> <N° suivant> <média de référence> : note l'état, remet dist au propre, sauvegarde dans le dépôt
cd /home/claude/ash-crown/source; pkill -f "serve.js dist 8765"; python3 - "$@" <<'P'
import sys; n,m,n2,r=sys.argv[1:5]; p="art/pipeline/ANTRES.md"; L=open(p,encoding="utf8").read().split("\n")
def st(l,t): c=l.split("|"); c[6]=" "+t+" "; return "|".join(c[:7])+"|"
for i,l in enumerate(L):
    if l.startswith(f"| {n} |"): L[i]=st(l,"PRÊT, "+m)
    if n2!="-" and l.startswith(f"| {n2} |"): L[i]=st(l,f"(référence importée : {r})")
open(p,"w",encoding="utf8").write("\n".join(L)); print("\n".join(l for l in L if l.startswith((f"| {n} |",f"| {n2} |"))))
P
sh build.sh | tail -1; for f in art/attente/bg_*_boss.webp; do rm -f dist/assets/$(basename $f); done
cd .. && git add source/art && git -c user.name=Norbeo -c user.email=norbeo@users.noreply.github.com commit -qm "Antres des gardiens : $1 prêt, en attente d'accord

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git -c push.negotiate=true push -q origin HEAD:main 2>&1 | grep -v -i "moved\|Ash-Crown.git"; git log --oneline | head -1; git status --short | head -3
