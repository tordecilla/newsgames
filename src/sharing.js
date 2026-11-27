import {gameHref} from './app-paths.js';
import {GAME_TITLES} from './game-navigation.js';
export const SITE_TITLE=GAME_TITLES.flashback;
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function shareDestinations(data){
 const text=`${data.text}\n${data.url}`;
 return [{label:'WhatsApp',url:`https://wa.me/?text=${encodeURIComponent(text)}`},{label:'Facebook',url:`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(data.url)}`},{label:'X',url:`https://twitter.com/intent/tweet?text=${encodeURIComponent(data.text)}&url=${encodeURIComponent(data.url)}`},{label:'Email',url:`mailto:?subject=${encodeURIComponent(data.title)}&body=${encodeURIComponent(text)}`}];
}
export function quizShareData(puzzle,answers,origin,results=false){
 const url=new URL(gameHref('flashback'),origin);url.searchParams.set('puzzle',puzzle.id);
 const date=new Intl.DateTimeFormat('en',{dateStyle:'long',timeZone:'UTC'}).format(new Date(`${puzzle.date}T00:00:00Z`));
 const lines=[SITE_TITLE,date];
 if(results){
  const total=puzzle.events.reduce((sum,event,index)=>sum+(event.points??2+Math.floor(index/2)),0);
  lines.push(`${answers.reduce((sum,answer)=>sum+answer.points,0)}/${total} points · ${answers.filter(answer=>answer.correct).length} of 8 correct`,answers.map(answer=>answer.correct?'🟩':'🟥').join(''));
 }else if(puzzle.title!==date)lines.push(puzzle.title);
 return {title:SITE_TITLE,text:lines.join('\n'),url:url.href};
}
export function sharingHtml(results=false,labels={}){
 const title=results?(labels.results||'Share results'):(labels.quiz||'Share quiz');
 return `<div class="quiz-sharing" aria-label="${escapeHtml(title)}"><button type="button" data-share="${results?'results':'quiz'}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V3m-4 4 4-4 4 4M5 12v8h14v-8"/></svg>${escapeHtml(title)}</button><button type="button" data-copy="${results?'results':'quiz'}">${results?'Copy results':'Copy link'}</button><span class="share-status" role="status"></span><textarea class="share-fallback" aria-label="Text to copy" rows="4" readonly hidden></textarea></div>`;
}
export function bindSharing(root,getData,nav=navigator,labels={}){
 async function copy(container,data,results){
  const text=results?`${data.text}\n${data.url}`:data.url;
  try{if(!nav.clipboard?.writeText)throw new Error('Clipboard unavailable');await nav.clipboard.writeText(text);container.querySelector('.share-status').textContent=results?'Results copied.':'Link copied.';}
  catch{const input=container.querySelector('.share-fallback');input.hidden=false;input.value=text;input.focus();input.select();container.querySelector('.share-status').textContent='Select and copy the text below.';}
 }
 function openSharePanel(data,results){
  document.querySelector('#quiz-share-dialog')?.remove();
  const dialog=document.createElement('dialog');dialog.id='quiz-share-dialog';dialog.className='quiz-share-dialog';dialog.setAttribute('aria-labelledby','share-heading');
  const host=new URL(data.url).hostname,local=['127.0.0.1','localhost','[::1]'].includes(host);
  dialog.innerHTML=`<h2 id="share-heading">${escapeHtml(results?(labels.results||'Share results'):(labels.quiz||'Share quiz'))}</h2><p>${escapeHtml(data.title)}</p>${local?'<p class="share-local-note">This preview is running locally. Its links open only on this computer until the quiz is hosted on a public website.</p>':''}<div class="share-destinations">${shareDestinations(data).map(item=>`<a href="${escapeHtml(item.url)}" ${item.label==='Email'?'':'target="_blank" rel="noopener noreferrer"'}>${item.label} &#8599;</a>`).join('')}</div><div class="quiz-sharing"><button type="button" data-panel-copy>${results?'Copy results':'Copy link'}</button>${nav.share?'<button type="button" data-native-share>More sharing options</button>':''}<span class="share-status" role="status"></span><textarea class="share-fallback" aria-label="Text to copy" rows="4" readonly hidden></textarea></div><button class="share-close" type="button">Close</button>`;
  const container=dialog.querySelector('.quiz-sharing');
  dialog.querySelector('[data-panel-copy]').onclick=()=>copy(container,data,results);
  dialog.querySelector('[data-native-share]')?.addEventListener('click',async()=>{try{await nav.share(data);}catch(error){if(error.name!=='AbortError')await copy(container,data,results);}});
  dialog.querySelector('.share-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove());document.body.append(dialog);dialog.showModal();
 }
 root.querySelectorAll('[data-share],[data-copy]').forEach(button=>button.onclick=async()=>{
  const container=button.closest('.quiz-sharing'),results=(button.dataset.share||button.dataset.copy)==='results',data=getData(results);
  container.querySelector('.share-status').textContent='';button.disabled=true;
  try{
   if(button.hasAttribute('data-share'))openSharePanel(data,results);
   else await copy(container,data,results);
  }finally{button.disabled=false;}
 });
}
