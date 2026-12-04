// rack.js — one job: deal a rack that always hides real words.
// A rack is built from the letters of 3 seed words plus a few extra tiles,
// so a playable solution always exists even though tiles never refill.
import { WORDS } from './words-data.js';
const SEED_POOL = ['forge','flame','stone','amber','craft','blaze','ember','golden','hammer','silver','bronze','copper','meadow','harbor','willow','falcon','velvet','garnet','topaz','quartz','crystal','lantern','meadow','saddle','basket','candle','bridge','garden','market','winter','summer','autumn','river','ocean','forest','mountain','valley','meadow','planet','rocket','sailor','farmer','baker','weaver','potter','mason','smith','archer','hunter','fisher','miner','plow','anvil'];
const EXTRA = 'aeiourstln';
export function mulberry(seed){ let a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export function dealRack(round, seed){
  const rnd = mulberry(seed + round*7919);
  const picks = [];
  let total = 0;
  while(total <= 8){ const w = SEED_POOL[Math.floor(rnd()*SEED_POOL.length)]; if(picks.includes(w)) continue; picks.push(w); total += w.length; }
  let letters = picks.join('').split('');
  while(letters.length < 14){ letters.push(EXTRA[Math.floor(rnd()*EXTRA.length)]); }
  letters = letters.slice(0,14);
  for(let i=letters.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [letters[i],letters[j]]=[letters[j],letters[i]]; }
  return letters.map((ch,i)=>({ id: round+'-'+i, ch, used:false }));
}
export const QUOTAS = [35, 45, 55];
export function rackHasLetters(rack, word){
  const avail = {};
  for(const t of rack){ if(!t.used) avail[t.ch]=(avail[t.ch]||0)+1; }
  for(const ch of word.toLowerCase()){ if(!avail[ch]) return false; avail[ch]--; }
  return true;
}
/** True when the rack's unused tiles can still form at least one dictionary word. */
export function anyWordPossible(rack){
  const avail = {};
  for(const t of rack){ if(!t.used) avail[t.ch]=(avail[t.ch]||0)+1; }
  for(const w of WORDS){
    if(w.length < 3) continue;
    const need = {}; let ok = true;
    for(const ch of w){ need[ch]=(need[ch]||0)+1; if(need[ch] > (avail[ch]||0)){ ok=false; break; } }
    if(ok) return true;
  }
  return false;
}
export { WORDS };
