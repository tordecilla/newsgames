import {normalizeAnswer} from './engine.js';
export function validateClueContent(event){
 if(!event||!/^[a-z0-9-]+$/.test(event.id||''))throw new Error('A clue puzzle needs a stable lowercase ID.');
 for(const field of ['answer','prompt','type','category','explanation'])if(typeof event[field]!=='string'||!event[field].trim()||event[field].length>(field==='explanation'?3000:250))throw new Error(`The clue puzzle needs a valid ${field}.`);
 for(const field of ['clues','connections'])if(!Array.isArray(event[field])||event[field].length!==5||!event[field].every(value=>typeof value==='string'&&value.trim()&&value.length<=1500))throw new Error(`Provide exactly five nonempty ${field}.`);
 if(new Set(event.clues.map(value=>value.trim().toLowerCase())).size!==5)throw new Error('The five clues must be different.');
 if(!Array.isArray(event.aliases)||!event.aliases.length||event.aliases.length>40||!event.aliases.every(value=>typeof value==='string'&&normalizeAnswer(value)&&value.length<=250)||!event.aliases.some(value=>normalizeAnswer(value)===normalizeAnswer(event.answer)))throw new Error('Accepted answers must include the canonical answer.');
 return event;
}
