import './style.css';
import { art } from './art.js';
import { pointsFor, maxScore, ordered, evaluatePlacement, validatePuzzle } from './engine.js';
import {editionsByDate,formatEditionDate} from './editions.js';
import {podcastLinksHtml} from './podcast-links.js';
import {SITE_TITLE,sharingHtml,bindSharing,quizShareData} from './sharing.js';
import {relatedCopyHtml} from './related-copy.js';
import {appPath,quizHref} from './app-paths.js';

const $ = s => document.querySelector(s);
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const year = event => esc(event.dateLabel || (event.year < 0 ? `${Math.abs(event.year)} BCE` : event.year));
let puzzle, state, editions=[], feedback = null, completionPending=false;
const key = () => `history-quiz:v3:${puzzle.id}`;
const points = i => pointsFor(i, puzzle.events[i]);
const score = () => state.answers.reduce((sum, answer) => sum + answer.points, 0);
const timeline = () => {
 const all=ordered([puzzle.anchor,...puzzle.events.slice(0,state.answers.length)]);
 if(feedback&&!feedback.correct&&feedback.phase==='reveal'){
  const current=puzzle.events[state.answers.length-1];
  const guessed=all.filter(event=>event.id!==current.id);guessed.splice(feedback.position,0,current);return guessed;
 }
 return all;
};
const safeSource = value => {try {const url = new URL(value);return url.protocol === 'https:' ? esc(url.href) : '';} catch {return '';}};
function save() {try {localStorage.setItem(key(), JSON.stringify(state));} catch {}}

