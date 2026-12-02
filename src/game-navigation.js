import {appPath,gameHref} from './app-paths.js';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const GAME_NAMES={flashback:'PumaFlashback',clues:'Teka, Ano ’To?',budget:'Higher or Lower','highest-to-lowest':'Highest to Lowest'};
export const GAME_TITLES={flashback:'PumaFlashback: The PumaPodcast History Quiz',clues:'Teka, Ano ’To? The PumaPodcast Clue Game'};
export function gamesNavigationHtml(active){
 return `<header class="newsgames-header"><a class="newsgames-wordmark" href="${esc(appPath())}" aria-label="NewsGames home"><img class="newsgames-logo" src="${esc(appPath('brand/newsgames-logo.svg'))}" width="170" height="38" alt="NewsGames"></a><nav class="games-navigation" aria-label="NewsGames">${Object.entries(GAME_NAMES).map(([id,label])=>`<a href="${esc(gameHref(id))}" ${id===active?'aria-current="page"':''}>${esc(label)}</a>`).join('')}</nav></header>`;
}
export function editionNavigationHtml({id,label,options,previous,next,previousLabel='Older',nextLabel='Newer'}){
 const link=(item,text,side)=>item?`<a class="edition-${side}" href="${esc(item.href)}" aria-label="${esc(text+': '+item.label)}">${side==='older'?'&#8592; ':''}${esc(text)}${side==='newer'?' &#8594;':''}</a>`:`<span class="edition-unavailable" aria-disabled="true">${side==='older'?'&#8592; ':''}${esc(text)}${side==='newer'?' &#8594;':''}</span>`;
 return `<nav class="edition-navigation" aria-label="${esc(label)} navigation">${link(previous,previousLabel,'older')}<label for="${esc(id)}"><span>${esc(label)}</span><select id="${esc(id)}" aria-label="${esc(label)}">${options.map(item=>`<option value="${esc(item.value)}" ${item.selected?'selected':''}>${esc(item.label)}</option>`).join('')}</select></label>${link(next,nextLabel,'newer')}</nav>`;
}
