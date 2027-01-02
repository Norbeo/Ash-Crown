/* Succès accomplis, à annoncer (1er janv. 2027). Avant, endRun vérifiait les succès puis finishRun revérifiait pour les annoncer : la seconde liste était toujours vide, et 74 succès tombaient en silence.
   S.achNew garde ce qui n'a pas encore été montré ; achTake() le rend et le vide (bilan d'expédition ou bandeau du Bastion, 37_974). */
{ const c0 = checkAchievements; checkAchievements = function () { const out = c0.apply(this, arguments); if (out.length && S) S.achNew = (S.achNew || []).concat(out.map(a => a.id)); return out; }; }
function achTake() { const L = (S && S.achNew || []).map(id => ACHIEVEMENTS.find(a => a.id === id)).filter(Boolean); if (S) S.achNew = []; return L; }
