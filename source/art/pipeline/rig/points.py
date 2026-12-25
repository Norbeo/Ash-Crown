"""Points posés à la main sur les illustrations (repère : image ramenée à 300 px de haut, regard vers la droite).
arme : p = points sur l'arme (la main d'abord, la pointe en dernier) ; n = points à exclure en plus du buste."""
# clé d'image courte -> liste d'armes ; chaque arme = dict(g=prise, t=pointe, p=[autres points])
import numpy as np
W = {}
def a(key, *ws): W[key] = [dict(g=w[0], t=w[-1], p=list(w[1:-1])) for w in ws]
# berserker : grande hache à deux mains, à l'horizontale
a('berserker_t1', [(60,137),(15,137),(120,134),(158,142)]); a('berserker_t3', [(60,136),(15,137),(120,136),(145,155),(162,150)]); a('berserker_t5', [(65,140),(15,139),(125,142),(168,122),(172,150),(168,172),(189,148)])
a('berserker_chef_guerre', [(60,138),(15,139),(120,138),(140,145),(159,145)]); a('berserker_chef_guerre_t10', [(70,154),(20,154),(125,153),(160,155),(189,155)])
a('berserker_ecorcheur', [(141,156),(152,180),(164,213)], [(24,155),(42,200),(60,232)]); a('berserker_ecorcheur_t10', [(135,170),(153,206),(168,260)], [(25,165),(50,220),(75,252)])
# chasseur de sorcières : rapière ; purificateur : lanterne
a('chasseur_sorcieres_t1', [(12,154),(28,204),(45,264)]); a('chasseur_sorcieres_t3', [(13,157),(32,209),(50,259)]); a('chasseur_sorcieres_t5', [(13,162),(30,204),(45,259)])
a('chasseur_sorcieres_purificateur', [(13,152),(30,204),(47,254)]); a('chasseur_sorcieres_purificateur_t10', [(13,156),(32,210),(55,266)])
a('chasseur_sorcieres_traqueur', [(12,152),(30,209),(48,266)]); a('chasseur_sorcieres_traqueur_t10', [(12,152),(30,206),(48,266)])
# exorciste : croix processionnelle ; pénitent : croix-masse à deux mains
a('exorciste_t1', [(20,104),(20,206),(20,285),(20,24),(20,7)]); a('exorciste_t3', [(21,104),(23,206),(23,285),(23,24),(23,5)]); a('exorciste_t5', [(25,111),(27,206),(26,285),(27,31),(27,8)])
a('exorciste_confesseur', [(15,104),(15,206),(15,285),(14,31),(14,8)]); a('exorciste_confesseur_t10', [(17,108),(17,206),(17,285),(17,31),(17,8)])
a('exorciste_penitent', [(62,115),(48,82),(88,170),(22,24),(12,14)]); a('exorciste_penitent_t10', [(65,140),(45,90),(100,215),(25,36),(12,18)])
# gardien des runes
a('gardien_runes_t1', [(21,151),(38,180),(45,193)]); a('gardien_runes_t3', [(27,155),(42,183),(47,195)]); a('gardien_runes_t5', [(25,153),(37,188),(44,210)])
a('gardien_runes_forge_tonnerre', [(58,142),(90,158),(130,185),(152,195)]); a('gardien_runes_forge_tonnerre_t10', [(52,163),(85,180),(125,205),(145,215)])
a('gardien_runes_thane_pierre', [(24,151),(42,180),(47,195)]); a('gardien_runes_thane_pierre_t10', [(26,159),(43,192),(47,212)])
# hallebardier
a('hallebardier_t1', [(80,150),(40,107),(110,183),(145,245),(157,262)]); a('hallebardier_t3', [(80,162),(45,125),(110,190),(143,242),(158,266)]); a('hallebardier_t5', [(78,162),(45,125),(105,192),(125,232),(142,264)])
a('hallebardier_garde_roi', [(14,134),(14,210),(14,285),(14,60),(14,6)]); a('hallebardier_garde_roi_t10', [(9,132),(8,210),(8,285),(8,60),(8,8)])
a('hallebardier_lansquenet', [(75,163),(40,128),(105,190),(138,234),(154,262)]); a('hallebardier_lansquenet_t10', [(75,165),(40,125),(105,205),(128,255),(154,290)])
# médecin de peste : encensoir au bout de sa chaîne ; chirurgien : scie
a('medecin_peste_t1', [(104,88),(104,116),(105,156),(105,172)]); a('medecin_peste_t3', [(100,93),(100,131),(100,186),(100,205)]); a('medecin_peste_t5', [(105,95),(104,126),(105,186),(105,220)])
a('medecin_peste_apothicaire', [(103,87),(104,116),(104,151),(104,175)]); a('medecin_peste_apothicaire_t10', [(97,110),(98,131),(99,186),(99,222)])
a('medecin_peste_chirurgien_t7', [(17,160),(42,198),(70,229)]); a('medecin_peste_chirurgien_t8', [(16,159),(52,205),(86,258)]); a('medecin_peste_chirurgien_t9', [(16,159),(55,208),(93,258)])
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
a('sorciere_druidesse', [(26,133),(5,122),(18,107)]); a('sorciere_druidesse_t10', [(25,135),(8,112),(20,103)]); a('sorciere_sorciere_noire', [(25,138),(6,122),(18,108)]); a('sorciere_sorciere_noire_t10', [(22,145),(20,130),(5,115),(36,165),(22,112)])
# templier : masse ; inquisiteur : espadon
a('templier_t1', [(32,147),(60,184),(85,219),(96,234)]); a('templier_t3', [(35,149),(65,189),(87,224),(94,234)]); a('templier_t5', [(30,149),(60,179),(90,204),(103,216)])
a('templier_bastion', [(35,154),(60,184),(80,214),(90,226)]); a('templier_bastion_t10', [(32,159),(60,194),(83,219),(95,230)])
a('templier_inquisiteur', [(88,140),(98,158),(135,214),(189,293)]); a('templier_inquisiteur_t10', [(83,143),(93,160),(115,214),(159,293)])

