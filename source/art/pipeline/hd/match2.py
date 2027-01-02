import json,re
s=open('match.py').read()
s=s.replace("glob.glob('pages/*.jpg')","glob.glob('pages/E*.jpg')").replace("    im=cv2.imread(f,-1)\n    if im is None: continue","    if n.split('_')[0] not in('mon','bg','bld','por') or (OLD[n] and OLD[n]['inl']>=40): continue\n    im=cv2.imread(f,-1)\n    if im is None: continue",1)
s=s.replace("res={}","res={};OLD=json.load(open('match.json'))")
s=s.replace("json.dump(res,open('match.json','w'))","[OLD.__setitem__(n,b) for n,b in res.items() if b and b['inl']>(OLD[n] or {'inl':0})['inl']]\njson.dump(OLD,open('match.json','w'))\nfor n in res:\n    if not OLD[n] or OLD[n]['inl']<30: print(n,OLD[n] and (OLD[n]['page'],OLD[n]['inl']))")
exec(s)
