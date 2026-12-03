// main.js — one job: boot the game, wire the screens, stage screenshot scenes.
import { createGame, startRound, forgeCurrent, bankRound, currentWord } from './forge.js';
import { render, showScreen, banner, renderFinal } from './render.js';
import { bindInput } from './input.js';
import { sfx } from './audio.js';
import { rankTitle } from './scoring.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let game = createGame(seed);
startRound(game);

const api = {
  refresh(){ render(game, handlers); },
  typeLetter(ch){
    const tile = game.rack.find(t=>!t.used && t.ch===ch && !game.current.includes(t));
    if(tile){ game.current.push(tile); sfx.click(); } else sfx.error();
    render(game, handlers);
  },
  back(){ game.current.pop(); render(game, handlers); },
  clear(){ game.current=[]; render(game, handlers); },
  forge(){
    const r = forgeCurrent(game);
    if(r.ok){ banner('good', '🔥 FORGED! "'+r.word.toUpperCase()+'" — base '+r.base+' × '+r.mult+' = +'+r.total+' points. Its tiles are consumed and gone.'); sfx.forge(); }
    else { banner('bad', '✖ Cannot forge: '+r.reason); sfx.error(); }
    render(game, handlers);
  },
};
const handlers = bindInput(game, api);

document.getElementById('btn-start').addEventListener('click', ()=>{ showScreen('game'); banner('info','Round 1 — quota 35. Forge words, burn tiles, bank the rest.'); render(game, handlers); sfx.click(); });
document.getElementById('btn-forge').addEventListener('click', api.forge);
document.getElementById('btn-clear').addEventListener('click', api.clear);
document.getElementById('btn-bank').addEventListener('click', ()=>{
  const wasRound = game.round;
  const r = bankRound(game); sfx.bank();
  if(game.over){ renderFinal(game, rankTitle(game.totalScore, game.cleared)); showScreen('final'); }
  else { banner(r.met ? 'good' : 'info', 'Round '+wasRound+(r.met?' CLEARED ✓':' ended')+' — '+r.roundScore+' / '+r.quota+' quota, leftover bonus +'+r.bonus+'. Round '+game.round+' begins: fresh rack, higher quota.'); render(game, handlers); }
});
document.getElementById('btn-again').addEventListener('click', ()=>{ const fresh = createGame(seed + Math.floor(Math.random()*9999)); Object.assign(game, fresh); startRound(game); showScreen('game'); banner('info','New game — fresh racks, quotas 35 / 45 / 55.'); render(game, handlers); });

// ---- Screenshot staging (?shot=cover|mid|forged|end) — real game states, played forward ----
// A tiny solver used only to stage honest scenes: it finds real dictionary words
// the current rack can build, longest first, exactly as a strong player would.
import { WORDS } from './words-data.js';
function buildableWords(){
  const avail = {}; for(const t of game.rack){ if(!t.used) avail[t.ch]=(avail[t.ch]||0)+1; }
  const out = [];
  for(const w of WORDS){ if(w.length<3 || w.length>8) continue; const need={}; let ok=true; for(const ch of w){ need[ch]=(need[ch]||0)+1; if(need[ch]>(avail[ch]||0)){ ok=false; break; } } if(ok) out.push(w); }
  return out.sort((a,b)=> scoreWord(b).total - scoreWord(a).total);
}
import { scoreWord } from './scoring.js';
function forgeWord(w){
  const tiles=[]; for(const ch of w){ const t=game.rack.find(t=>!t.used && t.ch===ch && !tiles.includes(t)); if(!t) return false; tiles.push(t); }
  game.current = tiles; const r = forgeCurrent(game); game.current=[]; return r.ok;
}
function stage(name){
  if(name === 'cover' || !name){ showScreen('howto'); return; }
  showScreen('game');
  if(name === 'mid'){
    const best = buildableWords()[0] || 'ore';
    const half = best.slice(0, Math.max(3, Math.ceil(best.length*0.7)));
    for(const ch of half){ const t = game.rack.find(t=>!t.used && t.ch===ch && !game.current.includes(t)); if(t) game.current.push(t); }
    banner('info','Round 1 in progress — building "'+best.toUpperCase()+'" in the forge. Forged words burn their tiles forever.');
    render(game, handlers);
  } else if(name === 'forged'){
    let done = 0;
    for(const w of buildableWords()){ if(done>=2) break; if(forgeWord(w)) done++; }
    const last = game.forged[game.forged.length-1];
    if(last) banner('good','🔥 FORGED! "'+last.word+'" — base '+last.base+' × '+last.mult+' = +'+last.total+' points. Its tiles are consumed and gone from the rack.');
    const next = buildableWords()[0];
    if(next) for(const ch of next.slice(0,3)){ const t = game.rack.find(t=>!t.used && t.ch===ch && !game.current.includes(t)); if(t) game.current.push(t); }
    render(game, handlers);
  } else if(name === 'end'){
    for(let round=0; round<3; round++){
      for(let step=0; step<6; step++){ if(game.rack.filter(t=>!t.used).length < 3) break; const w = buildableWords()[0]; if(!w) break; forgeWord(w); if(game.roundScore >= 70) break; }
      bankRound(game);
      if(game.over) break;
    }
    renderFinal(game, rankTitle(game.totalScore, game.cleared));
    showScreen('final');
  }
}
stage(params.get('shot'));
if(!params.get('shot')) showScreen('howto');
