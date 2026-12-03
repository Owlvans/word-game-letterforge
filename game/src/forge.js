// forge.js — one job: the game state and its rules (rounds, quota, forging).
import { isWord } from './words-data.js';
import { dealRack, QUOTAS, rackHasLetters } from './rack.js';
import { scoreWord } from './scoring.js';
export function createGame(seed){
  return { seed, round:1, totalScore:0, roundScore:0, rack:[], current:[], forged:[], allForged:[], cleared:0, best:null, over:false };
}
export function startRound(game){
  game.rack = dealRack(game.round, game.seed);
  game.roundScore = 0; game.current = []; game.forged = [];
  return game;
}
export function currentWord(game){ return game.current.map(t=>t.ch).join(''); }
export function validate(game){
  const w = currentWord(game);
  if(w.length < 3) return { ok:false, reason:'too short — a word needs 3+ letters', word:w };
  if(!rackHasLetters(game.rack, w)) return { ok:false, reason:'letters not in rack', word:w };
  if(!isWord(w)) return { ok:false, reason:'not a word — the forge rejects "'+w.toUpperCase()+'"', word:w };
  return { ok:true, word:w };
}
export function forgeCurrent(game){
  const v = validate(game);
  if(!v.ok) return v;
  const s = scoreWord(v.word);
  for(const t of game.current) t.used = true; // consumed forever — the twist
  const entry = { word:v.word.toUpperCase(), ...s };
  game.forged.push(entry); game.allForged.push(entry);
  game.roundScore += s.total; game.totalScore += s.total;
  if(!game.best || s.total > game.best.total) game.best = entry;
  game.current = [];
  return { ok:true, word:v.word, ...s };
}
export function bankRound(game){
  const leftover = game.rack.filter(t=>!t.used).length;
  const bonus = leftover * 3;
  game.totalScore += bonus;
  const met = game.roundScore >= QUOTAS[game.round-1];
  if(met) game.cleared++;
  const result = { leftover, bonus, met, quota: QUOTAS[game.round-1], roundScore: game.roundScore };
  game.round++;
  if(game.round > 3) game.over = true; else startRound(game);
  return result;
}
export { QUOTAS };
