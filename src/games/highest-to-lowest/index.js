import '../../style.css';
import '../../game-navigation.css';
import './style.css';
import {gameHref} from '../../app-paths.js';
import {gamesNavigationHtml} from '../../game-navigation.js';
import {describeBudgetSource} from '../budget/sources.js';
import {puzzle} from './content.js';
import {moveCard,evaluateOrder,restoreState} from './engine.js';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source=describeBudgetSource(puzzle),key=`highest-to-lowest:${puzzle.id}`,reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let state=restoreState(puzzle.cards,null),drag=null,copied=false;
try{state=restoreState(puzzle.cards,JSON.parse(localStorage.getItem(key)));}catch{}
const drawings={
 library:'<path d="M14 25c18-6 32-3 46 8 14-11 28-14 46-8v72c-18-6-32-3-46 8-14-11-28-14-46-8V25Zm46 8v72M27 43c8-2 14 0 21 4m-21 9c8-2 14 0 21 4m24-13c7-4 13-6 21-4m-21 17c7-4 13-6 21-4"/>',
 space:'<path d="M47 77C32 42 62 16 99 12c-3 38-29 68-64 53m12 12-12-12M49 43 27 40 13 62l24 3m32 6 3 23-24 14-1-24M32 84l-17 22 24-15"/><circle cx="76" cy="36" r="9"/>',
 gab:'<path d="M18 46h49l29-18 11 20-30 24c-9 30-46 37-60 15-9-14-5-29 1-41ZM36 59h21M97 45l7 12M22 109h66"/><circle cx="42" cy="78" r="8"/>',
 sports:'<path d="M31 16h58v32c0 27-58 27-58 0V16Zm0 9H14v20c0 13 10 20 24 20m51-40h17v20c0 13-10 20-24 20M60 70v28M37 107h46M45 98h30"/>',
 film:'<rect x="14" y="21" width="92" height="78" rx="3"/><path d="M34 21v78m52-78v78M14 38h20m-20 22h20m-20 22h20m52-44h20M86 60h20M86 82h20M48 42l24 18-24 18V42Z"/>',
};
const art=card=>`<svg class="ranking-art" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[card.id]}</svg>`;
const money=n=>`₱${n.toLocaleString('en-PH')}`;
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
document.title=`${puzzle.title} · Highest to Lowest · NewsGames`;
document.querySelector('#app').innerHTML=`<main class="quiz ranking-game">${gamesNavigationHtml('highest-to-lowest')}<header class="ranking-heading"><div><h1>Highest to Lowest</h1><p>${source.label} · ${source.status} Philippine budget</p></div><button id="ranking-rules" class="ranking-text-button">How to play</button></header><section class="ranking-intro"><h2>${puzzle.title}</h2><p>Arrange five agencies from the highest allocation to the lowest.</p></section><div class="ranking-scale"><span>1 · Highest</span><span>5 · Lowest</span></div><ol class="ranking-cards" aria-label="Agencies ordered from highest to lowest">${puzzle.cards.map(card=>`<li class="ranking-card" data-id="${card.id}"><div class="ranking-card-top"><span class="ranking-position"></span><a class="ranking-source" href="${source.url}" target="_blank" rel="noopener noreferrer">${source.label} · ${source.status}</a><button class="ranking-grip" data-drag="${card.id}" aria-label="Drag ${esc(card.name)} to reorder"><span aria-hidden="true">⠿</span></button></div>${art(card)}<h3>${esc(card.name)}</h3><div class="ranking-amount"></div><div class="ranking-movers"><button data-move="-1" aria-label="Move ${esc(card.name)} higher"><span class="desktop-arrow" aria-hidden="true">←</span><span class="mobile-arrow" aria-hidden="true">↑</span></button><span>Move</span><button data-move="1" aria-label="Move ${esc(card.name)} lower"><span class="desktop-arrow" aria-hidden="true">→</span><span class="mobile-arrow" aria-hidden="true">↓</span></button></div></li>`).join('')}</ol><div class="ranking-actions"></div><p class="ranking-announcer" role="status" aria-live="polite"></p><details class="ranking-sources"><summary>${source.label}: source and scope</summary><p>The ${source.title} allocates the amounts used in this puzzle. Totals include only “Specific Budgets of National Government Agencies”; separate automatic retirement and life-insurance premiums are excluded.</p><p>Source amounts are in thousands of pesos and are multiplied by 1,000 for display. Five zero-amount source rows are excluded. These are allocations, rather than actual spending.</p><a href="${source.url}" target="_blank" rel="noopener noreferrer">Official DBM source ↗</a><a href="${source.workbook}" target="_blank" rel="noopener noreferrer">Download ${source.label} workbook ↗</a></details><footer class="ranking-footer">A NewsGames puzzle</footer></main><dialog class="ranking-dialog"><button id="ranking-close" aria-label="Close instructions">×</button><h2>Highest first. Lowest last.</h2><p>Drag the five cards into order, or use their arrow buttons. On a phone, drag using the dotted handle.</p><p>When you’re ready, check your order to reveal every allocation. You earn one point for each agency in the correct position, out of five.</p><button id="ranking-play" class="ranking-primary">Let’s play</button></dialog>`;
const list=document.querySelector('.ranking-cards'),nodes=new Map([...list.children].map(node=>[node.dataset.id,node]));
function update(animate=true){
 const before=new Map([...nodes].map(([id,node])=>[id,node.getBoundingClientRect()]));
 const evaluation=state.submitted?evaluateOrder(puzzle.cards,state.order):null;
 const display=evaluation?.answer||state.order;
 display.forEach((id,i)=>{
  const node=nodes.get(id),card=puzzle.cards.find(c=>c.id===id),result=evaluation?.results.find(r=>r.id===id);
  list.append(node);node.querySelector('.ranking-position').textContent=i+1;
  node.classList.toggle('rank-correct',!!result?.correct);node.classList.toggle('rank-incorrect',!!result&&!result.correct);
  const amount=node.querySelector('.ranking-amount');
  amount.innerHTML=state.submitted?`<strong>${money(card.amount)}</strong><span>${result.correct?'✓ Correct position':`Your position: ${result.position}`}</span>`:'<strong class="ranking-hidden">₱ ?</strong>';
  node.querySelector('.ranking-movers').hidden=state.submitted;
  node.querySelector('.ranking-grip').hidden=state.submitted;
  for(const button of node.querySelectorAll('[data-move]'))button.disabled=state.submitted||i+Number(button.dataset.move)<0||i+Number(button.dataset.move)>=5;
 });
 if(animate&&!reduced())for(const [id,node] of nodes){const old=before.get(id),now=node.getBoundingClientRect();if(old.x!==now.x||old.y!==now.y)node.animate([{transform:`translate(${old.x-now.x}px,${old.y-now.y}px)`},{transform:'translate(0,0)'}],{duration:220,easing:'cubic-bezier(.2,.7,.2,1)'});}
 document.querySelector('.ranking-actions').innerHTML=state.submitted?`<section class="ranking-results" tabindex="-1"><h2>${evaluation.score===5?'All five in order!':'Here’s the correct order.'}</h2><p><strong class="ranking-score">${evaluation.score} / 5</strong> agencies in the correct position</p><a class="ranking-primary" href="${gameHref('budget')}?puzzle=care-and-support-2026-v1">Try an older Higher or Lower puzzle →</a><div class="ranking-result-buttons"><button id="ranking-copy" class="ranking-text-button">${copied?'Copied!':'Copy result'}</button><button id="ranking-replay" class="ranking-text-button">Play again</button></div><p class="ranking-copy-status" role="status"></p></section>`:`<p class="ranking-hint">Drag to arrange. Use the arrows for fine adjustments.</p><button id="ranking-submit" class="ranking-primary">Check my order →</button>`;
 document.querySelector('#ranking-submit')?.addEventListener('click',()=>{state.submitted=true;save();update();document.querySelector('.ranking-results').focus({preventScroll:true});});
 document.querySelector('#ranking-replay')?.addEventListener('click',()=>{state=restoreState(puzzle.cards,null);copied=false;save();update();});
 document.querySelector('#ranking-copy')?.addEventListener('click',async()=>{
  const text=`NewsGames · Highest to Lowest\n${puzzle.title} · ${puzzle.date}\n${source.label} · ${source.status} budget\n${evaluation.score}/5\n${evaluation.results.map(r=>r.correct?'✓':'×').join(' ')}\n${new URL(gameHref('highest-to-lowest'),location.origin).href}`;
  try{await navigator.clipboard.writeText(text);copied=true;document.querySelector('#ranking-copy').textContent='Copied!';}catch{document.querySelector('.ranking-copy-status').textContent=text;}
 });
 if(state.submitted)document.querySelector('.ranking-announcer').textContent='';
}
function move(id,target){if(state.submitted)return;state.order=moveCard(state.order,id,target);save();update();const card=puzzle.cards.find(c=>c.id===id);document.querySelector('.ranking-announcer').textContent=`${card.name}: position ${state.order.indexOf(id)+1} of 5.`;}
list.addEventListener('click',event=>{const button=event.target.closest('[data-move]');if(!button)return;const id=button.closest('[data-id]').dataset.id;move(id,state.order.indexOf(id)+Number(button.dataset.move));const focusTarget=button.disabled?nodes.get(id).querySelector('[data-move]:not(:disabled)'):button;focusTarget?.focus({preventScroll:true});});
list.addEventListener('pointerdown',event=>{
 if(state.submitted||event.button!==0||event.target.closest('a,[data-move]'))return;
 const card=event.target.closest('[data-id]');if(!card||event.pointerType==='touch'&&!event.target.closest('[data-drag]'))return;
 drag={id:card.dataset.id,pointer:event.pointerId,x:event.clientX,y:event.clientY,active:false,card};
});
document.addEventListener('pointermove',event=>{
 if(!drag||event.pointerId!==drag.pointer)return;
 if(!drag.active&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<7)return;
 event.preventDefault();
 if(!drag.active){
  drag.active=true;const rect=drag.card.getBoundingClientRect();drag.offsetX=drag.x-rect.left;drag.offsetY=drag.y-rect.top;
  drag.ghost=drag.card.cloneNode(true);drag.ghost.classList.add('ranking-ghost');drag.ghost.style.width=`${rect.width}px`;drag.ghost.style.height=`${rect.height}px`;drag.ghost.setAttribute('aria-hidden','true');document.body.append(drag.ghost);drag.card.classList.add('ranking-dragging');document.body.classList.add('ranking-is-dragging');
 }
 drag.ghost.style.left=`${event.clientX-drag.offsetX}px`;drag.ghost.style.top=`${event.clientY-drag.offsetY}px`;
 const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('.ranking-card:not(.ranking-ghost)');
 if(target&&target!==drag.card){const index=state.order.indexOf(target.dataset.id);if(index>=0)move(drag.id,index);}
},{passive:false});
function finishDrag(event){if(!drag||event.pointerId!==drag.pointer)return;drag.ghost?.remove();drag.card.classList.remove('ranking-dragging');document.body.classList.remove('ranking-is-dragging');drag=null;}
document.addEventListener('pointerup',finishDrag);document.addEventListener('pointercancel',finishDrag);
const dialog=document.querySelector('.ranking-dialog');document.querySelector('#ranking-rules').addEventListener('click',()=>dialog.showModal());for(const id of ['ranking-close','ranking-play'])document.querySelector('#'+id).addEventListener('click',()=>dialog.close());
update(false);
