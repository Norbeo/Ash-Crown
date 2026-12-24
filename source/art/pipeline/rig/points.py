"""Points posés à la main sur les illustrations (repère : image ramenée à 300 px de haut, regard vers la droite).
arme : p = points sur l'arme (la main d'abord, la pointe en dernier) ; n = points à exclure en plus du buste."""
# clé d'image courte -> liste d'armes ; chaque arme = dict(g=prise, t=pointe, p=[autres points])
import numpy as np
W = {}
def a(key, *ws): W[key] = [dict(g=w[0], t=w[-1], p=list(w[1:-1])) for w in ws]
# berserker : grande hache à deux mains, à l'horizontale
a('berserker_t1', [(60,137),(15,137),(120,134),(158,142)]); a('berserker_t3', [(60,136),(15,137),(120,136),(145,155),(162,150)]); a('berserker_t5', [(65,140),(15,139),(125,142),(168,122),(172,150),(168,172),(189,148)])
a('berserker_chef_guerre', [(60,138),(15,139),(120,138),(140,145),(159,145)]); a('berserker_chef_guerre_t10', [(70,154),(20,154),(125,153),(160,155),(189,155)])
a('berserker_ecorcheur', [(158,172),(162,195),(168,210)], [(25,157),(42,200),(60,232)]); a('berserker_ecorcheur_t10', [(140,178),(155,210),(168,260)], [(25,165),(50,220),(75,252)])
# chasseur de sorcières : rapière ; purificateur : lanterne
a('chasseur_sorcieres_t1', [(12,154),(28,204),(45,264)]); a('chasseur_sorcieres_t3', [(13,157),(32,209),(50,259)]); a('chasseur_sorcieres_t5', [(13,162),(30,204),(45,259)])
a('chasseur_sorcieres_purificateur', [(13,152),(30,204),(47,254)]); a('chasseur_sorcieres_purificateur_t10', [(13,156),(32,210),(55,266)])
a('chasseur_sorcieres_traqueur', [(12,152),(30,209),(48,266)]); a('chasseur_sorcieres_traqueur_t10', [(12,152),(30,206),(48,266)])
# exorciste : croix processionnelle ; pénitent : croix-masse à deux mains
a('exorciste_t1', [(20,104),(20,206),(20,285),(20,24),(20,7)]); a('exorciste_t3', [(21,104),(23,206),(23,285),(23,24),(23,5)]); a('exorciste_t5', [(25,111),(27,206),(26,285),(27,31),(27,8)])
a('exorciste_confesseur', [(15,104),(15,206),(15,285),(14,31),(14,8)]); a('exorciste_confesseur_t10', [(17,108),(17,206),(17,285),(17,31),(17,8)])
a('exorciste_penitent', [(62,115),(48,82),(88,170),(22,24),(12,14)]); a('exorciste_penitent_t10', [(65,140),(45,90),(100,215),(25,36),(12,18)])
# gardien des runes
a('gardien_runes_t1', [(22,157),(38,180),(45,193)]); a('gardien_runes_t3', [(27,155),(42,183),(47,195)]); a('gardien_runes_t5', [(27,160),(37,188),(44,210)])
a('gardien_runes_forge_tonnerre', [(58,142),(90,158),(130,185),(152,195)]); a('gardien_runes_forge_tonnerre_t10', [(52,163),(85,180),(125,205),(145,215)])
a('gardien_runes_thane_pierre', [(27,157),(42,180),(47,195)]); a('gardien_runes_thane_pierre_t10', [(30,165),(43,192),(47,212)])
# hallebardier
a('hallebardier_t1', [(80,150),(40,107),(110,183),(145,245),(157,262)]); a('hallebardier_t3', [(80,162),(45,125),(110,190),(143,242),(158,266)]); a('hallebardier_t5', [(78,162),(45,125),(105,192),(125,232),(142,264)])
a('hallebardier_garde_roi', [(14,134),(14,210),(14,285),(14,60),(14,6)]); a('hallebardier_garde_roi_t10', [(9,132),(8,210),(8,285),(8,60),(8,8)])
a('hallebardier_lansquenet', [(75,163),(40,128),(105,190),(138,234),(154,262)]); a('hallebardier_lansquenet_t10', [(75,165),(40,125),(105,205),(128,255),(154,290)])
# médecin de peste : encensoir au bout de sa chaîne ; chirurgien : scie
a('medecin_peste_t1', [(104,88),(104,116),(105,156),(105,172)]); a('medecin_peste_t3', [(100,93),(100,131),(100,186),(100,205)]); a('medecin_peste_t5', [(105,95),(104,126),(105,186),(105,220)])
a('medecin_peste_apothicaire', [(103,87),(104,116),(104,151),(104,175)]); a('medecin_peste_apothicaire_t10', [(97,110),(98,131),(99,186),(99,222)])
a('medecin_peste_chirurgien', [(18,161),(40,196),(68,229)]); a('medecin_peste_chirurgien_t10', [(15,158),(60,216),(114,288)])
# nécromancien : faux
a('necromancien_t1', [(22,129),(12,22),(33,224),(70,7),(108,14)]); a('necromancien_t3', [(22,129),(12,34),(30,234),(70,6),(108,14)]); a('necromancien_t5', [(27,132),(20,29),(30,204),(75,9),(115,14)])
a('necromancien_liche', [(62,140),(18,29),(40,94),(100,214),(80,6),(124,14)]); a('necromancien_liche_t10', [(63,144),(18,34),(40,104),(100,219),(75,9),(122,24)])
a('necromancien_maitre_tombes', [(22,129),(12,34),(35,234),(70,9),(112,14)]); a('necromancien_maitre_tombes_t10', [(33,129),(25,34),(40,244),(90,14),(145,32)])
# lame d'ombre : une dague dans chaque main
a('ombre_t1', [(118,143),(130,162),(140,181)], [(10,135),(9,150),(8,168)]); a('ombre_t3', [(116,143),(130,166),(143,181)], [(12,135),(9,155),(7,172)]); a('ombre_t5', [(110,138),(122,158),(131,175)], [(10,138),(8,155),(6,170)])
a('ombre_assassin', [(115,152),(121,170),(127,187)], [(12,148),(7,170),(2,191)]); a('ombre_assassin_t10', [(125,138),(136,180),(110,215)], [(15,138),(9,185),(33,215)])
# prêtresse : bâton
a('pretresse_t1', [(15,103),(17,220),(18,285),(13,40),(12,8)]); a('pretresse_t3', [(22,95),(22,200),(22,278),(20,20),(20,6)]); a('pretresse_t5', [(38,115),(39,200),(40,268),(33,37),(33,8)])
a('pretresse_martyre', [(18,125),(18,200),(18,268),(17,35),(17,8)]); a('pretresse_martyre_t10', [(30,135),(33,200),(35,268),(27,43),(25,10)])
a('pretresse_sainte', [(25,105),(26,200),(27,268),(25,28),(25,8)]); a('pretresse_sainte_t10', [(37,120),(39,200),(40,268),(36,37),(36,8)])
# archimage : bâton-torche tenu devant
a('pyromancien_archimage', [(97,106),(94,200),(93,252),(98,44),(98,15)]); a('pyromancien_archimage_t10', [(92,129),(91,200),(90,252),(98,44),(98,15)])
# revenant : épée à deux mains levée ; spectre : épée basse
a('revenant_t1', [(92,125),(100,102),(130,56),(161,4)]); a('revenant_t3', [(95,131),(103,112),(135,61),(169,8)]); a('revenant_t5', [(105,136),(113,112),(150,61),(177,14)])
a('revenant_seigneur_sang', [(103,128),(113,105),(130,66),(151,8)]); a('revenant_seigneur_sang_t10', [(95,136),(108,115),(135,76),(164,10)])
a('revenant_spectre', [(25,151),(45,172),(70,201),(137,262)]); a('revenant_spectre_t10', [(48,166),(65,195),(90,226),(134,285)])
# sorcière : faucille
a('sorciere_t1', [(20,138),(8,125),(18,110)]); a('sorciere_t3', [(32,140),(8,125),(20,107)]); a('sorciere_t5', [(33,140),(9,125),(22,107)])
a('sorciere_druidesse', [(28,140),(5,122),(18,107)]); a('sorciere_druidesse_t10', [(25,135),(8,112),(20,103)]); a('sorciere_sorciere_noire', [(22,140),(6,122),(18,108)]); a('sorciere_sorciere_noire_t10', [(25,135),(8,120),(18,110)])
# templier : masse ; inquisiteur : espadon
a('templier_t1', [(32,147),(60,184),(85,219),(96,234)]); a('templier_t3', [(35,149),(65,189),(87,224),(94,234)]); a('templier_t5', [(30,149),(60,179),(90,204),(103,216)])
a('templier_bastion', [(35,154),(60,184),(80,214),(90,226)]); a('templier_bastion_t10', [(32,159),(60,194),(83,219),(95,230)])
a('templier_inquisiteur', [(88,140),(98,158),(135,214),(189,293)]); a('templier_inquisiteur_t10', [(83,143),(93,160),(115,214),(159,293)])

