/* ═══════════════════════ Écran-titre et nouvelle partie ═══════════════════════ */
const GAME_URL = "https://norbeo.github.io/Ash-Crown/";
const PWA = { prompt: null,
  standalone: HASWIN && ((window.matchMedia && (matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches)) || navigator.standalone === true),
  framed: HASWIN && (() => { try { return window.top !== window.self; } catch (e) { return true; } })(),
  ios: HASWIN && (/iphone|ipad|ipod/i.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)),
  android: HASWIN && /android/i.test(navigator.userAgent || "") };
if (HASWIN) { addEventListener("beforeinstallprompt", e => { e.preventDefault(); PWA.prompt = e; if (UI.screen === "title" || UI.screen === "options") refresh(); }); addEventListener("appinstalled", () => { PWA.prompt = null; toast("Cinderealm est installé !", "good"); }); }
SCREENS.title = {
  noHud: 1, noNav: 1,
  scene: () => () => { }, // le décor peint (.tl-art) couvre tout : rien à dessiner dessous
  html: () => {
    const has = !!load();
    return `<div class="titlebox"><div class="tl-art"></div><div class="bootembers">${"<i></i>".repeat(14)}</div><div class="tl-a">
      <div class="bootkick">Une épopée dark fantasy</div><h1 class="logo gtitle">Cinderealm<small>Le dernier bastion</small></h1>
      <p class="lore" style="max-width:460px;margin:6px 0 14px">Un royaume maudit. Une couronne brisée. Des héros perdus, et vous pour les mener dans l'ombre.</p></div><div class="tl-b">
      ${has ? (() => { const d = load(); const ch = REGIONS.filter(r => d.prog && d.prog[r.id] && d.prog[r.id].clears).length, top = (d.heroes || []).slice().sort((a, b) => b.lvl - a.lvl)[0];
        return `<div class="panel" style="padding:8px 14px;margin-bottom:8px;max-width:340px;text-align:left"><div class="small"><b class="gold">${(() => { const n = REGIONS.filter(r => r.id !== "abime").length; return ch >= n ? "Histoire terminée" : "Chapitre " + roman(Math.min(n, ch + 1)); })()}</b> · ${(d.heroes || []).length} héros${top ? ` · ${esc(top.name.split(" ")[0])} niv ${top.lvl}` : ""}</div><div class="tiny dim">${d.run ? "Une expédition est en cours." : "Le Bastion vous attend."}</div></div>`; })() : ""}
      ${has ? `<button class="btn main tlb" data-a="continue">Continuer</button>` : ""}
      <button class="btn ${has ? "dark" : "main"} tlb" data-a="newgame">Nouvelle partie</button>
      ${typeof PD !== "undefined" && PD.on ? `<button class="btn ghost" data-a="pdBoards">${ico("trophy")}Classements</button>` : PWA.standalone ? "" : `<button class="btn ghost" data-a="install">Installer le jeu</button>`}
      <p class="tiny dim" style="margin-top:10px">${typeof PD !== "undefined" && PD.on ? "Partie sauvegardée en ligne sur PlayDrop" : "Sauvegarde sur cet appareil · jouable hors ligne"}</p>
    </div></div>`;
  },
  mount: () => { audioInit(); },
};
ACT.continue = () => { S = load(); if (!S) return; dailyCheck(); weekCheck(); seasonCheck(); musicPlay("bastion"); const bank = idleBank(); if (S.run) go("map"); else go("bastion"); if (bank >= 10) toast(`${ico("furnace", "#ff9a3a")} La Fonderie a produit <b>${bank} or</b> en votre absence.`, "good"); };
ACT.ngDiff = k => { NG.diff = k; refresh(); };
ACT.newgame = () => { const go2 = () => { NG.step = 0; NG.hard = false; NG.diff = NG.diff || "normal"; NG.pets = rollStarterPets(3); NG.pet = NG.pets[0]; NG.petRolls = NG_PET_ROLLS; NG.cls = rollStartParty(); NG.heroes = NG.cls.map(c => makeHero(c)); NG.rolls = NG_ROLLS; go("newgame"); musicPlay("titre"); }; if (load()) confirmBox("Une partie existe déjà sur cet appareil. Elle sera <b>effacée</b>.", go2, { yes: "Recommencer" }); else go2(); };
ACT.install = async () => {
  if (PWA.prompt) { PWA.prompt.prompt(); try { await PWA.prompt.userChoice; } catch (e) { } PWA.prompt = null; refresh(); return; }
  let how;
  if (PWA.framed) how = `<p>Ici, le jeu est affiché dans un aperçu : il ne peut pas s'installer depuis cette page.</p><p>Ouvrez le jeu sur son site, puis installez-le :</p><p style="text-align:center"><a class="btn main" href="${GAME_URL}" target="_blank" rel="noopener">${ico("map")}Ouvrir le jeu</a></p><p class="small dim" style="text-align:center">${GAME_URL}</p>`;
  else if (PWA.ios) how = `<ol><li>Ouvrez cette page dans <b>Safari</b>.</li><li>Touchez le bouton <b>Partager</b> (le carré avec une flèche vers le haut).</li><li>Choisissez <b>« Sur l'écran d'accueil »</b>, puis <b>Ajouter</b>.</li></ol>`;
  else if (PWA.android) how = `<ol><li>Ouvrez cette page dans <b>Chrome</b>.</li><li>Touchez le menu <b>⋮</b> en haut à droite.</li><li>Choisissez <b>« Installer l'application »</b> (ou « Ajouter à l'écran d'accueil »).</li></ol>`;
  else how = `<ol><li>Dans <b>Chrome</b> ou <b>Edge</b>, cliquez sur l'icône d'installation à droite de la barre d'adresse (un écran avec une flèche).</li><li>Ou menu <b>⋮</b> → <b>« Installer Cinderealm »</b>.</li></ol>`;
  modal(`<h2>${ico("install", "#e8c878")} Installer le jeu</h2>${how}<p class="small dim">Une fois installé, le jeu s'ouvre en plein écran depuis l'écran d'accueil et fonctionne hors connexion. Votre sauvegarde reste sur l'appareil.</p>`);
};