# paliers dont l'arme sort de l'interpolation
a('sorciere_sorciere_noire_t7', [(20,138),(17,125),(5,112),(28,155),(20,107)]); a('sorciere_sorciere_noire_t8', [(25,138),(24,125),(10,108),(34,156),(26,107)]); a('sorciere_sorciere_noire_t9', [(17,138),(15,125),(5,105),(27,157),(20,107)])
a('berserker_chef_guerre', [(60,138),(15,139),(120,138),(138,145),(150,122),(150,167),(159,145)])
a('berserker_chef_guerre_t7', [(61,143),(15,139),(120,144),(140,145),(152,118),(150,170),(160,146)])
a('berserker_chef_guerre_t8', [(62,146),(15,143),(118,147),(140,150),(146,120),(140,178),(161,150)])
a('berserker_chef_guerre_t9', [(62,150),(15,148),(108,150),(135,152),(140,124),(140,190),(152,152)])
a('berserker_ecorcheur_t7', [(138,157),(152,182),(162,218)], [(24,156),(43,203),(62,234)]); a('berserker_ecorcheur_t8', [(136,159),(155,190),(162,221)], [(21,156),(44,206),(67,238)]); a('berserker_ecorcheur_t9', [(146,162),(164,208),(177,250)], [(20,158),(45,210),(66,247)])
a('ombre_ombre_sang', [(108,146),(113,168),(103,190)], [(5,148),(7,168),(18,187)]); a('ombre_ombre_sang_t7', [(110,146),(114,168),(104,190)], [(5,148),(8,168),(19,187)])
a('ombre_ombre_sang_t8', [(112,146),(117,168),(107,190)], [(8,148),(9,170),(20,192)]); a('ombre_ombre_sang_t9', [(113,146),(119,168),(108,192)], [(8,148),(10,172),(24,196)]); a('ombre_ombre_sang_t10', [(130,146),(134,168),(120,196)], [(9,148),(11,176),(26,206)])
a('ombre_assassin_t10', [(128,148),(134,180),(118,218)], [(20,148),(12,180),(30,218)])
a('hallebardier_lansquenet_t9', [(62,153),(40,132),(100,191),(125,217),(150,244),(118,240),(148,290)]); a('hallebardier_lansquenet', [(79,160),(41,122),(105,186),(140,247),(135,238),(153,261)]); a('hallebardier_lansquenet_t7', [(79,160),(41,122),(105,186),(138,219),(154,268)]); a('hallebardier_lansquenet_t8', [(79,160),(41,122),(105,186),(140,254),(134,246),(153,273)])
a('revenant_spectre_t8', [(31,159),(46,170),(80,206),(134,270)]); a('revenant_spectre_t9', [(33,163),(48,175),(82,211),(133,273)])
a('templier_inquisiteur_t9', [(83,142),(98,163),(135,222),(183,297)])
a('ombre_t5', [(121,140),(131,161),(147,187)], [(8,135),(7,158),(11,180)])
a('ombre_assassin', [(115,147),(121,166),(130,186)], [(14,141),(8,166),(1,193)])
a('ombre_assassin_t7', [(113,148),(118,172),(121,200)], [(10,147),(20,175),(33,212)]); a('ombre_assassin_t8', [(113,146),(120,170),(127,198)], [(10,145),(22,180),(32,215)]); a('ombre_assassin_t9', [(118,139),(128,162),(139,186)], [(24,137),(16,158),(7,182)])

