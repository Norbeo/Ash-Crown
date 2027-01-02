/* Revenir en arrière rend toujours une fenêtre à jour : la fiche d'un héros, celle d'un objet, le butin et la relève sont recomposés au retour,
   quelle que soit l'action qui les a ouverts (favori, amélioration, enchantement…). Avant, on retombait parfois sur une ancienne copie. */
{ const fresh = (a, v) => { if (typeof MNAV !== "undefined" && MNAV.cur && !$("#modal").hidden) MNAV.cur.act = { a, v }; };
  const hs = heroSheet; heroSheet = function (h, foot) { const r = hs.apply(this, arguments); if (h && h.id && !foot) fresh("heroInfo", h.id); return r; };
  const ps = petSheet; petSheet = function (id, foot) { const c = MNAV.cur, r = ps.apply(this, arguments); if (!foot && MNAV.cur !== c) fresh("petInfo", id); return r; };
  for (const a of ["itemInfo", "butin", "relief", "runBag", "resPanel", "gemPick", "engraveList", "merchant", "bounty", "visitor", "setHunt", "evkOpen", "xpPet", "upXfer", "duel"]) { const f = ACT[a]; if (f) ACT[a] = function (v) { const c = MNAV.cur, r = f.apply(this, arguments); if (MNAV.cur !== c) fresh(a, v); return r; }; } } // (si rien ne s'est ouvert, la fenêtre présente garde la sienne)