function render() {
 const count = state.answers.length, complete = count === puzzle.events.length;
 document.title = `${puzzle.title} — ${SITE_TITLE}`;
 $('#app').innerHTML = `<main class="quiz ${complete?'complete':''}">
  <header class="quiz-header"><div class="quiz-brand"><img class="quiz-brand-logo" src="${appPath('brand/pumapodcast-logo-black.png')}" width="157" height="81" alt="PumaPodcast"><h1>${SITE_TITLE}</h1></div></header>
  ${editionNavigation()}
  <h2 class="quiz-edition-title">${esc(puzzle.title)}</h2>
  ${sharingHtml()}
  <div class="game-bar"><span class="round-label">${complete?'8 of 8':`${Math.min(count+1,8)} of 8`}</span><div class="rounds" aria-label="${count} events placed">${puzzle.events.map((_,i)=>`<span class="round-dot ${state.answers[i]?(state.answers[i].correct?'right':'wrong'):i===count?'current':''}"></span>`).join('')}</div><span class="score ${completionPending?'score-pending':''}" ${completionPending?'aria-hidden="true"':''}><strong>${score()}</strong> / ${maxScore(puzzle.events)}</span></div>
  ${complete?(completionPending?completionAnimation():results()):`<section class="deck-area" aria-label="Current event"><div class="deck">${clue()}</div><p class="instruction">Drag the card onto the timeline.</p></section>`}
  ${complete&&!completionPending?'<h2 class="review-heading">Explore the events</h2>':''}<section class="timeline" aria-label="Timeline from earliest to latest">${timeline().map((event,i)=>`${gap(i,complete)}${eventCard(event)}`).join('')}${gap(timeline().length,complete)}</section>
  <div class="announcer" role="status" aria-live="polite">${feedback?`${feedback.correct?'Correct':'Incorrect'}. ${year(puzzle.events[count-1])}. ${feedback.earned?`Plus ${feedback.earned} points.`:''}`:''}</div>
 </main>`;
 bind();
 bindSharing($('#app'),results=>quizShareData(puzzle,state.answers,location.origin,results));
 $('#edition-date')?.addEventListener('change',event=>{location.assign(quizHref(event.target.value));});
}
function editionNavigation(){
 const index=editions.findIndex(edition=>edition.id===puzzle.id);if(index<0)return '';
 const older=editions[index+1],newer=editions[index-1];
 return `<nav class="edition-navigation" aria-label="Quiz editions">${older?`<a class="edition-older" rel="prev" href="${esc(quizHref(older.id))}" aria-label="Older edition: ${esc(formatEditionDate(older.date))}">&#8592; Older</a>`:'<span class="edition-unavailable" aria-disabled="true">&#8592; Older</span>'}<label for="edition-date"><span>Edition</span><select id="edition-date" aria-label="Edition date">${editions.map(edition=>`<option value="${esc(edition.id)}" ${edition.id===puzzle.id?'selected':''}>${esc(formatEditionDate(edition.date))}</option>`).join('')}</select></label>${newer?`<a class="edition-newer" rel="next" href="${esc(quizHref(newer.id))}" aria-label="Newer edition: ${esc(formatEditionDate(newer.date))}">Newer &#8594;</a>`:'<span class="edition-unavailable" aria-disabled="true">Newer &#8594;</span>'}</nav>`;
}
function clue() {
 const index=state.answers.length, event=puzzle.events[index];
 return `<article class="clue-card" data-event-id="${esc(event.id)}" tabindex="0" aria-label="${esc(event.title)}. Drag onto the timeline. Keyboard: arrow keys choose a position, Enter places the card."><div class="card-art">${art(event,true)}</div><p>${esc(event.detail)}</p><span class="point-value">${points(index)} points</span></article>`;
}
function completionAnimation(){
 return `<section class="completion-transition" role="status" aria-label="Timeline complete. Revealing results."><div class="completion-track" aria-hidden="true">${state.answers.map((answer,index)=>`<span class="completion-node ${answer.correct?'right':'wrong'}" style="--node:${index}"></span>`).join('')}</div></section>`;
}
function gap(i,complete) {
 if(complete)return '';
 const list=timeline();
 const label=i===0?'BEFORE':i===list.length?'AFTER':'';
 return `<div class="drop-gap" data-slot="${i}" aria-label="${i===0?'Before '+year(list[0]):i===list.length?'After '+year(list.at(-1)):'Between '+year(list[i-1])+' and '+year(list[i])}"><span>${label}</span></div>`;
}
function relatedReading(event){
 if(!event.related?.length)return '';
 return `<div class="related-reading" aria-label="Related reading">${event.related.map(item=>`<p>${relatedCopyHtml(item,event)}</p>`).join('')}${podcastLinksHtml(event)}</div>`;
}
function placementNote(event,answer){
 if(!answer)return 'Placed for you.';
 const all=[puzzle.anchor,...puzzle.events];
 const before=all.find(item=>item.id===answer.beforeId),after=all.find(item=>item.id===answer.afterId);
 if(before&&after)return `Your placement: between ${year(after)} and ${year(before)}.`;
 if(before)return `Your placement: before ${year(before)}.`;
 if(after)return `Your placement: after ${year(after)}.`;
 return answer.correct?'Placed correctly.':'Moved to the correct position.';
}
function eventCard(event) {
 const i=puzzle.events.findIndex(e=>e.id===event.id), answer=state.answers[i], recent=feedback&&i===state.answers.length-1,complete=state.answers.length===8&&!completionPending;
 const source=safeSource(event.source);
 return `<article class="timeline-event ${recent?'just-placed':''} ${answer?(answer.correct?'correct':'incorrect'):'anchor'}" data-event-id="${esc(event.id)}"><div class="placed-card"><div class="card-meta"><span class="year-marker">${year(event)}</span>${answer?`<span class="placement-result"><span class="result-icon" aria-hidden="true">${answer.correct?'&#10003;':'&#10005;'}</span> ${answer.correct?'Correct':'Incorrect'}</span>`:''}</div><div class="card-body"><div class="card-art">${art(event,true)}</div><p>${esc(event.detail)}</p></div>${complete?`${relatedReading(event)}<div class="review-footer"><p class="placement-note">${placementNote(event,answer)}</p>${source?`<a class="source" href="${source}" target="_blank" rel="noopener noreferrer">Event source &#8599;</a>`:''}</div>`:''}</div></article>`;
}
function results() {
 const correct=state.answers.filter(answer=>answer.correct).length;
 return `<section class="results" tabindex="-1" aria-label="Results"><h2>${score()} <span>/ ${maxScore(puzzle.events)}</span></h2><p><strong>${correct} of 8</strong> events placed correctly.</p>${sharingHtml(true)}</section>`;
}
function bind() {
 const card=$('.clue-card');if(!card)return;
 const zones=[...document.querySelectorAll('[data-slot]')];
 let drag=null, keyboardSlot=-1;
 const highlight = index => zones.forEach((zone,i)=>zone.classList.toggle('active-gap',i===index));
 card.ondragstart=e=>e.preventDefault();
 card.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();keyboardSlot=Math.max(0,Math.min(zones.length-1,keyboardSlot+(e.key==='ArrowDown'?1:-1)));highlight(keyboardSlot);zones[keyboardSlot].scrollIntoView({block:'nearest'});
  } else if(e.key==='Enter'&&keyboardSlot>=0){e.preventDefault();place(keyboardSlot);}
  else if(e.key==='Escape'){keyboardSlot=-1;highlight(-1);}
 };
 function choosePosition() {
  const bounds=$('.timeline').getBoundingClientRect();
  const y=drag.y+scrollY;
  if(drag.x<bounds.left-70||drag.x>bounds.right+70||drag.y<bounds.top-60||drag.y>bounds.bottom+90){drag.slot=-1;highlight(-1);return;}
  const index=drag.centers.findIndex(center=>y<center);
  drag.slot=index===-1?drag.centers.length:index;highlight(drag.slot);
 }
 function moveGhost(){drag.ghost.style.left=`${drag.x-drag.offsetX}px`;drag.ghost.style.top=`${drag.y-drag.offsetY}px`;}
 function autoscroll(){
  if(!drag)return;
  if(drag.moved&&drag.y>innerHeight-75)window.scrollBy(0,Math.ceil((drag.y-innerHeight+75)/5));
  else if(drag.moved&&drag.y<75)window.scrollBy(0,-Math.ceil((75-drag.y)/5));
  if(drag.moved)choosePosition();drag.frame=requestAnimationFrame(autoscroll);
 }
 function cleanup(){
  if(!drag)return;
  cancelAnimationFrame(drag.frame);drag.ghost.remove();card.classList.remove('dragging');document.body.classList.remove('is-dragging');highlight(-1);drag=null;
 }
 card.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();card.setPointerCapture(e.pointerId);
  const rect=card.getBoundingClientRect(), ghost=card.cloneNode(true);
  ghost.classList.add('drag-ghost');ghost.removeAttribute('tabindex');ghost.setAttribute('aria-hidden','true');ghost.style.width=`${rect.width}px`;document.body.append(ghost);
  drag={ghost,startX:e.clientX,startY:e.clientY,moved:false,x:e.clientX,y:e.clientY,offsetX:e.clientX-rect.x,offsetY:e.clientY-rect.y,slot:-1,centers:[...document.querySelectorAll('.timeline-event')].map(el=>{const r=el.getBoundingClientRect();return r.y+scrollY+r.height/2;})};
  card.classList.add('dragging');document.body.classList.add('is-dragging');moveGhost();drag.frame=requestAnimationFrame(autoscroll);
 };
 card.onpointermove=e=>{if(!drag)return;drag.x=e.clientX;drag.y=e.clientY;drag.moved ||= Math.hypot(drag.x-drag.startX,drag.y-drag.startY)>8;moveGhost();if(drag.moved)choosePosition();};
 card.onpointerup=e=>{
  if(!drag)return;
  drag.x=e.clientX;drag.y=e.clientY;if(!drag.moved){cleanup();return;}choosePosition();const position=drag.slot;cleanup();if(position>=0)place(position);
 };
 card.onpointercancel=cleanup;
}
function place(position) {
 if(state.answers.length>=8||!Number.isInteger(position)||position<0||position>timeline().length)return;
 const index=state.answers.length,event=puzzle.events[index];
 const result=evaluatePlacement(timeline(),event,position,index);
 const existing=timeline();
 state.answers.push({correct:result.correct,points:result.points,beforeId:existing[position]?.id??null,afterId:existing[position-1]?.id??null});
 completionPending=state.answers.length===8&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 feedback={correct:result.correct,earned:result.points,position,phase:result.correct?'correcting':'reveal'};
 save();render();
 if(!result.correct)correctPosition();
 if(completionPending){
  $('.completion-transition')?.scrollIntoView({block:'center',behavior:'auto'});
  setTimeout(()=>{completionPending=false;render();$('.results')?.focus({preventScroll:true});},780);
  return;
 }
 ($('.clue-card')||$('.results'))?.focus({preventScroll:true});
}
function correctPosition(){
 const before=new Map([...document.querySelectorAll('.timeline-event')].map(el=>[el.dataset.eventId,el.getBoundingClientRect().top]));
 feedback.phase='correcting';render();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelectorAll('.timeline-event').forEach(el=>{
   const delta=before.get(el.dataset.eventId)-el.getBoundingClientRect().top;
   if(delta)el.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:450,easing:'cubic-bezier(.22,.61,.36,1)'});
  });
 }
}
async function init() {
 try {
  const response=await fetch(appPath('puzzles/index.json'));if(!response.ok)throw new Error('Could not load quiz.');
  const archive=await response.json();editions=editionsByDate(archive);
  const id=new URLSearchParams(location.search).get('puzzle')||editions[0]?.id;
  if(!archive.some(p=>p.id===id))throw new Error('Quiz not found.');
  const data=await fetch(appPath(`puzzles/${encodeURIComponent(id)}.json`));if(!data.ok)throw new Error('Could not load quiz.');
  puzzle=validatePuzzle(await data.json());editions=editionsByDate(archive,puzzle);state={answers:[]};
  try{const stored=JSON.parse(localStorage.getItem(key()));if(Array.isArray(stored?.answers)&&stored.answers.length<=8&&stored.answers.every((a,i)=>typeof a.correct==='boolean'&&Number.isInteger(a.points)&&a.points>=0&&a.points<=points(i)))state=stored;}catch{}
  render();
 }catch(error){$('#app').innerHTML=`<main class="error"><h1>Quiz unavailable</h1><p>${esc(error.message)}</p><a href="${appPath()}">Latest quiz</a></main>`;}
}
init();
