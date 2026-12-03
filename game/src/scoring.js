// scoring.js — one job: turn a forged word into points.
import { LETTER_VALUES } from './words-data.js';
export function letterSum(word){ return [...word.toLowerCase()].reduce((s,ch)=>s+(LETTER_VALUES[ch]||0),0); }
export function lengthBonus(word){ const n=word.length; return n>=7?3 : n===6?2 : n===5?1.5 : 1; }
export function scoreWord(word){ const base=letterSum(word); const mult=lengthBonus(word); return { base, mult, total: Math.round(base*mult) }; }
export function rankTitle(total, cleared){ if(cleared===3 && total>=170) return 'Grand Forgemaster'; if(cleared===3) return 'Master of the Forge'; if(cleared>=2) return 'Journeyman Smith'; if(cleared>=1) return 'Apprentice Smith'; return 'Keeper of Cold Ashes'; }