# paliers dont l'arme sort de l'interpolation
a('berserker_chef_guerre', [(60,138),(15,139),(120,138),(138,145),(150,122),(150,167),(159,145)])
a('berserker_chef_guerre_t7', [(61,143),(15,139),(120,144),(140,145),(152,118),(150,170),(160,146)])
a('berserker_chef_guerre_t8', [(62,146),(15,143),(118,147),(140,150),(146,120),(140,178),(161,150)])
a('berserker_chef_guerre_t9', [(62,150),(15,148),(108,150),(135,152),(140,124),(140,190),(152,152)])
a('ombre_ombre_sang', [(108,146),(113,168),(103,190)], [(5,148),(7,168),(18,187)]); a('ombre_ombre_sang_t7', [(110,146),(114,168),(104,190)], [(5,148),(8,168),(19,187)])
a('ombre_ombre_sang_t8', [(112,146),(117,168),(107,190)], [(8,148),(9,170),(20,192)]); a('ombre_ombre_sang_t9', [(113,146),(119,168),(108,192)], [(8,148),(10,172),(24,196)]); a('ombre_ombre_sang_t10', [(130,146),(134,168),(120,196)], [(9,148),(11,176),(26,206)])
a('ombre_assassin_t10', [(128,148),(134,180),(118,218)], [(20,148),(12,180),(30,218)])
a('hallebardier_lansquenet', [(79,160),(41,122),(105,186),(140,247),(135,238),(153,261)]); a('hallebardier_lansquenet_t7', [(79,160),(41,122),(105,186),(138,219),(154,268)]); a('hallebardier_lansquenet_t8', [(79,160),(41,122),(105,186),(140,254),(134,246),(153,273)])
a('templier_inquisiteur_t9', [(83,142),(98,163),(135,222),(183,297)])
a('ombre_t4', [(113,140),(122,158),(137,183)], [(11,137),(6,155),(9,175)]); a('ombre_t5', [(110,138),(122,155),(140,180)], [(10,138),(6,155),(8,172)])
a('ombre_assassin_t7', [(113,148),(118,172),(121,200)], [(10,147),(20,175),(33,212)]); a('ombre_assassin_t8', [(113,146),(120,170),(127,198)], [(10,145),(22,180),(32,215)]); a('ombre_assassin_t9', [(118,143),(127,165),(137,190)], [(13,142),(10,160),(6,185)])