# largeur maximale de l'arme autour de sa ligne (en px pour 300 de haut) : au-delà, c'est le corps
RMAX = [('berserker_ecorcheur',22),('berserker',48),('chasseur_sorcieres_purificateur_t10',15),('chasseur',12),('exorciste_penitent',46),('exorciste',26),('gardien_runes_forge',38),('gardien',28),
  ('hallebardier_garde',14),('hallebardier',36),('medecin_peste_chirurgien',17),('medecin',28),('necromancien_liche',20),('necromancien',28),('ombre_assassin',20),('ombre_ombre',22),('ombre',13),
  ('pretresse',32),('pyromancien',18),('revenant_seigneur',25),('revenant_spectre',15),('revenant',20),('sorciere',22),('templier_inquisiteur',20),('templier',19)]
def rmax(k): return next(r for p, r in RMAX if k.startswith(p))

# largeur admise selon la position le long de l'axe prise -> pointe (u = 0 à la prise, 1 à la pointe) : (u début, u fin, largeur)
LIM = [(r'^pretresse', [(-9,-.12,4.2), (-.12,.3,8)]), (r'^exorciste_(t|conf)', [(-9,-.12,4.5), (-.12,.3,8)]), (r'^necromancien_liche', [(-9,-.12,6)]), (r'^necromancien', [(-9,-.08,7)]), (r'^hallebardier_garde', [(-9,-.12,4), (-.12,.55,7)]), (r'^hallebardier', [(-9,.45,6)]),
  (r'^chasseur_sorcieres_purificateur_t(9|10)', [(.1,9,8)]), (r'^gardien_runes_forge', [(-9,.55,7)]), (r'^medecin_peste_chirurgien_t8', [(0,9,13)]), (r'^templier_inq', [(.25,9,12.5)]), (r'^templier_bastion_t9', [(.1,.58,8), (.58,9,18)]), (r'^templier_bastion_t10', [(.1,.55,8), (.55,9,27)]), (r'^templier', [(.1,.58,8)]), (r'^revenant_spectre', [(.3,9,8)]),
  (r'^ombre_(t[345]|assassin_t[789])', [(-9,.16,15), (.16,9,8)]), (r'^ombre_ombre_sang_t10', [(-9,9,14)]), (r'^ombre_ombre_sang', [(-9,9,9)]), (r'^ombre_assassin_t10', [(-9,9,11)])]
