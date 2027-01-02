// ===== Chaque créature bouge selon son corps (1er janv. 2027) =====
// Avant, les 235 créatures et les 67 compagnons partageaient un seul mouvement : se pencher en arrière, puis en avant.
// Ici chacun a un GENRE de corps (BEAST_OF) : le loup se ramasse et bondit, l'araignée se cabre, le serpent se détend, l'arbre fouette
// de la cime sans bouger ses racines, le colosse lève les poings, le spectre glisse, le cheval se cabre…
// Même moteur que les héros (35_020_pose_ui.js) : un maillage souple, aucune illustration de plus.
// Repère : 1 = hauteur de l'image, pieds à l'origine, x vers l'adversaire, y vers le haut.
//   lu pas en avant · jy hauteur du bond · rt bascule (− se cabre, + pique du nez) · st / ht étirement en largeur / en hauteur · cr genoux fléchis
//   lean buste penché · bd flexion d'un tronc · kx ky tête · fx fy patte ou bras de devant · wv ondulation · lag traîne · fl battement d'ailes
POSE_KEYS.push("jy", "rt", "st", "ht", "bd", "kx", "ky", "wv", "lag", "fl");
// i = au repos ; w = armer ; s puis s2 = frapper ; g = se défendre ; c = incanter ; h = touché ; x = petit geste de temps en temps ; d = mourir ; up = se tient debout ; leg = a des jambes ; rig = raide
const BEASTS = {
  quad: { i: { br: 1, tail: [.018, 1.7] }, jump: .15, w: { cr: .24, lu: -.08, kx: -.05, ky: -.07, rt: .04 }, s: { lu: .1, st: .1, ht: -.03, kx: .1, ky: .03 }, s2: { lu: .07, kx: .06, ky: -.03, rt: .05 }, bite: .035, g: { cr: .1, lu: -.04, ky: -.04 }, c: { kx: -.03, ky: .08, rt: -.07 }, h: { rt: -.09, lu: -.06, cr: .05, kx: -.05, ky: .04 }, x: { ky: -.07, kx: .03 }, d: { cr: .36, ky: -.08, rt: .05 } },
  charge: { i: { br: 1, tail: [.012, 1.5] }, jump: .03, w: { cr: .08, lu: -.08, kx: -.03, ky: -.09, rt: .05 }, s: { lu: .17, st: .05, kx: .07, ky: -.06, rt: .06 }, s2: { lu: .14, kx: .05, ky: .09, rt: -.07 }, g: { cr: .07, ky: -.07, lu: -.03 }, c: { ky: .07, kx: -.02, rt: -.05 }, h: { rt: -.06, lu: -.06, cr: .04, ky: .05 }, x: { ky: -.06, kx: .01 }, d: { cr: .34, ky: -.06, rt: .04 } },
  cheval: { i: { br: 1, tail: [.016, 1.6] }, jump: .05, w: { rt: -.27, lu: -.05, kx: -.03, ky: .02 }, s: { lu: .18, st: .05, rt: .05, kx: .05 }, s2: { lu: .14, rt: .07, ky: -.05 }, g: { rt: -.09, lu: -.04 }, c: { rt: -.2, ky: .04 }, h: { rt: -.12, lu: -.06, ky: .03 }, x: { ky: -.05, kx: .03 }, d: { cr: .36, rt: .09, ky: -.06 } },
  tortue: { i: { br: .8 }, jump: 0, w: { kx: -.1, ky: -.02, cr: .08 }, s: { kx: .15, ky: .03, lu: .11, rt: .03 }, s2: { kx: .11, lu: .1 }, bite: .02, g: { kx: -.13, ky: -.03, cr: .14 }, c: { ky: .07, rt: -.05 }, h: { kx: -.1, lu: -.04, rt: -.04 }, x: { kx: .05, ky: .03 }, d: { cr: .3, kx: -.1, ky: -.06 } },
  saut: { i: { puff: .022 }, jump: .24, w: { ht: -.17, st: .1, ky: -.02 }, s: { ht: .12, st: -.03, lu: .08 }, s2: { ht: -.1, st: .09, lu: .08 }, g: { ht: -.1, st: .05 }, c: { ht: .06, st: .05, ky: .03 }, h: { ht: -.06, st: .04, rt: -.1, lu: -.05 }, x: { ht: -.05, st: .04 }, d: { ht: -.3, st: .1 } },
  arach: { i: { legs: .02, br: .6 }, jump: .07, w: { rt: -.25, lu: -.05, ht: .05 }, s: { lu: .14, rt: .11, st: .05 }, s2: { lu: .11, rt: .05, cr: .05 }, bite: .02, g: { cr: .2, ht: -.03 }, c: { rt: -.13, ht: .04 }, h: { rt: -.1, lu: -.06, cr: .08 }, x: { rt: -.07 }, d: { ht: -.32, st: .05 } },
  serpent: { up: .1, i: { wave: [.018, 1.5, 6.5] }, w: { lean: -.3, kx: -.1, ky: .01, wv: .022 }, s: { lean: .42, kx: .17, ky: -.05, lu: .06 }, s2: { lean: .3, kx: .1, ky: -.06, lu: .05 }, bite: .03, g: { lean: -.14, ht: -.09 }, c: { ht: .07, wv: .035, lean: -.1 }, h: { lean: -.26, kx: -.05, wv: .02 }, x: { kx: .06, ky: -.03, wv: .012 }, d: { ht: -.36, lean: .3 } },
  tenta: { up: .1, i: { tent: [.02, 1.7], br: .7 }, w: { ht: .09, st: -.05, lean: -.1, wv: .02 }, s: { ht: -.07, st: .11, lean: .16, lu: .09, wv: .03 }, s2: { ht: -.04, st: .07, lean: .1, lu: .07, wv: .03 }, g: { ht: -.08, st: -.03 }, c: { ht: .07, wv: .04 }, h: { ht: -.07, lean: -.1, st: .04 }, x: { ht: .03, wv: .015 }, d: { ht: -.36, st: .1 } },
  vol: { i: { flt: [.03, 1.8] }, air: 1, hov: .17, w: { jy: .09, rt: -.2, lu: -.06, fl: 1.2 }, s: { jy: -.02, rt: .24, lu: .11, kx: .03, fl: .6 }, s2: { rt: .1, lu: .08, jy: .01, fl: 1 }, g: { jy: .05, rt: -.1, fl: .6 }, c: { jy: .08, fl: 1.4 }, h: { rt: -.2, jy: -.02, lu: -.05 }, x: { jy: .04, fl: .8 }, d: { jy: -.02, rt: .5 } },
  oiseau: { i: { br: .8, nod: .012 }, jump: .17, w: { cr: .1, ht: -.04, kx: -.05, ky: -.03, fl: .8 }, s: { lu: .07, kx: .1, ky: -.02, rt: .13, st: .04, fl: 1.6 }, s2: { kx: .06, ky: -.07, rt: .07, fl: 1 }, g: { cr: .08, ky: -.05, kx: -.03 }, c: { ht: .05, ky: .05, fl: 1.4 }, h: { rt: -.11, lu: -.05, ky: .03, fl: .8 }, x: { kx: .03, ky: -.03 }, d: { cr: .32, ky: -.08, rt: .1 } },
  spectre: { up: .12, i: { flt: [.022, 1.4], drift: .016, br: .6 }, air: 1, w: { lean: -.22, ht: .05, st: -.05, lu: -.06 }, s: { lean: .32, lu: .14, lag: .15, st: .04, fx: .07, fy: .03 }, s2: { lean: .22, lu: .11, lag: .09, fx: .05 }, g: { lean: -.12, jy: .03, ht: -.03 }, c: { jy: .05, ht: .04, fx: .03, fy: .08, lean: -.05 }, h: { lean: -.28, lag: -.09, lu: -.05 }, x: { jy: .03, lean: .05 }, d: { ht: .1, st: -.12 } },
  arbre: { i: { bend: [.02, .9], br: .5 }, w: { bd: -.24, wv: .004 }, s: { bd: .5 }, s2: { bd: .3, wv: .01 }, g: { bd: -.08, ht: -.02 }, c: { ht: .04, bd: -.06, wv: .014 }, h: { bd: -.2, wv: .012 }, x: { bd: .07 }, d: { bd: .5, ht: -.14 } },
  colosse: { up: .46, leg: 1, big: 1, i: { br: 1.3 }, w: { lean: -.22, ht: .03, fx: -.03, fy: .19, lu: -.05 }, s: { lean: .31, cr: .11, lu: .15, fx: .11, fy: -.1 }, s2: { lean: .24, cr: .1, lu: .13, fx: .06, fy: -.12 }, g: { lean: -.05, cr: .09, fx: .05, fy: .08 }, c: { lean: -.14, ht: .03, fy: .12, fx: .02 }, h: { lean: -.16, cr: .05, lu: -.04 }, x: { lean: -.05, fy: .05, ht: .015 }, d: { cr: .3, lean: .28 } },
  homme: { up: .46, leg: 1, i: { br: 1 }, w: { lean: -.21, cr: .07, lu: -.07, fx: -.07, fy: .12 }, s: { lean: .29, cr: .07, lu: .18, fx: .14, fy: -.02 }, s2: { lean: .22, cr: .08, lu: .15, fx: .06, fy: -.1 }, g: { lean: -.1, cr: .08, lu: -.02, fx: .03, fy: .07 }, c: { lean: -.1, ht: .015, fx: .03, fy: .11 }, h: { lean: -.24, cr: .06, lu: -.05 }, x: { lean: .04, fy: .03 }, d: { cr: .26, lean: .36 } },
  mage: { up: .4, i: { br: 1, hem: .009 }, w: { lean: -.14, lu: -.05, fx: -.04, fy: .11 }, s: { lean: .2, lu: .14, lag: .05, fx: .11, fy: .03 }, s2: { lean: .15, lu: .11, lag: .03, fx: .07, fy: -.03 }, g: { lean: -.1, ht: -.03, fx: .03, fy: .05 }, c: { ht: .03, jy: .015, lean: -.07, fx: .05, fy: .15 }, h: { lean: -.23, lu: -.05, lag: -.03 }, x: { fy: .05, fx: .01, ht: .01 }, d: { ht: -.24, lean: .32 } },
  tir: { up: .46, leg: 1, i: { br: 1 }, w: { lean: -.05, cr: .06, lu: .02, fx: .02, fy: .03 }, s: { lean: -.17, cr: .04, lu: -.07, fx: -.05, fy: .04 }, s2: { lean: -.06, cr: .05, lu: -.03 }, g: { lean: -.11, cr: .1, lu: -.04 }, c: { lean: -.06, ht: .015, fy: .05 }, h: { lean: -.24, cr: .06, lu: -.05 }, x: { lean: .05, cr: .04 }, d: { cr: .26, lean: .36 } },
  objet: { i: { flt: [.022, 1.3] }, air: 1, hov: .03, w: { rt: -.14, lu: -.06, st: -.06, ht: -.06 }, s: { rt: .17, lu: .16, st: .08, ht: .08 }, s2: { rt: .06, lu: .12 }, g: { st: -.05, ht: -.05 }, c: { st: .08, ht: .08, jy: .03 }, h: { rt: -.18, lu: -.06 }, x: { st: .025, ht: .025 }, d: { rt: .3, st: -.2, ht: -.2 } },
  bloc: { i: { br: .25 }, jump: .05, w: { rt: -.13, lu: -.03 }, s: { rt: .12, lu: .15 }, s2: { rt: .04, lu: .12, ht: -.03, st: .02 }, g: { ht: -.02 }, c: { ht: .025, st: .012 }, h: { rt: -.07, lu: -.04 }, x: { rt: .012 }, d: { ht: -.2, rt: .07 } },
  coeur: { i: { pulse: .045, tent: [.008, 2] }, w: { st: -.1, ht: -.1 }, s: { st: .15, ht: .13, lu: .08 }, s2: { st: .03, ht: .03, lu: .05 }, g: { st: -.06, ht: -.06 }, c: { st: .1, ht: .1 }, h: { st: -.07, ht: -.04, lu: -.04 }, x: {}, d: { st: -.22, ht: -.34 } },
  trombe: { i: { twist: .08, flt: [.012, 2] }, air: 1, w: { ht: .06, st: -.1, lean: -.1 }, s: { st: .15, lu: .15, lag: .16, lean: .15 }, s2: { st: .08, lu: .11, lag: .08 }, g: { st: -.08, ht: .03 }, c: { ht: .08, st: .08 }, h: { st: -.06, lean: -.14, lu: -.05 }, x: { st: .04 }, d: { ht: -.3, st: .25 } },
  buste: { up: .1, i: { br: 1.5 }, w: {}, s: { lean: .05 }, g: { lean: -.05 }, c: { lean: .05, ky: .012, ht: .008 }, h: { lean: -.06 }, x: { lean: .035, kx: .008, ky: -.01 }, d: {} }, // portraits des hôtes et des rencontres (37_986, liveBust)
  essaim: { i: { jit: .017 }, air: 1, w: { st: -.16, ht: -.1, lu: -.05 }, s: { st: .12, lu: .18, lag: .06 }, s2: { st: .05, lu: .12 }, g: { st: -.12, ht: -.1 }, c: { st: .1, ht: .1 }, h: { st: .14, ht: .08, lu: -.04 }, x: { st: .05 }, d: { st: .3, ht: -.25 } },
};
// une ligne par genre ; ce qui n'est pas cité : « homme » pour une créature, « quad » pour un compagnon
const BEAST_OF = {}; for (const [k, L] of Object.entries({
  quad: "mon_alpha mon_chat_noir mon_chien_cendre mon_chien_guerre mon_lion_heraldique mon_loup mon_loup_astral mon_loup_gibet mon_loup_givre mon_rat mon_rat_os mon_salamandre mon_grande_salamandre mon_gargouille mon_gargouille_mere mon_gargouille_or mon_goule mon_diablotin",
  charge: "mon_sanglier_noir mon_hydre pet_behemoth pet_bouc_sacre pet_chevre pet_mouton_noir pet_mammouth pet_sanglier pet_ours pet_blaireau",
  cheval: "mon_cerf_pendu mon_cerf_racine mon_chevaucheur_calcine mon_echo_cavalier pet_cerf pet_elan pet_destrier pet_kirin pet_licorne pet_luciole_evo",
  tortue: "mon_carapace_sel mon_tortue_magma mon_tortue_ossuaire mon_tortue_vase pet_tortue",
  saut: "mon_crapaud mon_crapaud_roi pet_crapaud pet_lievre",
  arach: "mon_araignee mon_araignee_cristal mon_crabe_braise mon_crabe_geant mon_mante_os mon_scarabee_fouisseur mon_scorpion_sel mon_tisseuse_peste mon_navire_fantome pet_araignee pet_mante pet_scarabee pet_scorpion",
  serpent: "mon_anguille_ombre mon_sangsue mon_parasite_rouge mon_ver_roche mon_ver_tombes pet_anguille pet_sangsue pet_serpent_eau pet_vipere",
  tenta: "mon_kraken_cendre mon_leviathan mon_pieuvre_ruines mon_horreur mon_graine_premiere mon_devoreur_lumiere mon_nerf_vif mon_meduse_abyssale mon_oeil",
  vol: "mon_chauve_souris mon_moustique mon_phalene_bleme pet_chauve_souris pet_frelon pet_phalene pet_raie",
  oiseau: "mon_aigle_givre mon_charognard mon_vautour_calcine mon_goeland_suie mon_grand_duc pet_chouette pet_corbeau pet_corneille pet_faucon pet_hibou_gris pet_pie pet_vautour pet_paon pet_grue pet_cygne_noir pet_phenix pet_seraphe",
  spectre: "mon_spectre mon_spectre_blizzard mon_roi_vide mon_noyee_chantante mon_nageur_aveugle mon_moine_eveille mon_lymphe mon_silence_fait mon_voix_echo mon_follet mon_sorcier_givre mon_echo_chantre pet_feu_follet",
  arbre: "mon_arbre_cotes mon_arbre_pendu mon_chene_noueux mon_champignon_tombal mon_chauve_clocher mon_lueur_puits mon_mere_racines mon_mere_ronces mon_enfant_graine",
  colosse: "mon_colosse_braise mon_colosse_ecorce mon_colosse_sel mon_colosse_vide mon_golem mon_golem_fer mon_golem_glace mon_elementaire_charbon mon_fragment_meteore mon_idole_engloutie mon_titan_suie mon_yeti mon_coeur_montagne mon_caillot mon_cloche_vivante mon_valve mon_necrophage mon_ogre mon_troll_givre mon_troll_mousse mon_ossuaire_vivant mon_momie_sel mon_forgeron_braise mon_boucher mon_noye mon_equarrisseur mon_horloger_fou pet_golem_os",
  mage: "mon_abbe mon_abbesse_doree mon_aumonier_bord mon_cardinal mon_chambellan_creux mon_chaman_batracien mon_chamane_glace mon_chapelain_noir mon_confesseur_pendus mon_copiste_aveugle mon_dame_lanternes mon_dernier_abbe mon_liche mon_mage_confins mon_matrone_os mon_mere_noyes mon_nonne_astres mon_nonne_peste mon_pape_bas mon_pendue_chantante mon_premiere_etoile mon_pretre_abysses mon_pretre_suie mon_pretresse_braise mon_pretresse_corail mon_prieur mon_prieur_silence mon_reine_hiver mon_reine_sabbat mon_reine_sel mon_sacristine mon_saint_sans_nom mon_sans_nom mon_soeur_infirmiere mon_soeur_os mon_sorciere_marais mon_thuriferaire mon_vitrail_vivant mon_roi_noye mon_echo_mage mon_rose_noire mon_lavandiere mon_ermite_sel mon_heraut_neant mon_heraut_flammes mon_nymphe_seve mon_veneur_sauvage mon_archonte_cendres mon_cherubin_creux mon_seraphin_dechu mon_statue_saint mon_inquisiteur_noir mon_juge_cordes pet_ange_dechu",
  tir: "mon_archer mon_archer_os",
  objet: "mon_astre_noir pet_heraut pet_feu_follet_evo",
  bloc: "mon_ame_gelee", coeur: "mon_coeur_premier", trombe: "mon_esprit_sables", essaim: "mon_mouches pet_luciole",
})) for (const n of L.split(" ")) BEAST_OF[n] = k;
// dard : chez le scorpion, c'est la queue qui frappe, pas la patte de devant (place de sa pointe : part de la largeur, part de la hauteur)
const BEAST_STING = { mon_scorpion_sel: [.42, .86], pet_scorpion: [.4, .9], pet_scorpion_evo: [.35, .9] };
// longue arme tenue en travers : le bras bouge à peine (sinon la hampe plie), tout le buste porte le coup
const BEAST_STIFF = /^mon_(homme_poisson|harponneur|fossoyeur|nain_dement|mineur_possede|hallebardier_os|jarl_mort|colosse_braise|bourreau_morvaine|pestifere|chevalier_couronne|champion_roi|pecheur|heraut_neant|heraut_flammes|garde_spectral|garde_noye)$/;
// ailes des compagnons et des créatures ailées (même écriture que POSE_FLY)
Object.assign(POSE_FLY, { moustique: [1, 15, .03, 0], grand_duc: [1, 1.5, .012, 0], diablotin: [1, 2, .03, 0], archonte_cendres: [2, 1.3, .018, .012], pet_chauve_souris: [2, 7, .07, .02], pet_frelon: [1, 16, .03, .015], pet_phalene: [2, 4, .07, .015], pet_raie: [1, 2.2, .05, .02], pet_ange_dechu: [1, 1.5, .025, 0], pet_cygne_noir_evo: [1, 2, .035, 0], pet_phenix_evo: [1, 2.6, .045, 0], pet_phenix: [1, 1.8, .015, 0], pet_seraphe_evo: [1, 2.2, .045, 0], pet_gargouille: [1, 1.7, .025, 0], pet_devoreur: [1, 1.5, .025, 0], pet_drake: [1, 1.7, .03, 0], pet_wyverne: [1, 1.7, .03, 0], pet_griffon: [1, 1.5, .012, 0], pet_sphinx_evo: [1, 1.5, .025, 0], pet_heraut: [2, 2.2, .035, .01] });

