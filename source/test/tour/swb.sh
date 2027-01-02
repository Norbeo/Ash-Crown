# copie instrumentée de dist/ (erreurs avalées par un catch) servie sur 8766, puis parcours : swb.sh sauvegarde t|p
rm -rf /tmp/work/dsw && cp -r /home/claude/ash-crown/source/dist /tmp/work/dsw && python3 - <<'P'
import re
p='/tmp/work/dsw/index.html'; s=open(p,encoding='utf-8').read()
def r(m):
    v=m.group(1) or 'e_'
    return f'catch ({v}) {{ try {{ const G = globalThis.__sw || (globalThis.__sw = {{}}), K = ({v} && {v}.message) + " @ " + String({v} && {v}.stack || "").split("\\n").slice(1, 6).join(" < ").replace(/https?:\\S*?index.html:?/g, "").slice(0, 320); G[K] = (G[K] || 0) + 1; }} catch (_z) {{ }}'
open(p,'w',encoding='utf-8').write(re.sub(r'catch\s*(?:\((\w+)\))?\s*\{',r,s))
P