# traits ajoutés d'office (hampes que le détourage oublie) : départ, arrivée, demi-largeur ; en paliers bas/haut
CAP = [(r'^necromancien_liche', ((62,140),(123,252)), ((63,144),(117,266)), 3.2), (r'^hallebardier_lansquenet(_t[789])?$', ((38,119),(155,236)), ((38,119),(155,236)), 3), (r'^hallebardier_lansquenet_t10', ((37,127),(143,248)), ((37,127),(143,248)), 3), (r'^hallebardier_t', ((40,110),(152,232)), ((34,119),(143,236)), 3), (r'^gardien_runes_forge', ((44,140),(112,172)), ((50,160),(112,192)), 4)]
# bas du bâton suivi au trait près (la cape de même teinte trompe le détourage) : sous la main, on ne garde que ce trait
STAFF = {'necromancien_t2': (26.7,130,34,200,3), 'necromancien_t4': (26,130,33,200,3), 'necromancien_t5': (34,132,37.5,205,3), 'pretresse_t2': (21,102,25,298), 'pretresse_t3': (23,102,30,298), 'pretresse_t4': (34,102,40,297), 'pretresse_martyre_t7': (23,122,29,296), 'pretresse_martyre_t8': (25,122,32,296), 'pretresse_martyre_t9': (29,125,39,296), 'pretresse_martyre_t10': (33,125,40,296),
  'pretresse_sainte_t7': (26,118,31.5,296), 'pretresse_sainte_t8': (28.5,118,35,296), 'pretresse_sainte_t9': (33,122,38,292), 'pretresse_sainte_t10': (40,122,46,296)}