# largeur maximale de l'arme autour de sa ligne (en px pour 300 de haut) : au-delà, c'est le corps
RMAX = [('berserker_ecorcheur',22),('berserker',48),('chasseur_sorcieres_purificateur_t10',15),('chasseur',12),('exorciste_penitent',46),('exorciste',26),('gardien_runes_forge',38),('gardien',28),
  ('hallebardier_garde',14),('hallebardier',36),('medecin_peste_chirurgien',17),('medecin',28),('necromancien_liche',20),('necromancien',28),('ombre_assassin',20),('ombre_ombre',22),('ombre',13),
  ('pretresse',32),('pyromancien',18),('revenant_seigneur',25),('revenant_spectre',15),('revenant',20),('sorciere',22),('templier_inquisiteur',20),('templier',19)]
def rmax(k): return next(r for p, r in RMAX if k.startswith(p))

# largeur admise selon la position le long de l'axe prise -> pointe (u = 0 à la prise, 1 à la pointe) : (u début, u fin, largeur)
LIM = [(r'^pretresse', [(-9,.3,7)]), (r'^exorciste_(t|conf)', [(-9,.3,7)]), (r'^necromancien_liche', [(-9,-.12,6)]), (r'^necromancien', [(-9,-.08,7)]), (r'^hallebardier_garde', [(-9,.55,7)]), (r'^hallebardier', [(-9,.45,6)]),
  (r'^chasseur_sorcieres_purificateur_t(9|10)', [(.1,9,8)]), (r'^gardien_runes_forge', [(-9,.55,7)]), (r'^medecin_peste_chirurgien_t8', [(0,9,13)]), (r'^templier_inq', [(.25,9,12.5)]), (r'^templier', [(.1,.58,8)]), (r'^revenant_spectre', [(.3,9,8)]),
  (r'^ombre_(t4|t5|assassin_t[789])', [(-9,9,8)]), (r'^ombre_ombre_sang_t10', [(-9,9,14)]), (r'^ombre_ombre_sang', [(-9,9,9)]), (r'^ombre_assassin_t10', [(-9,9,11)])]
