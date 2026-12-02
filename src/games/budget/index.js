import '../../style.css';
import '../../game-navigation.css';
import './style.css';
import {gameHref} from '../../app-paths.js';
import {gamesNavigationHtml,editionNavigationHtml} from '../../game-navigation.js';
import {editions,getEdition} from './content.js';
import {describeBudgetSource} from './sources.js';
const edition=getEdition(new URLSearchParams(location.search).get('puzzle'));
const budgetSource=describeBudgetSource(edition);
import {evaluateGuess, restoreGuesses} from './engine.js';

const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pesos = value => `₱${value.toLocaleString('en-PH')}`;
const key = `taas-o-baba:${edition.id}`;
let guesses=[], revealed=false, copied=false, advanceTimer, reviewStart=null;
const mobileLayout=window.matchMedia('(max-width:600px)');
try{guesses=restoreGuesses(edition.cards,JSON.parse(localStorage.getItem(key)));}catch{}
const drawings={
 museum:'<path d="M18 43 60 20l42 23H18Zm8 51h68M20 104h80M30 51v35m20-35v35m20-35v35m20-35v35"/><path d="M12 43h96"/>',
 pagasa:'<circle cx="77" cy="38" r="17"/><path d="M77 10V4m28 34h8M45 15l-5-5m64 5 5-5M95 72a18 18 0 0 0-18-18 25 25 0 0 0-48 9 16 16 0 0 0 1 32h59a12 12 0 0 0 6-23ZM40 105l-4 8m26-8-4 8m26-8-4 8"/>',
 phivolcs:'<path d="m12 103 33-53 14 18 14-18 35 53H12Zm27-43 8 19 12-11 13 10 8-17M52 39l-8-12m17 11V15m10 23 9-15M5 112h110"/>',
 pshs:'<path d="M45 16h30M50 16v36l-24 42c-4 7 0 12 8 12h52c8 0 12-5 8-12L70 52V16M38 78h44"/><circle cx="55" cy="90" r="3"/><path d="m93 14 3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z"/>',
 fnri:'<path d="M62 35c-8-9-26-12-34 2-13 22 2 62 20 66 8 2 11-3 15-3s9 5 16 3c17-6 27-44 15-63-8-13-24-14-32-5Z"/><path d="M62 35c-3-18 3-25 9-30m-4 20c21 1 28-10 27-18-17-2-27 6-27 18ZM39 51c-4 5-4 12-3 17"/>',
 feeding:'<path d="M15 59h90c-3 28-17 43-45 43S18 87 15 59ZM30 110h60M35 18c-13 13 10 15 0 28m25-33c-13 13 10 15 0 28m25-23c-13 13 10 15 0 28"/>',
 bowl:'<path d="M17 62h86c-4 25-18 40-43 40S21 87 17 62ZM35 110h50M82 54l17-35M70 50l8-20"/><path d="M25 50c7-14 16-18 27-11 11-10 23-7 30 8"/>',
 health:'<path d="M60 104 21 66C-8 33 35 4 60 34 85 4 128 33 99 66L60 104Z"/><path d="M60 43v34M43 60h34"/>',
 pension:'<rect x="17" y="30" width="86" height="65" rx="5"/><path d="M35 30v-9h50v9M17 49h86M61 61v24m-9-18h14c10 0 8 12 0 12H52M28 106h64"/>',
 computer:'<rect x="14" y="20" width="92" height="65" rx="4"/><path d="M60 85v17M37 106h46M24 31h72M29 43l13 10-13 10m23 1h20"/>',
 nutrition:'<path d="M30 18v30c0 16 20 16 20 0V18M40 18v90M82 18c-22 0-22 44 0 44s22-44 0-44Zm0 44v46"/>',
 office:'<path d="M29 108V17h62v91M17 108h86M51 108V86h18v22M42 33h9m18 0h9M42 49h9m18 0h9M42 65h9m18 0h9"/>',
 books:'<path d="M19 22h70l12 18H31L19 22Zm12 18v20h70V40M19 62h70l12 18H31L19 62Zm12 18v20h70V80M19 22v20l12 18M19 62v20l12 18M42 50h47M42 90h47"/>',
 scholarship:'<path d="m9 43 51-23 51 23-51 23L9 43Zm22 11v27c17 15 41 15 58 0V54M105 47v39m0 0-5 14h10l-5-14Z"/>',
 university:'<path d="M12 108h96M23 108V45l37-24 37 24v63M34 48h52M35 59v28m17-28v28m17-28v28m17-28v28M48 108V95h24v13M60 13v15m0-15h20l-5 7H60"/>',
 family:'<circle cx="36" cy="31" r="12"/><circle cx="84" cy="31" r="12"/><circle cx="60" cy="65" r="10"/><path d="M15 100V70c0-24 35-24 35 0M105 100V70c0-24-35-24-35 0M44 108V94c0-18 32-18 32 0v14"/>',
 school:'<path d="m12 52 48-32 48 32M25 49v59h70V49M45 108V82h30v26M37 61h10m26 0h10M60 18V5m0 0h24l-7 10H60"/>',
 relief:'<path d="M18 44h84v62H18V44Zm0 0 14-24h56l14 24M60 44v62M18 66h84"/><path d="M52 12h16M60 5v15"/>',
 lungs:'<path d="M56 13v35L39 66m25-53v35l17 18M48 39c-10-17-22 0-30 23-12 36 1 48 26 34 8-5 6-35 4-57Zm24 0c10-17 22 0 30 23 12 36-1 48-26 34-8-5-6-35-4-57Z"/>',
};
function art(card){return `<svg class="agency-art" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[card.art||card.id]}</svg>`;}
function amount(card){
 const billion=card.amount>=1e9;
 return `<div class="amount">₱${(card.amount/(billion?1e9:1e6)).toFixed(3)}<span class="amount-unit">${billion?'billion':'million'}</span></div><p class="exact-amount">${pesos(card.amount)}</p>`;
}
function cardsHtml(){return `<div class="card-viewport"><section class="five-cards" aria-label="All five budget cards">${edition.cards.map((card,i)=>{
 const source=describeBudgetSource(edition,card);
 return `<div class="card-slot" data-slot="${i}"><div class="card-control card-control-top"></div><article class="budget-card" data-card="${card.id}" data-index="${i}"><span class="card-number">${i+1}</span><a class="card-source" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" title="${esc(source.title)}" aria-label="Source: ${esc(source.title)}, ${source.status.toLowerCase()} budget">${source.label}<span> · ${source.status}</span></a><div class="card-illustration"></div><div class="card-copy"></div><div class="card-amount"></div><div class="card-animation" aria-hidden="true"></div></article><div class="card-control card-control-bottom"></div></div>`;
 }).join('')}</section></div>`;}
function sourceHtml(){return `<details class="source-note"><summary>${budgetSource.label}: source and scope</summary><p>The ${budgetSource.title} (${budgetSource.label}) ${budgetSource.verb} the amounts on these cards, under “Specific Budgets of National Government Agencies.” ${budgetSource.status==='Enacted'?'This is the enacted budget.':'These are proposed allocations.'} Separate automatic retirement and life-insurance premiums are excluded for every card.</p><p>Puzzle dates identify editions of the game. All figures in this edition come from the ${budgetSource.label}. Rounded millions or billions are shown alongside exact pesos. These are allocations, rather than actual spending.</p><a href="${budgetSource.url}" target="_blank" rel="noopener noreferrer">${budgetSource.label} on DBM ↗</a><a href="${budgetSource.workbook}" target="_blank" rel="noopener noreferrer">Download ${budgetSource.label} workbook ↗</a></details>`;}
function controlsHtml(){
 const complete=guesses.length===4&&!revealed;
 if(complete){
  const score=guesses.filter(g=>g.correct).length,older=editions[editions.indexOf(edition)-1],nextPuzzle=older||editions.at(-1);
  return `<section class="result-board" tabindex="-1"><h2>${score===4?'All four correct!':`${score} of four correct`}</h2><div class="final-score"><strong>${score}</strong><span> / 4</span></div><div class="completion-prompt"><p>${older?'Ready for another round?':'You’ve reached the first puzzle.'}</p><a id="${older?'older-puzzle':'latest-puzzle'}" class="completion-puzzle-link" href="${gameHref('budget')}?puzzle=${encodeURIComponent(nextPuzzle.id)}">${older?'Play the previous puzzle':'Play the latest puzzle'} <span aria-hidden="true">→</span><small>${esc(nextPuzzle.title)}</small></a></div><div class="result-actions"><button id="share" class="next-button">${copied?'Copied!':'Copy result'}</button><button id="replay" class="replay-button">Play again</button></div><p class="copy-status" role="status">${copied?'Your score is ready to share.':''}</p></section>`;
 }
 const index=guesses.length+(revealed?0:1),previous=edition.cards[index-1],current=edition.cards[index],result=guesses.at(-1);
 if(mobileLayout.matches&&reviewStart!==null&&reviewStart<index-1)return '<div class="decision-area"></div>';
 const source=describeBudgetSource(edition,current);
 if(revealed)return `<div class="decision-area ${result.correct?'correct-feedback':'wrong-feedback'}"><div class="answer-feedback" role="status"><strong>${result.correct?'Correct!':'Oof!'} ${esc(current.name)} is ${result.answer}.</strong><p>The ${source.label} ${source.verb} ${pesos(current.amount)} for this ${edition.subject}. That is ${pesos(Math.abs(current.amount-previous.amount))} ${result.answer==='higher'?'more':'less'} than ${esc(previous.name)}.</p></div></div>`;
 return `<div class="decision-area"><p class="decision-prompt">Is this ${edition.subject}’s allocation higher or lower than <strong>${esc(previous.name)}</strong> in the ${source.label}?</p></div>`;
}
function save(){try{localStorage.setItem(key,JSON.stringify(guesses));}catch{}}
function update({flip=-1,focus}={}){
 const complete=guesses.length===4&&!revealed;
 const active=complete?-1:guesses.length+(revealed?0:1);
 const reference=complete?-1:active-1;
 const latestPair=complete?3:reference;
 const pairStart=reviewStart===null?latestPair:Math.min(reviewStart,latestPair);
 const track=document.querySelector('.five-cards');
 track.style.gridTemplateColumns=mobileLayout.matches?'repeat(2,minmax(0,1fr))':edition.cards.map((_,i)=>i===active||i===reference?'1.35fr':'.8fr').join(' ');
 track.style.setProperty('--pair-start',pairStart);
 document.querySelectorAll('.budget-card').forEach((node,i)=>{
  const known=i===0||i<=guesses.length,result=guesses[i-1],card=edition.cards[i],identityKnown=known||i===active;
  const wasActive=node.classList.contains('is-current');
  node.className=`budget-card ${known?'is-revealed':'is-upcoming'} ${i===active?'is-current':''} ${i===reference?'is-reference':''} ${result?(result.correct?'is-right':'is-wrong'):''}`;
  if(i===active&&!wasActive&&flip<0)node.classList.add('just-activated');
  if(i===flip)node.classList.add('just-revealed',result.correct?'celebrate-guess':'jeer-guess');
  node.setAttribute('aria-label',`${identityKnown?card.name:'Hidden card'}. ${known?pesos(card.amount):'Budget hidden'}. ${describeBudgetSource(edition,card).label}. ${i===active&&!revealed?'Current card.':''}`);
  const status=result?(result.correct?'✓ Correct':'× Incorrect'):'';
  const signature=`${known}:${identityKnown}:${status}:${i===reference}`;
  if(node.dataset.view!==signature){
   const nameClass=card.name.length>65?'very-long-name':card.name.length>35?'long-name':'';
   node.querySelector('.card-copy').innerHTML=identityKnown?`<h2 class="${nameClass}">${esc(card.name)}</h2><p>${esc(card.category)}</p>`:'<h2 class="mystery-name" aria-label="Hidden card"></h2>';
   node.querySelector('.card-illustration').innerHTML=identityKnown?art(card):'<span class="card-back-mark" aria-hidden="true">?</span>';
   node.querySelector('.card-amount').innerHTML=(known?amount(card):'<div class="hidden-amount" aria-label="Allocation hidden">₱ ?</div>')+`<span class="card-state">${status}</span>`;
   node.dataset.view=signature;
  }
  node.querySelector('.card-animation').innerHTML=i===flip?(result.correct?`<span class="guess-stamp">✓</span>${Array.from({length:16},(_,j)=>`<i style="--angle:${j*22.5}deg;--distance:${45+j%3*20}px;--delay:${j%4*30}ms"></i>`).join('')}`:'<span class="guess-stamp">Oof!</span>'):'';
  const slot=node.parentElement,canGuess=i===active&&!revealed&&!complete;
  slot.classList.toggle('pair-emphasis',i===active||i===reference);
  slot.classList.toggle('mobile-off',i<pairStart||i>pairStart+1);
  const offscreen=mobileLayout.matches&&(i<pairStart||i>pairStart+1);
  slot.inert=offscreen;
  if(offscreen)slot.setAttribute('aria-hidden','true');else slot.removeAttribute('aria-hidden');
  slot.querySelector('.card-control-top').innerHTML=canGuess?'<button id="higher" data-guess="higher" aria-label="Higher allocation"><span aria-hidden="true">↑</span> Higher</button>':'';
  slot.querySelector('.card-control-bottom').innerHTML=canGuess?'<button id="lower" data-guess="lower" aria-label="Lower allocation"><span aria-hidden="true">↓</span> Lower</button>':'';
 });
 document.querySelector('.budget-status').innerHTML=`<span>${complete?'Five cards revealed':revealed?`Card ${active+1} revealed`:`Card ${active+1} of 5`} · ${budgetSource.label}</span><span><strong>${guesses.filter(g=>g.correct).length}</strong> / 4 correct</span>`;
 document.querySelector('#controls').innerHTML=controlsHtml();
 document.querySelector('.review-navigation').innerHTML=`<button id="review-previous" aria-label="Review previous cards" ${pairStart===0?'disabled':''}>←</button><span>Cards ${pairStart+1}–${pairStart+2} of 5</span><button id="review-next" aria-label="Review next cards" ${pairStart===latestPair?'disabled':''}>→</button>${pairStart<latestPair?'<button id="review-current" class="review-current">Back to game</button>':''}`;
 document.querySelector('#review-previous').addEventListener('click',()=>{reviewStart=Math.max(0,pairStart-1);update({focus:'#review-next'});});
 document.querySelector('#review-next').addEventListener('click',()=>{reviewStart=Math.min(latestPair,pairStart+1);update({focus:'#review-previous'});});
 document.querySelector('#review-current')?.addEventListener('click',()=>{reviewStart=null;update({focus:'#higher'});});
 document.querySelectorAll('[data-guess]').forEach(button=>button.addEventListener('click',()=>{
  if(revealed)return;
  const result=evaluateGuess(edition.cards,guesses,button.dataset.guess);if(!result)return;
  guesses=[...guesses,result];revealed=true;reviewStart=null;save();update({flip:guesses.length});
  advanceTimer=setTimeout(()=>{revealed=false;reviewStart=null;update({focus:guesses.length===4?'.result-board':'#higher'});},window.matchMedia('(prefers-reduced-motion: reduce)').matches?600:1400);
 }));
 document.querySelector('#replay')?.addEventListener('click',()=>{clearTimeout(advanceTimer);guesses=[];revealed=false;copied=false;reviewStart=null;save();update({focus:'#higher'});});
 document.querySelector('#share')?.addEventListener('click',async()=>{
  const text=`NewsGames · Higher or Lower\n${edition.title} · ${edition.date}\n${budgetSource.label} · ${budgetSource.status} budget\n${guesses.filter(g=>g.correct).length}/4\n${guesses.map(g=>g.correct?'✓':'×').join(' ')}\n${new URL(`${gameHref('budget')}?puzzle=${encodeURIComponent(edition.id)}`,location.origin).href}`;
  try{await navigator.clipboard.writeText(text);copied=true;update({focus:'#share'});}catch{document.querySelector('.copy-status').textContent=text;}
 });
 if(focus)document.querySelector(focus)?.focus({preventScroll:true});
}
const nav=gamesNavigationHtml('budget');
const selectedIndex=editions.indexOf(edition);
const editionLink=item=>item?{href:`${gameHref('budget')}?puzzle=${encodeURIComponent(item.id)}`,label:item.title}:null;
const editionNav=editionNavigationHtml({id:'budget-edition',label:'Puzzle',options:[...editions].reverse().map(item=>({value:item.id,label:`${item.date} · ${item.title}`,selected:item===edition})),previous:editionLink(editions[selectedIndex-1]),next:editionLink(editions[selectedIndex+1])});
document.title=`${edition.title} · Higher or Lower · NewsGames`;
document.querySelector('#app').innerHTML=`<main class="quiz budget-game">${nav}<div class="budget-heading"><header class="quiz-header"><div class="quiz-brand"><h1>Higher or Lower</h1><p class="budget-game-description">${budgetSource.label} &middot; ${budgetSource.status} Philippine budget</p></div></header>${editionNav}</div><div class="budget-round-heading"><div><h2 class="quiz-edition-title">${esc(edition.title)}</h2><p>Five cards. Four guesses.</p></div><button class="rules-button" id="rules-open">How to play</button></div><div class="budget-status"></div>${cardsHtml()}<nav class="review-navigation" aria-label="Review budget cards"></nav><div id="controls"></div>${sourceHtml()}<footer class="budget-footer">A NewsGames puzzle</footer></main><dialog class="rules-dialog"><button id="rules-close" aria-label="Close instructions">×</button><h2>How to play</h2><ol><li>The first card’s allocation is revealed.</li><li>Guess whether the next card has a higher or lower allocation.</li><li>Its amount flips into view. Compare the next card with that amount.</li></ol><p>Use the arrows to review earlier cards on mobile. One point per correct guess; four points possible.</p><button class="next-button" id="rules-play">Let’s play →</button></dialog>`;
document.querySelector('#budget-edition').addEventListener('change',event=>location.assign(`${gameHref('budget')}?puzzle=${encodeURIComponent(event.target.value)}`));
const dialog=document.querySelector('dialog');
document.querySelector('#rules-open').addEventListener('click',()=>dialog.showModal());
for(const id of ['rules-close','rules-play'])document.querySelector('#'+id).addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
mobileLayout.addEventListener('change',()=>update());
update();
