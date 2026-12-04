// render.js — one job: draw the state into the page (tiles, HUD, log, banners).
import { LETTER_VALUES, isWord } from './words-data.js';
import { QUOTAS, anyWordPossible } from './rack.js';
import { scoreWord } from './scoring.js';
const $ = id => document.getElementById(id);
export function showScreen(name){
  for(const id of ['screen-howto','screen-game','screen-final']) $(id).classList.toggle('hidden', id !== 'screen-'+name);
}
export function tileEl(tile, onClick){
  const el = document.createElement('div');
  el.className = 'tile' + (tile.used ? ' used' : '');
  el.innerHTML = tile.ch.toUpperCase() + '<small>'+(LETTER_VALUES[tile.ch]||0)+'</small>';
  if(onClick) el.addEventListener('click', ()=>onClick(tile));
  return el;
}
let displayedScore = 0;
export function countUpScore(target){
  const el = $('hud-score'); const from = displayedScore; displayedScore = target;
  if(from === target || target === 0){ el.textContent = target; return; }
  const t0 = performance.now();
  (function step(now){ const p = Math.min(1,(now-t0)/350); el.textContent = Math.round(from + (target-from)*p); if(p<1 && displayedScore===target) requestAnimationFrame(step); else el.textContent = target; })(t0);
}
export function render(game, handlers){
  $('hud-round').textContent = Math.min(game.round,3)+' / 3';
  countUpScore(game.totalScore);
  const quota = QUOTAS[Math.min(game.round,3)-1];
  $('hud-quota').textContent = game.roundScore+' / '+quota;
  $('quota-fill').style.width = Math.min(100, Math.round(game.roundScore/quota*100))+'%';
  $('hud-tiles').textContent = game.rack.filter(t=>!t.used).length;
  $('hud-words').textContent = game.allForged.length;
  const slot = $('forge-slot'); slot.innerHTML='';
  if(game.current.length===0){ slot.innerHTML='<span class="placeholder">Click tiles or type to build a word…</span>'; }
  else for(const t of game.current){ const el=tileEl(t, handlers.onForgeTile); el.classList.add('in-forge'); slot.appendChild(el); }
  const w = game.current.map(t=>t.ch).join('');
  const slotEl = $('forge-slot');
  slotEl.style.boxShadow = w.length===0 ? 'none' : '0 0 '+(10+w.length*7)+'px rgba(255,122,38,'+Math.min(.85,.25+w.length*.09)+'), inset 0 0 18px rgba(255,122,38,.25)';
  $('forge-preview').innerHTML = w.length===0 ? 'Build a word of 3+ letters' :
    w.length<3 ? ('<b>'+w.toUpperCase()+'</b> — '+w.length+' letters • too short, needs 3+') :
    !isWord(w) ? ('<b>'+w.toUpperCase()+'</b> — '+w.length+' letters • ✖ not a word, the forge will reject it (0 pts)') :
    ('<b>'+w.toUpperCase()+'</b> — '+w.length+' letters • would score <b>'+scoreWord(w).total+' pts</b> (base '+scoreWord(w).base+' × '+scoreWord(w).mult+')');
  const hint = $('dead-hint');
  const left = game.rack.filter(t=>!t.used).length;
  if(left === 0){ hint.textContent = 'Rack empty — bank to finish the round.'; hint.classList.remove('hidden'); }
  else if(!anyWordPossible(game.rack)){ hint.textContent = '🔥 No word left in this rack — bank your tiles for +'+(left*3)+' and move on.'; hint.classList.remove('hidden'); }
  else hint.classList.add('hidden');
  const rack = $('rack'); rack.innerHTML='';
  for(const t of game.rack){ const el = tileEl(t, handlers.onRackTile); if(game.current.includes(t)) el.classList.add('inuse'); rack.appendChild(el); }
  const log = $('log'); log.innerHTML='';
  if(game.forged.length===0) log.innerHTML='<span class="log-empty">Nothing forged yet — your words will appear here with their points.</span>';
  else for(const f of game.forged){ const c=document.createElement('span'); c.className='log-chip'; c.innerHTML=f.word+' <b>+'+f.total+'</b>'; log.appendChild(c); }
}
export function banner(kind, text){ const b=$('banner'); b.className='banner '+kind; b.textContent=text; b.classList.remove('hidden'); }
export function renderFinal(game, rank){
  $('final-score').textContent = game.totalScore;
  $('final-words').textContent = game.allForged.length;
  $('final-best').textContent = game.best ? game.best.word+' (+'+game.best.total+')' : '—';
  $('final-rounds').textContent = game.cleared+' / 3';
  $('final-rank').textContent = 'Rank: '+rank;
  $('final-title').textContent = game.cleared===3 ? 'FORGE COMPLETE — ALL QUOTAS MET' : 'THE FORGE COOLS';
  const list=$('final-list'); list.innerHTML='';
  for(const f of game.allForged){ const c=document.createElement('span'); c.className='log-chip'; c.innerHTML=f.word+' <b>+'+f.total+'</b>'; list.appendChild(c); }
}