const NG = { step: 0, pet: "loup", pets: [], petRolls: 0, hard: false, cls: [], heroes: [], rolls: 0 };
const NG_ROLLS = 3, NG_PET_ROLLS = 1;
SCREENS.newgame = {
  noHud: 1, noNav: 1,
  scene: () => backdrop("titre", { dark: .35, align: .6 }),
  html: () => {
    if (NG.step === 0) return `<div style="min-height:100%;display:flex;align-items:center;justify-content:center;padding:20px" data-a="ngNext"><div class="storybox">${STORY.intro.map((l, i) => `<p style="animation:fade 1.2s ${i * 1.4}s both">${l}</p>`).join("")}<p class="tiny dim" style="animation:fade 1s 4.4s both;font-style:normal;margin-top:24px">Touchez pour continuer</p></div></div>`;
    if (NG.step === 1) {
      const pets = NG.pets, P = PETS[NG.pet], R = ROLES[P.role]; // l'image d'abord : la bête choisie en grand, les deux autres dessous
      return `<div class="wrap ngw"><h1>Votre premier compagnon</h1>
      <div class="hstage sheet pet ngpet" style="--rc:${R.c}"><div class="hart">${canvasSlotHD("pet:" + NG.pet, 360, 270, 2.5)}</div><div class="hid"><h2>${P.n}</h2><p>${ico(R.ic, R.c, 17)}<span style="color:${R.c}">${R.n}</span></p></div></div>
      <div class="ngpick">${pets.map(k => `<button class="ngp ${NG.pet === k ? "on" : ""}" data-a="ngPet" data-v="${k}">${canvasSlotHD("pet:" + k, 118, 88, 2.5)}<b>${PETS[k].n}</b></button>`).join("")}</div>
      <p class="lore ngd">${P.d}</p>
      <div class="ngsk">${P.sk.map((k, i) => `<button class="skl" data-a="ngPetInfo" data-v="${NG.pet}">${petSkIco(NG.pet, i, k, "#e8c878")}<div><b>${k.n}</b><div class="tiny">${petSkillText(Object.assign(i === 1 && !k.every ? { every: 3 } : {}, petSkScaled(k, P.rank || 1), i === 0 && P.sk[1] ? { base: 1 } : {}), NG.pet)}</div></div></button>`).join("")}</div>
      ${NG.petRolls ? `<div class="row" style="justify-content:center"><button class="btn ghost sm" data-a="ngPetRoll">${ico("dice")}Voir d'autres bêtes</button></div>` : ""}
      <div class="stickybar"><button class="btn main" data-a="ngNext">Choisir ce compagnon</button></div></div>`;
    }
    const RK = { tank: 0, dps: 1, soutien: 2, soin: 3 }, O = NG.heroes.map((h, i) => i).sort((a, b) => RK[CLASSES[NG.heroes[b].cls].role] - RK[CLASSES[NG.heroes[a].cls].role]);
    return `<div class="wrap ngw"><h1>Votre compagnie</h1><p class="lore ngd">Quatre âmes ont répondu à l'appel. Touchez un héros pour le connaître.</p>
      <div class="xpstage ngstage" style="--bg:url(${artUrl("bg_port")})"><div class="partyrow xpparty">${O.map(i => { const h = NG.heroes[i], C = CLASSES[h.cls], R = ROLES[C.role]; return `<div class="xpcard" data-a="ngInfo" data-v="${i}"><div class="xpg" style="color:${R.c}">${R.n}</div>${canvasSlotHD("hero:" + i, 150, 188, 2.4)}<div class="xpn">${esc(h.name.split(" ")[0])}</div><div class="tiny dim">${C.n}</div>${NG.rolls ? `<button class="btn ghost sm ngdie" data-a="ngReroll" data-v="${i}" aria-label="Autre recrue">${ico("dice")}</button>` : ""}</div>`; }).join("")}</div></div>
      <div class="row ngroll">${NG.rolls ? `<button class="btn ghost sm" data-a="ngRollAll">${ico("dice")}Changer les quatre</button><span class="tiny dim">encore ${NG.rolls} tirage${NG.rolls > 1 ? "s" : ""}</span>` : `<span class="tiny dim">Voici vos quatre héros. D'autres viendront à la Taverne.</span>`}</div>
      <div class="ngdf"><h3>Difficulté</h3><div class="ngseg">${Object.keys(DIFFS).map(k => `<button class="btn ${NG.diff === k ? "gold" : ""}" data-a="ngDiff" data-v="${k}">${DIFFS[k].n}</button>`).join("")}</div><p class="small">${DIFFS[NG.diff].d}</p>
      <details class="lmore" ${NG.hard ? "open" : ""}><summary>Mode Hardi</summary><label class="row" style="cursor:pointer;flex-wrap:nowrap;margin-top:6px"><input type="checkbox" id="ng-hard" ${NG.hard ? "checked" : ""}><span class="small">Les héros tombés meurent pour de bon. Pour les vétérans.</span></label></details></div>
      <div class="stickybar"><button class="btn ghost" data-a="ngBack">Retour</button><button class="btn main" data-a="ngStart">Prendre la route</button></div></div>`;
  },
  mount: () => {
    fillCanvases($("#view"), (c, id) => { const [k, v] = id.split(":"); if (k === "pet") paintPet(c, v, 0); if (k === "hero") paintHero(c, NG.heroes[+v], true); }); fitText("#view .ngpet h2,#view .ngstage .xpn");
    const hb = $("#ng-hard"); if (hb) hb.onchange = () => NG.hard = hb.checked;
  },
};
ACT.ngNext = () => { NG.step++; refresh(); };
ACT.ngBack = () => { NG.step = 1; refresh(); };
ACT.ngPet = v => { NG.pet = v; refresh(); };
ACT.ngReroll = (i, el, e) => { if (e && e.stopPropagation) e.stopPropagation(); if (!NG.rolls) return; i = +i; NG.rolls--; const c = rollStartClass(i, NG.cls.filter((_, j) => j !== i).concat(NG.cls[i])); NG.cls[i] = c; NG.heroes[i] = makeHero(c); sfx("coin"); refresh(); };
ACT.ngInfo = i => heroSheet(NG.heroes[+i], `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn main" data-a="closeModal">Fermer</button></div>`);
ACT.ngPetInfo = (k, el, e) => { e && e.stopPropagation(); petSheet(k, `<div class="row" style="justify-content:flex-end;gap:6px;margin-top:12px"><button class="btn ghost" data-a="closeModal">Fermer</button><button class="btn main" data-a="ngPetPick" data-v="${k}">Choisir ${PETS[k].n}</button></div>`); };
ACT.ngPetPick = k => { NG.pet = k; closeModal(); refresh(); };
ACT.ngRollAll = () => { if (!NG.rolls) return; NG.rolls--; NG.cls = rollStartParty(); NG.heroes = NG.cls.map(c => makeHero(c)); sfx("coin"); refresh(); };
ACT.ngPetRoll = () => { if (!NG.petRolls) return; NG.petRolls--; const old = NG.pets; let pool = PET_IDS.filter(p => PETS[p].starter && !old.includes(p)); RNG.shuffle(pool); NG.pets = pool.concat(RNG.shuffle(old.slice())).slice(0, 3); NG.pet = NG.pets[0]; sfx("coin"); refresh(); };
ACT.ngStart = () => {
  newGame(NG.pet, { hardcore: NG.hard, diff: NG.diff, classes: NG.cls, heroes: NG.heroes });
  // droit à l'aventure : la première expédition part aussitôt (la scène du chapitre se passe au Bastion), le Bastion se découvre au retour, du butin plein les mains
  UI.expe = null; UI.expePane = "dest"; save(); sfx("bell"); go("expe"); ACT.launch(); if (!S.run) { musicPlay("bastion"); go("bastion"); }
  S.guideSeen = S.guideSeen || {}; S.guideSeen.porte = 1; // plus de fenêtre d'accueil : l'objectif du Bastion montre la Porte, le premier combat s'apprend en jouant
};