# rectangles où tout ce qui est peint appartient à l'arme (fanions, rubans, épines) : x0, y0, x1, y1
BOX = [(r'^sorciere_t[345]', (22,143,35.5,205)), (r'^sorciere_(t[2345]|dru|sor)', (10,150,33,205)), (r'^chasseur_sorcieres_(t[45]|traqueur_t(9|10))', (0,150,9,192)), (r'^hallebardier_garde', (0,0,28,90)), (r'^necromancien_liche', (0,0,45,50)), (r'^necromancien_liche', (0,0,24,92)), (r'^necromancien_(t|maitre)', (0,0,40,80)), (r'^pretresse_martyre_t10', (0,0,26,130)), (r'^pretresse_martyre', (0,0,15,112)), (r'^pretresse', (0,0,42,40)), (r'^exorciste_penitent', (0,0,58,62)), (r'^exorciste_(t|conf)', (0,0,34,60))]
# lueurs : couleur à prendre autour de l'arme (motif, distance à la ligne, test sur r, v, b, 'seul' = rien d'autre que cette couleur)
COL = [(r'^templier_t[45]', 34, lambda r, g, b: (g > b*1.3) & (r < g*2) & (r > 55), 'plus'), (r'^ombre_assassin_t[789]', 60, lambda r, g, b: np.minimum(np.minimum(r, g), b) > 78, 'clair'), (r'^gardien_runes_forge', 66, lambda r, g, b: (b > r*1.18+12) & (b > 70) | (np.minimum(np.minimum(r, g), b) > 175), 'plus'), (r'^ombre_assassin_t10', 24, lambda r, g, b: (b > g*1.35+15) & (b > 80) | (np.minimum(r, b) > 170), 'seul')]
# contours tracés à la main : (motif, n° de l'arme, seul = rien hors du contour, points) — couperet déchiqueté de l'Écorcheur, griffes de l'Assassin
POLY = [(r'^berserker_t4$', 0, 0, [(136,112),(172,112),(166,124),(166,152),(143,152),(146,124)]),
  (r'^revenant_spectre_t8', 0, 0, [(13,140),(24,141),(41,158),(55,157),(57,163),(47,172),(38,188),(31,186),(36,172),(28,171),(22,157),(13,150)]),
  (r'^revenant_spectre_t9', 0, 0, [(17,143),(28,145),(44,163),(57,163),(59,169),(49,177),(40,192),(34,189),(38,177),(30,174),(25,161),(17,152)]),
  (r'^templier_inquisiteur_t10', 0, 1, [(73,152),(86,147),(100,140),(108,138),(109,145),(104,152),(128,205),(157,270),(163,300),(150,292),(138,274),(111,224),(88,168),(75,160)]), (r'^hallebardier_lansquenet_t7', 0, 0, [(119,214),(136,235),(150,240),(161,273),(140,270),(120,250)]),
  (r'^medecin_peste_chirurgien_t8', 0, 1, [(8,145),(30,145),(38,160),(56,196),(87,259),(84,261),(76,250),(73,264),(54,236),(36,208),(20,180),(8,172)]), (r'^medecin_peste_chirurgien_t9', 0, 1, [(8,145),(30,145),(39,160),(60,196),(95,257),(92,259),(84,249),(83,265),(60,232),(40,206),(22,181),(8,172)]),
  (r'^ombre_ombre_sang$', 0, 1, [(104,137),(113,137),(115,150),(115.5,162),(112,173),(104,183),(98,188),(105,175),(109,163),(106.5,152),(101,147)]), (r'^ombre_ombre_sang_t7', 0, 1, [(106.5,137),(115.5,137),(117.5,150),(118,162),(114.5,173),(106.5,183),(100.5,188),(107.5,175),(111.5,163),(109,152),(103.5,147)]), (r'^ombre_ombre_sang_t8', 0, 1, [(109,137),(118,137),(120,150),(120.5,162),(117,173),(109,183),(103,188),(110,175),(114,163),(111.5,152),(106,147)]), (r'^ombre_ombre_sang_t9', 0, 1, [(110,137),(119,137),(121,150),(121.5,162),(118,173),(110,183),(104,188),(111,175),(115,163),(112.5,152),(107,147)]),
  (r'^ombre_assassin_t9', 1, 1, [(0,95),(27,100),(20,128),(33,138),(26,150),(10,186),(0,186)]), (r'^ombre_assassin_t9', 0, 1, [(118,98),(126,106),(149,138),(147,162),(139,166),(143,190),(136,190),(113,147),(122,136)]),
  (r'^ombre_assassin_t10', 1, 0, [(0,95),(27,100),(21,130),(18,150),(0,168)]), (r'^ombre_assassin_t10', 0, 0, [(119,90),(128,98),(147,160),(144,174),(128,150),(122,136)]),
  (r'^berserker_ecorcheur(_t7)?$', 1, 1, [(0,150),(30,158),(40,158),(75,207),(70,241),(56,230),(50,219),(36,197),(26,206),(10,206),(0,180)]),
  (r'^berserker_ecorcheur_t[89]', 1, 1, [(0,150),(30,158),(34,166),(76,229),(92,240),(70,262),(50,262),(50,240),(38,226),(33,213),(26,208),(6,205),(0,186)]),
  (r'^berserker_ecorcheur_t10', 1, 1, [(0,152),(26,156),(31,172),(73,231),(88,246),(84,262),(56,262),(45,241),(33,224),(24,206),(8,207),(0,200)])]