function beastType(nm) { return /^(host|npc)_/.test(nm) ? "buste" : BEAST_OF[nm] || BEAST_OF[nm.replace(/_evo$/, "")] || (/^pet_/.test(nm) ? "quad" : /^mon_/.test(nm) ? "homme" : null); }
{ const f = poseStyle; poseStyle = function (nm) { return beastType(nm) || f(nm); }; }
for (const k in BEASTS) if (!POSE_SET[k]) POSE_SET[k] = POSE_SET.bete; // repli : rien ne manque si une fonction ancienne lit la table
// ce que la pose doit savoir du corps : genre, tête (cadrages de la frise), patte ou bras de devant
function beastRig(r) {
  if (r.bs !== undefined) return r.bs; const nm = r.pre.split("|")[0]; r.bs = BEASTS[beastType(nm)] || null; if (!r.bs) return null;
  r.fly = POSE_FLY[nm.replace(/^mon_/, "")] || POSE_FLY[nm.replace(/_evo$/, "").replace(/^mon_/, "")] || null;
  const F = (window.ART_FACE || {})[nm], fl = /^mon_/.test(nm) ? !ART_FLIP.has(nm) : ART_FLIP.has(nm);
  r.hd = F ? [(fl ? 1 - F[0] : F[0]) * r.as - r.cx, 1 - F[1], clamp(F[2], .14, .5)] : r.bs === BEASTS.buste ? [0, .66, .34] : [r.as * .2, .8, .25];
  r.arm = [Math.max(.06, r.as * .26), r.top * (r.bs.big ? .5 : .56)]; r.stiff = BEAST_STIFF.test(nm); r.hw = r.as * .32; const q = BEAST_STING[nm]; if (q) { r.arm = [q[0] * r.as - r.cx, q[1]]; r.sting = 1; } return r.bs;
}