# traits ajoutés d'office (hampes que le détourage oublie) : départ, arrivée, demi-largeur ; en paliers bas/haut
CAP = [(r'^necromancien_liche', ((62,140),(123,252)), ((63,144),(117,266)), 3.2), (r'^hallebardier_lansquenet(_t[789])?$', ((38,119),(155,236)), ((38,119),(155,236)), 3), (r'^hallebardier_lansquenet_t10', ((37,127),(143,248)), ((37,127),(143,248)), 3), (r'^hallebardier_t', ((40,110),(152,232)), ((34,119),(143,236)), 3), (r'^gardien_runes_forge', ((44,140),(112,172)), ((50,160),(112,192)), 4)]
# rectangles où tout ce qui est peint appartient à l'arme (fanions, rubans, épines) : x0, y0, x1, y1
BOX = [(r'^hallebardier_garde', (0,0,28,90)), (r'^necromancien_liche', (0,0,45,50)), (r'^necromancien_liche', (0,0,24,92)), (r'^necromancien_(t|maitre)', (0,0,40,80)), (r'^pretresse_martyre_t10', (0,0,26,130)), (r'^pretresse_martyre', (0,0,15,112)), (r'^pretresse', (0,0,42,40)), (r'^exorciste_penitent', (0,0,58,62)), (r'^exorciste_(t|conf)', (0,0,34,60))]
# lueurs : couleur à prendre autour de l'arme (motif, distance à la ligne, test sur r, v, b, 'seul' = rien d'autre que cette couleur)
COL = [(r'^gardien_runes_forge', 66, lambda r, g, b: (b > r*1.18+12) & (b > 70) | (np.minimum(np.minimum(r, g), b) > 175), 'plus'), (r'^ombre_assassin_t10', 24, lambda r, g, b: (b > g*1.35+15) & (b > 80) | (np.minimum(r, b) > 170), 'seul')]
# rectangles à exclure
OUT = [(r'^sorciere_t[45]', (43,115,75,139))]
import re
def expand():
    """paliers intermédiaires : interpolation entre les images annotées (t1-t3-t5, VI-X)"""
    R = dict(W)
    mix = lambda A, B, k: [dict(g=tuple(round(u+(v-u)*k,1) for u,v in zip(x['g'],y['g'])), t=tuple(round(u+(v-u)*k,1) for u,v in zip(x['t'],y['t'])),
        p=[tuple(round(u+(v-u)*k,1) for u,v in zip(p,q)) for p,q in zip(x['p'],y['p'])] if len(x['p'])==len(y['p']) else (x if k<.5 else y)['p']) for x,y in zip(A,B)]
    for k in list(W):
        m = re.match(r'(.+)_t1$', k)
        if m:
            b = m.group(1); R[b+'_t2'] = mix(W[b+'_t1'], W[b+'_t3'], .5); R[b+'_t4'] = mix(W[b+'_t3'], W[b+'_t5'], .5)
        elif not re.search(r'_t\d+$', k) and k+'_t10' in W:
            for t in (7,8,9): R[k+f'_t{t}'] = W.get(k+f'_t{t}') or mix(W[k], W[k+'_t10'], (t-6)/4)
    if 'ombre_ombre_sang_t10' in W:
        for t in (8,9): R[f'ombre_ombre_sang_t{t}'] = W.get(f'ombre_ombre_sang_t{t}') or W['ombre_ombre_sang_t10']
    return R