# rectangles à exclure
OUT = [(r'^berserker_t2$', (98,145,134,220)), (r'^revenant_spectre_t[89]', (112,271,165,300)), (r'^sorciere_t[45]', (43,115,75,139))]
import re
def expand():
    """paliers intermédiaires : interpolation entre les images annotées (t1-t3-t5, VI-X)"""
    R = dict(W)
    mix = lambda A, B, k: [dict(g=tuple(round(u+(v-u)*k,1) for u,v in zip(x['g'],y['g'])), t=tuple(round(u+(v-u)*k,1) for u,v in zip(x['t'],y['t'])),
        p=[tuple(round(u+(v-u)*k,1) for u,v in zip(p,q)) for p,q in zip(x['p'],y['p'])] if len(x['p'])==len(y['p']) else (x if k<.5 else y)['p']) for x,y in zip(A,B)]
    for k in list(W):
        m = re.match(r'(.+)_t1$', k)
        if m:
            b = m.group(1); R[b+'_t2'] = W.get(b+'_t2') or mix(W[b+'_t1'], W[b+'_t3'], .5); R[b+'_t4'] = W.get(b+'_t4') or mix(W[b+'_t3'], W[b+'_t5'], .5)
        elif not re.search(r'_t\d+$', k) and k+'_t10' in W:
            for t in (7,8,9): R[k+f'_t{t}'] = W.get(k+f'_t{t}') or mix(W[k], W[k+'_t10'], (t-6)/4)
    if 'ombre_ombre_sang_t10' in W:
        for t in (8,9): R[f'ombre_ombre_sang_t{t}'] = W.get(f'ombre_ombre_sang_t{t}') or W['ombre_ombre_sang_t10']
    return R

# mains sur l'arme à deux mains (les bras suivent), bouclier et main libre : premier préfixe qui correspond ; (palier bas, palier haut)
HANDS = [('berserker_ecorcheur', None), ('berserker_t', ((30,134),(87,134)), ((31,139),(93,141))), ('berserker_chef_guerre_t10', ((47,153),(102,153)), ((47,153),(102,153))), ('berserker', ((28,138),(84,138)), ((30,153),(88,153))), ('exorciste_penitent', ((53,91),(75,141)), ((50,116),(80,161))), ('gardien_runes_forge', ((45,135),(80,150)), ((40,157),(75,174))),
  ('hallebardier_garde', None), ('hallebardier_lansquenet_t10', ((37, 135), (85, 179)), ((37, 135), (85, 179))), ('hallebardier_lansquenet_t9', ((35, 130), (82, 173)), ((35, 130), (82, 173))), ('hallebardier_lansquenet_t8', ((37, 118), (86, 166)), ((37, 118), (86, 166))), ('hallebardier_lansquenet_t7', ((38, 118), (88, 165)), ((38, 118), (88, 165))), ('hallebardier_lansquenet', ((38, 117), (89, 163)), ((38, 117), (89, 163))), ('hallebardier_t2', ((38, 115), (93, 160)), ((38, 115), (93, 160))), ('hallebardier_t3', ((38, 115), (88, 162)), ((38, 115), (88, 162))), ('hallebardier_t4', ((33, 125), (84, 170)), ((33, 125), (84, 170))), ('hallebardier', ((38,114),(90,160)), ((37,127),(87,175))), ('revenant_spectre', None), ('revenant', ((90,128),(98,118)), ((93,140),(104,124)))]
SHIELD = [('templier_inquisiteur', None), ('templier_bastion', (148,145), (155,150)), ('templier', (154,145), (168,143)), ('gardien_runes_forge', None), ('gardien_runes_thane', (122,160), (125,165)), ('gardien', (121,145), (130,145)),
  ('hallebardier_garde', (87,165), (96,175)), ('necromancien_maitre', (122,165), (135,172)), ('revenant_spectre', (116,150), (136,155))]
FRONT = [('arbaletriere_chasseresse', (106,60), (110,75)), ('arbaletriere', (105,95), (110,112)), ('pyromancien_archimage', (97,106), (92,129)), ('pyromancien', (115,92), (122,95)), ('necromancien_liche', None), ('necromancien_maitre', None), ('necromancien', (132,110), (142,112)),
  ('pretresse', (105,165), (108,180)), ('menestrel_heraut', (108,55), (112,60)), ('menestrel_chantre', (60,130), (75,120)), ('menestrel', (85,108), (90,108)), ('exorciste_confesseur', (100,120), (100,128)), ('exorciste_penitent', None), ('exorciste', (96,165), (98,170)),
  ('sorciere', (125,162), (128,165)), ('medecin_peste_chirurgien', (85,150), (90,155)), ('chasseur_sorcieres', (103,150), (103,152))]