// ── Pose voulue ──
{ const f = poseTarget; poseTarget = function (u, v, rig, pose, t) {
    const B = beastRig(rig); if (!B) return f.apply(this, arguments);
    const o = { rate: 9 }; for (const k of POSE_KEYS) o[k] = 0; o.q1 = o.q2 = 1;
    const add = (A, k = 1) => { if (A) for (const q in A) o[q] += A[q] * k; }, pt = Math.max(0, v.pt || 0), s = 1 - pt / (v.ptMax || .5), ph = (u.uid.charCodeAt(u.uid.length - 1) || 0) * .37 + u.uid.length;
    if (v.dying) { add(B.d, 1); o.rate = 5; }
    else if (pose === "windup") { add(B.w); o.rate = 15; if (pt < .16) o.rt += Math.sin(t * 52) * .006; } // un frémissement juste avant le coup
    else if (pose === "strike") {
      if (s < .36) add(B.s); else if (s < .74) add(B.s2 || B.s); o.rate = s < .36 ? 32 : s < .74 ? 16 : 8;
      if (B.jump) { const a = clamp(s / .34, 0, 1); o.jy += B.jump * Math.max(1, rig.as) * Math.sin(Math.PI * a); if (a < 1 && B.jump > .1) o.rt += (a - .42) * .42; }
      if (B.bite && s > .28 && s < .66) { const q = Math.sin((s - .28) * 62); o.kx += B.bite * q; o.rt += B.bite * .4 * q; } } // la gueule secoue sa prise
    else if (pose === "cast" || pose === "buff") { if (s < .78) { add(B.c); o.rate = 13; } else o.rate = 7; }
    else if (pose === "guard" || pose === "brace") { add(B.g); o.rate = 20; }
    else if (pose === "walk") { o.wk = 1; o.rate = 12; if (B.air) { o.rt = .1; o.fl = .5; } else if (!B.up) o.kx = .02; else o.lean = .06; }
    else if (pose === "talk") { o.ky = .011 * Math.sin(t * 8.7) + .006 * Math.sin(t * 13.1); o.kx = .007 * Math.sin(t * 4.3); o.lean = .028 * Math.sin(t * 2.2); o.rate = 16; } // il parle : la tête accompagne les mots
    else if (pose === "dodge") { o.lu = -.13; if (B.up) o.lean = B.leg ? -.25 : -.3; else o.rt = -.11; o.cr = B.air ? 0 : .07; o.jy = B.air ? .06 : .03; o.rate = 24; }
    else if (pose === "hurt") { add(B.h, Math.abs(v.kick || 0) > 20 ? 1.5 : 1); o.rate = 30; }
    else { const P = 8.5 + ph % 4, g = (t + ph * 3.1) % P; if (g < 1.5 && B.x) add(B.x, Math.sin(Math.PI * g / 1.5) ** 2); o.rate = 8; } // au repos : elle flaire, s'étire, remue
    if (rig.stiff) { o.fx *= .25; o.fy *= .25; o.lean *= 1.2; }
    if (rig.sting) { if (pose === "windup") { o.fx -= .1; o.fy += .05; } else if (pose === "strike" && s < .6) { o.fx += .21; o.fy -= .11; } }
    const m = ((u.sz || 1) > 1 ? .82 : 1) * (S0Calm() ? .5 : 1); if (m !== 1) for (const k of POSE_KEYS) if (k !== "q1" && k !== "q2") o[k] *= m;
    return o;
  }; }