# mains sur l'arme à deux mains (les bras suivent), bouclier et main libre : premier préfixe qui correspond ; (palier bas, palier haut)
HANDS = [('berserker_ecorcheur', None), ('berserker', ((30,137),(90,136)), ((35,154),(108,153))), ('exorciste_penitent', ((53,91),(75,141)), ((50,116),(80,161))), ('gardien_runes_forge', ((45,135),(80,150)), ((40,157),(75,174))),
  ('hallebardier_garde', None), ('hallebardier', ((40,110),(105,178)), ((36,114),(100,192))), ('revenant_spectre', None), ('revenant', ((90,128),(98,118)), ((93,140),(104,124)))]
SHIELD = [('templier_inquisiteur', None), ('templier_bastion', (148,145), (155,150)), ('templier', (154,145), (168,143)), ('gardien_runes_forge', None), ('gardien_runes_thane', (122,160), (125,165)), ('gardien', (121,145), (130,145)),
  ('hallebardier_garde', (87,165), (96,175)), ('necromancien_maitre', (122,165), (135,172)), ('revenant_spectre', (116,150), (136,155))]
FRONT = [('arbaletriere_chasseresse', (106,60), (110,75)), ('arbaletriere', (105,95), (110,112)), ('pyromancien_archimage', (97,106), (92,129)), ('pyromancien', (115,92), (122,95)), ('necromancien_liche', None), ('necromancien_maitre', None), ('necromancien', (132,110), (142,112)),
  ('pretresse', (105,165), (108,180)), ('menestrel_heraut', (108,55), (112,60)), ('menestrel_chantre', (60,130), (75,120)), ('menestrel', (85,108), (90,108)), ('exorciste_confesseur', (100,120), (100,128)), ('exorciste_penitent', None), ('exorciste', (96,165), (98,170)),
  ('sorciere', (125,162), (128,165)), ('medecin_peste_chirurgien', (85,150), (90,155)), ('chasseur_sorcieres', (103,150), (103,152))]
def pick(tab, k):
    m = re.search(r'_t(\d+)$', k); t = int(m.group(1)) if m else 6; f = (t-1)/4 if t <= 5 else (t-6)/4
    for r in tab:
        if k.startswith(r[0]):
            if r[1] is None: return None
            mix = lambda a, b: tuple(u+(v-u)*f for u, v in zip(a, b))
            return [mix(a, b) for a, b in zip(r[1], r[2])] if isinstance(r[1][0], tuple) else mix(r[1], r[2])
    return None