# bras qui tiennent l'arme et pendent le long du corps : (épaule, coude) par arme, dans l'ordre des armes ; la main = la prise de l'arme
ARMS = {
 'sorciere_t1': [((46,88),(43,125))], 'sorciere_t3': [((56,90),(54,123))], 'sorciere_t4': [((55,92),(53,122))], 'sorciere_t5': [((62,92),(60,123))], 'sorciere_druidesse': [((50,87),(51,117))], 'sorciere_druidesse_t10': [((61,95),(58,127))], 'sorciere_sorciere_noire': [((50,89),(50,121))], 'sorciere_sorciere_noire_t10': [((47,95),(46,128))], 'sorciere_sorciere_noire_t7': [((46,90),(46,122))], 'sorciere_sorciere_noire_t8': [((48,88),(48,121))], 'sorciere_sorciere_noire_t9': [((42,88),(41,119))],
 'ombre_t1': [((98,70),(107,101)), ((37,68),(24,96))], 'ombre_t3': [((91,66),(104,101)), ((34,62),(20,89))], 'ombre_t5': [((96,68),(107,101)), ((37,64),(23,88))],
 'ombre_assassin': [((95,70),(103,101)), ((32,66),(23,96))], 'ombre_assassin_t7': [((93,72),(100,97)), ((29,72),(19,96))], 'ombre_assassin_t8': [((93,73),(99,96)), ((28,73),(18,96))], 'ombre_assassin_t9': [((98,72),(105,97)), ((33,72),(24,96))], 'ombre_assassin_t10': [((104,70),(110,96)), ((36,70),(30,94))],
 'ombre_ombre_sang': [((85,73),(92,101)), ((29,73),(19,99))], 'ombre_ombre_sang_t7': [((87,73),(94,101)), ((29,73),(20,99))], 'ombre_ombre_sang_t8': [((88,73),(95,101)), ((31,73),(21,99))], 'ombre_ombre_sang_t9': [((90,73),(97,101)), ((32,73),(22,99))], 'ombre_ombre_sang_t10': [((100,75),(108,101)), ((38,75),(29,101))],
 'berserker_ecorcheur': [((118,81),(131,109)), ((35,81),(28,110))], 'berserker_ecorcheur_t7': [((118,80),(132,112)), ((37,82),(27,112))], 'berserker_ecorcheur_t8': [((113,82),(130,113)), ((33,84),(21,114))], 'berserker_ecorcheur_t9': [((118,84),(137,116)), ((34,82),(19,114))], 'berserker_ecorcheur_t10': [((114,88),(129,122)), ((32,88),(19,121))],
 'templier_t1': [((61,70),(37,108))], 'templier_t3': [((56,72),(39,108))], 'templier_t5': [((52,73),(41,107))], 'templier_bastion': [((50,70),(31,103))], 'templier_bastion_t10': [((51,73),(28,105))],
 'gardien_runes_t1': [((29,73),(22,101))], 'gardien_runes_t3': [((30,75),(22,105))], 'gardien_runes_t5': [((30,77),(23,108))], 'gardien_runes_thane_pierre': [((28,75),(21,101))], 'gardien_runes_thane_pierre_t10': [((32,81),(22,110))],
 'chasseur_sorcieres_t1': [((22,66),(12,103))], 'chasseur_sorcieres_t3': [((25,70),(13,105))], 'chasseur_sorcieres_t5': [((28,73),(15,107))], 'chasseur_sorcieres_purificateur': [((19,68),(10,103))], 'chasseur_sorcieres_purificateur_t10': [((27,73),(15,107))], 'chasseur_sorcieres_traqueur': [((22,70),(12,101))], 'chasseur_sorcieres_traqueur_t10': [((23,77),(15,107))],
 'medecin_peste_chirurgien': [((22,73),(14,107))], 'medecin_peste_chirurgien_t10': [((21,73),(14,105))], 'revenant_spectre': [((44,81),(29,112))], 'revenant_spectre_t10': [((67,88),(50,121))]}
