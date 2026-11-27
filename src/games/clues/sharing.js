import {gameHref} from '../../app-paths.js';
import {formatEditionDate} from '../../editions.js';
import {GAME_TITLES} from '../../game-navigation.js';
export function clueShareData(puzzle,state,origin,results=false){
 const url=new URL(gameHref('clues'),origin);url.searchParams.set('puzzle',puzzle.id);
 const text=[GAME_TITLES.clues,formatEditionDate(puzzle.editionDate)];
 if(results&&state.status==='won')text.push(`I found the answer in ${state.revealed} ${state.revealed===1?'step':'steps'}!`,`${state.score}/5 points`);
 else if(results)text.push('I explored all 5 clues. Can you solve it?');
 else text.push('Five clues. One answer. Can you solve it?');
 return {title:GAME_TITLES.clues,text:text.join('\n'),url:url.href};
}