// ── Déformation ──
function beastWarp(rig, P, X, Y, t, ph, out) {
  const B = rig.bs, I = B.i, T = rig.top, h = rig.hd; let x = X, y = Y, k;
  if (rig.fly) { const [n, sp, A, b] = rig.fly, w = n === 2 ? _sm(.1, .5, Math.abs(X)) : n ? _sm(.02, .4, -X) * _sm(.3, .5, Y) : 0; if (w) y += A * (1 + P.wind * .5 + P.fl) * w * Math.sin(t * sp * (1 + P.fl * .12) + ph - Math.abs(X) * 1.5); if (b) y += b * Math.sin(t * (sp > 8 ? 2 : sp || 1.7) + ph + 1.4); }
  // ce qui vit tout seul
  if (I.br) y += P.br * I.br * _sm(.25, .8, Y / T) * Y;
  if (I.tail && (k = _sm(.1, .5, -X / rig.as)) > 0) y += I.tail[0] * k * (1 + P.wind) * Math.sin(t * I.tail[1] + ph - X * 5) * _sm(.05, .3, Y);
  if (I.wave) x += (I.wave[0] + P.wv) * Math.sin(t * I.wave[1] + ph - Y * I.wave[2]) * _sm(.04, .75, Y / T); else if (P.wv) x += P.wv * Math.sin(t * 5 + ph - Y * 9) * _sm(.1, .9, Y / T);
  if (I.tent) { k = _sm(.06, .42, Math.abs(X) / rig.as) * _sm(.02, .3, Y); const A = I.tent[0] + P.wv * .6; x += A * Math.sin(t * I.tent[1] + Y * 8 + (X > 0 ? 0 : 2) + ph) * k; y += A * .7 * Math.cos(t * I.tent[1] * .8 + X * 9 + ph) * k; }
  if (I.legs && (k = _sm(.14, .4, Math.abs(X) / rig.as) * (1 - _sm(.4, .75, Y / T))) > 0) y += I.legs * k * (Math.max(0, Math.sin(t * 2.3 + X / rig.as * 19 + ph)) ** 3) * (1 + P.wind * 2);
  if (I.bend) { k = Y / T; x += I.bend[0] * T * k * k * Math.sin(t * I.bend[1] + ph) + .005 * Math.sin(t * 2.1 + X * 8 + Y * 6 + ph) * k; }
  if (I.drift) { k = 1 - _sm(0, .6, Y / T); x += I.drift * (1 + P.wind) * Math.sin(t * 2 + ph - Y * 7) * k; }
  if (I.hem) x += I.hem * (1 + P.wind * 1.6) * Math.sin(t * 1.7 + ph + X * 6) * (1 - _sm(0, .5, Y / T));
  if (I.puff) { k = I.puff * Math.sin(t * 2.1 + ph) * Math.sin(clamp(Y / T, 0, 1) * Math.PI); x *= 1 + k * 1.6; }
  if (I.pulse) { const c = (t * 1.05 + ph) % 1, b = I.pulse * (Math.exp(-((c - .12) ** 2) / .004) + .6 * Math.exp(-((c - .34) ** 2) / .005)); x *= 1 + b; y = T * .5 + (y - T * .5) * (1 + b); }
  if (I.twist) { x = x * (1 + I.twist * Math.sin(t * 4.2 - Y * 8 + ph)) + .02 * Math.sin(t * 2.4 + Y * 5 + ph) * Y; }
  if (I.jit) { x += I.jit * Math.sin(t * 3.1 + X * 17 + Y * 9 + ph); y += I.jit * Math.cos(t * 2.7 + X * 11 - Y * 13 + ph); }
  if (I.flt) y += I.flt[0] * (1 + Math.sin(t * I.flt[1] + ph));
  if (I.nod) y += I.nod * Math.sin(t * 1.3 + ph) * (1 - _sm(h[2] * .4, h[2] * 1.5, Math.hypot(X - h[0], Y - h[1])));
  if (P.wk && !B.air) { const l = 1 - _sm(.05, .42, Y / T), q = P.wp + X / rig.as * 9.5, hop = B === BEASTS.saut || B === BEASTS.oiseau; // les pattes avancent l'une après l'autre ; les oiseaux et les crapauds sautillent
    if (hop) y += P.wk * .1 * Math.max(1, rig.as) * Math.abs(Math.sin(P.wp * .5)); else if (I.wave || I.tent) x += P.wk * .03 * Math.sin(P.wp + X / rig.as * 7) * _sm(0, .5, Y / T); else { x += P.wk * .06 * l * Math.sin(q); y += P.wk * (.05 * l * Math.max(0, Math.cos(q)) + .012 * Math.sin(P.wp * 2) * (1 - l)); } }
  // tête, puis patte ou bras de devant
  if (P.kx || P.ky) { k = 1 - _sm(h[2] * .42, h[2] * 1.9, Math.hypot(X - h[0], Y - h[1])); x += P.kx * k; y += P.ky * k; }
  if (P.fx || P.fy) { k = 1 - _sm(.05, rig.sting ? .52 : .32, Math.hypot(X - rig.arm[0], (Y - rig.arm[1]) * .9)); x += P.fx * k; y += P.fy * k; }
  x *= 1 + P.st; y *= 1 + P.ht;
  // appuis
  const H = T * (B.up || .4), y0 = y;
  if (B.leg) { const lo = clamp(y / H, 0, 1); x += P.lu * (.62 * _sm(0, 1, lo) + (1 - lo) * (P.lu > 0 ? .95 * _sm(-.02, rig.hw, X) - .1 * _sm(-.02, rig.hw, -X) : .8 * _sm(-.02, rig.hw, -X))); } else x += P.lu;
  if (P.cr) y = y < H ? y * (1 - P.cr) : y - H * P.cr;
  if (P.lean && B.up) { const N = T * Math.max(.8, B.up + .35), s = _sm(-.12, 1, (y0 - H) / (N - H)) * (rig.stiff ? 1 : 1 - .45 * _sm(.1, .4, -X) * (1 - _sm(.62, .8, Y / T))); if (s > 0) { const a = -P.lean * s, hx = P.lu * (B.leg ? .62 : 1), hy = H * (1 - P.cr), ca = Math.cos(a), sa = Math.sin(a), dx = x - hx, dy = y - hy; if (dy > 0) { x = hx + dx * ca - dy * sa; y = hy + dx * sa + dy * ca; } } }
  if (P.bd) { k = clamp(Y / T, 0, 1.1); x += P.bd * T * .55 * k * k; y -= P.bd * P.bd * T * .28 * k * k; }
  if (P.lag) { k = 1 - clamp(Y / T, 0, 1); x -= P.lag * k * k; }
  if (P.rt) { const a = -P.rt, px = P.lu + (B.air ? 0 : (P.rt > 0 ? .28 : -.28) * rig.as), py = B.air ? T * .5 : 0, ca = Math.cos(a), sa = Math.sin(a), dx = x - px, dy = y - py; x = px + dx * ca - dy * sa; y = py + dx * sa + dy * ca; } // se cabre sur ses pattes arrière, pique sur celles de devant
  if (y < 0 && !B.air) y *= .2; // jamais sous le sol
  out[0] = x; out[1] = y + P.jy + (B.hov || 0); return out;
}
{ const f = poseWarp; poseWarp = function (rig, P, X, Y, t, ph, out) { return rig.bs ? beastWarp(rig, P, X, Y, t, ph, out) : f(rig, P, X, Y, t, ph, out); }; }
{ const f = posePass; posePass = function (units) { const r = f.apply(this, arguments); for (const [uid, e] of POSE.cells) if (e.v) { const ih = e.sp.rig.ih / (e.sp.hd || 1); e.v.air = Math.max(0, (e.P.jy || 0) + (e.rig.bs && e.rig.bs.hov || 0)) * ih; if (e.v.heavy == null) { const B = e.rig.bs; e.v.heavy = !!B && !B.air && !!(B.big || (e.u.sz || 1) > 1); e.v.slide = !!B && (B.air || B.leg !== 1 && !B.jump); } } return r; }; } // hauteur au-dessus du sol (ombre), poids (poussière)
