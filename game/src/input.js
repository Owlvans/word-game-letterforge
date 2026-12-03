// input.js — one job: mouse + keyboard input into game actions.
import { sfx } from './audio.js';
export function bindInput(game, api){
  document.addEventListener('keydown', (e)=>{
    if(document.getElementById('screen-game').classList.contains('hidden')) return;
    if(e.key === 'Enter'){ e.preventDefault(); api.forge(); }
    else if(e.key === 'Backspace'){ e.preventDefault(); api.back(); }
    else if(e.key === 'Escape'){ api.clear(); }
    else if(/^[a-zA-Z]$/.test(e.key)){ api.typeLetter(e.key.toLowerCase()); }
  });
  return {
    onRackTile(tile){ if(tile.used || game.current.includes(tile)) return; game.current.push(tile); sfx.click(); api.refresh(); },
    onForgeTile(tile){ const i = game.current.indexOf(tile); if(i>=0) game.current.splice(i,1); sfx.click(); api.refresh(); },
  };
}