def arms():
    R = dict(ARMS); mix = lambda A, B, f: [tuple(tuple(u+(v-u)*f for u, v in zip(p, q)) for p, q in zip(x, y)) for x, y in zip(A, B)]
    for k in list(ARMS):
        if k.endswith('_t1'): b = k[:-3]; R[b+'_t2'] = ARMS.get(b+'_t2') or mix(ARMS[b+'_t1'], ARMS[b+'_t3'], .5); R[b+'_t4'] = ARMS.get(b+'_t4') or mix(ARMS[b+'_t3'], ARMS[b+'_t5'], .5)
        elif k+'_t10' in ARMS:
            for t in (7, 8, 9): R.setdefault(k+f'_t{t}', mix(ARMS[k], ARMS[k+'_t10'], (t-6)/4))
    return R
# bord de la cape caché par le bras de devant (Lame d'ombre) : du dessous de l'épaule à l'endroit où il réapparaît
CAPE = {'gardien_runes_forge_tonnerre': (127,150,133,243), 'gardien_runes_forge_tonnerre_t7': (124,150,131,240), 'gardien_runes_forge_tonnerre_t8': (124,150,131,240), 'gardien_runes_forge_tonnerre_t9': (124,150,131,240), 'gardien_runes_forge_tonnerre_t10': (125,155,132,250), 'berserker_chef_guerre_t10': (163,110,181,205),
  'ombre_t3': (103,75,145,198), 'ombre_t4': (103,75,143,194), 'ombre_t5': (104,75,141,190), 'ombre_assassin': (100,75,123,188), 'ombre_assassin_t7': (97,75,118,190), 'ombre_assassin_t8': (97,75,121,200), 'ombre_assassin_t9': (104,75,131,205), 'ombre_assassin_t10': (108,75,138,205),
  'ombre_ombre_sang': (90,75,110,182), 'ombre_ombre_sang_t7': (92,75,112,182), 'ombre_ombre_sang_t8': (94,75,119,180), 'ombre_ombre_sang_t9': (96,75,121,182), 'ombre_ombre_sang_t10': (106,75,129,190)}
# demi-largeur du bras (haut du bras, avant-bras) en px pour 300 de haut
ARMW = [('sorciere_druidesse_t10', 11, 17), ('berserker', 17, 18), ('templier', 19, 16), ('gardien', 17, 17), ('chasseur', 14, 12), ('medecin', 14, 13), ('revenant', 16, 14), ('ombre', 12, 11), ('sorciere', 10, 9)]
def pick(tab, k):
    m = re.search(r'_t(\d+)$', k); t = int(m.group(1)) if m else 6; f = (t-1)/4 if t <= 5 else (t-6)/4
    for r in tab:
        if k.startswith(r[0]):
            if r[1] is None: return None
            mix = lambda a, b: tuple(u+(v-u)*f for u, v in zip(a, b))
            return [mix(a, b) for a, b in zip(r[1], r[2])] if isinstance(r[1][0], tuple) else mix(r[1], r[2])
    return None
# restes à effacer du corps pendant les poses (bas du manche de la faux, qui réapparaît sous la robe) : traits x0, y0, x1, y1, demi-largeur
HIDE = {'necromancien_t1': [(36,243,41,298,4)], 'necromancien_t2': [(37.5,243,42,298,4)], 'necromancien_t3': [(38,236,43,298,4)], 'necromancien_t4': [(38,240,42,298,4)], 'necromancien_t5': [(46,243,48,298,4.5)]}
