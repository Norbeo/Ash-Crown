/* Cri de guerre (29 déc.) : chaque héros a le sien (tiré de sa classe, toujours le même tant que le joueur ne l'a pas changé), lancé à chaque ultime sous le nom de la compétence.
   h.cry = cri choisi par le joueur (64 caractères au plus) ; se change dans la fenêtre du nom. */
const CRIES = {
  templier: ["Derrière moi, tous !", "La foi ne recule pas.", "Frappez. Je tiendrai."],
  revenant: ["On m'a déjà tué. Essayez encore.", "La tombe attendra.", "J'en suis revenu. Pas vous."],
  pretresse: ["Que l'Aube nous relève !", "Debout. Le jour se lève.", "Aucun de vous ce soir."],
  sorciere: ["Ronces, mes belles, à table !", "La lune me doit une faveur.", "Dansez, maintenant."],
  menestrel: ["Le dernier couplet est pour vous !", "Écoutez bien, il n'y aura pas de rappel.", "Chantez avec moi, les morts !"],
  berserker: ["DU SANG !", "Encore ! Encore !", "Ne me retenez pas !"],
  ombre: ["Vous ne verrez rien.", "Mille fois merci.", "Trop tard. C'est fait."],
  arbaletriere: ["Baissez-vous !", "Un carreau chacun. Pas de jaloux.", "Je ne rate pas deux fois. Ni une."],
  pyromancien: ["Que tout brûle !", "Levez les yeux.", "Il fait froid, non ? Plus maintenant."],
  necromancien: ["Debout, vous autres.", "La mort travaille pour moi.", "Personne ne démissionne."],
  gardien_runes: ["Par la pierre et par le nom !", "La montagne ne bouge pas.", "Lisez. C'est écrit : non."],
  medecin_peste: ["Ceci va piquer.", "J'ai un remède. Je crois.", "Respirez. Pas vous."],
  chasseur_sorcieres: ["Au bûcher !", "Vos aveux arrivent trop tard.", "Je vous cherchais partout."],
  hallebardier: ["Piques en avant !", "Pas un pas. Pas un seul.", "Serrez les rangs !"],
  exorciste: ["Hors d'ici !", "Je connais ton nom.", "Par trois fois, tais-toi !"],
};
const cryClean = t => String(t || "").replace(/[<>«»"]/g, "").replace(/\s+/g, " ").trim().slice(0, 64);
function heroCry(h) { if (!h) return ""; if (h.cry) return h.cry; const L = CRIES[h.cls]; return L ? L[hashStr(String(h.id)) % L.length] : ""; }
const cryOf = u => { const c = u && (u.duel ? u.duel.k || heroCry({ id: u.duel.n, cls: u.duel.c }) : u.side === "h" && heroCry(heroById(u.hid))); return c ? `« ${c} »` : u ? u.name : ""; };
{ const r0 = ACT.rename; ACT.rename = id => { const r = r0(id), h = heroById(id), b = $("#modal .box"); if (!h || !b) return r; const t = b.querySelector("h2"); if (t) t.textContent = "Son nom et son cri"; const row = b.querySelector(".cenrow"); if (!row) return r;
    row.insertAdjacentHTML("beforebegin", `<label class="crylab" for="cename">Son nom</label>`);
    row.insertAdjacentHTML("afterend", `<label class="crylab" for="hcry">Son cri de guerre, à chaque ultime</label><div class="row cenrow"><input class="cename cry" id="hcry" maxlength="64" value="${esc(heroCry(h))}" autocomplete="off" spellcheck="false" enterkeyhint="done"><button class="btn ghost sm" data-a="cryRoll" data-v="${h.cls}" aria-label="Proposer un cri" title="Proposer un cri">${ico("dice", "#e8c878", 36)}</button></div>`);
    const i = b.querySelector("#hcry"); i.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") ACT.rnSave(h.id); }; return r; };
  ACT.cryRoll = c => { const i = $("#hcry"), L = (CRIES[c] || []).filter(t => i && t !== i.value); if (i && L.length) i.value = L[Math.floor(Math.random() * L.length)]; };
  const s0 = ACT.rnSave; ACT.rnSave = id => { const h = heroById(id), i = $("#hcry"); if (h && i) { const t = cryClean(i.value); if (t && t !== heroCry(h)) h.cry = t; else if (!t) delete h.cry; } return s0(id); }; }
// sur la page du héros, sous son nom
{ const h0 = SCREENS.hero.html; SCREENS.hero.html = function (id) { const s = h0.apply(this, arguments), h = heroById(id), c = heroCry(h); return c ? s.replace(/(<div class="hid"><h1[\s\S]*?<\/h1>)/, (m, a) => `${a}<div class="hcry" data-a="rename" data-v="${h.id}">${frTypo(`« ${esc(c)} »`)}</div>`) : s; }; }
