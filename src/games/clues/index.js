import '../../style.css';
import '../../game-navigation.css';
import './style.css';
import { appPath,gameHref } from '../../app-paths.js';
import {GAME_TITLES,gamesNavigationHtml,editionNavigationHtml} from '../../game-navigation.js';
import {editionsByDate,formatEditionDate} from '../../editions.js';
import { podcastLinksHtml } from '../../podcast-links.js';
import { cluePuzzles } from './puzzles.js';
import { freshClueState, submitGuess, revealClue, restoreClueState } from './engine.js';
import {sharingHtml,bindSharing} from '../../sharing.js';
import {clueShareData} from './sharing.js';

const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const params = new URLSearchParams(location.search);
const editions=editionsByDate(cluePuzzles.map(item=>({id:item.id,date:item.editionDate})));
let puzzle = cluePuzzles.find(item => item.id === (params.get('puzzle')||params.get('story'))) || cluePuzzles.find(item=>item.id===editions[0].id);
let state, message = '', celebrateWin=false;
const key = (id = puzzle.id) => `teka-clues:v2:${id}`;
function read(item) { try { return restoreClueState(item, JSON.parse(localStorage.getItem(key(item.id)))); } catch { return freshClueState(); } }
function load() { state = read(puzzle); }
function save() { try { localStorage.setItem(key(), JSON.stringify(state)); } catch {} }
const storyHref=id=>`${gameHref('clues')}?puzzle=${encodeURIComponent(id)}`;
function storyNavigation(){
  const index=editions.findIndex(item=>item.id===puzzle.id),item=entry=>entry?{href:storyHref(entry.id),label:formatEditionDate(entry.date)}:null;
  return editionNavigationHtml({id:'edition-date',label:'Edition date',options:editions.map(entry=>({value:entry.id,label:formatEditionDate(entry.date),selected:entry.id===puzzle.id})),previous:item(editions[index+1]),next:item(editions[index-1])});
}
function guessHtml(){
 return `<form id="guess-form"><label for="guess">YOUR GUESS <span>${esc(puzzle.type)}</span></label><div class="guess-row"><input id="guess" name="guess" maxlength="100" autocomplete="off" placeholder="Make the connection…" required><button class="primary" type="submit">Guess <span aria-hidden="true">↗</span></button></div></form><div class="hint-row">${state.revealed<5?`<button class="text-button" id="hint">Next clue (${state.revealed+1}/5) <span>−1 point</span></button>`:'<span class="last-call">Last clue. Make your final guess.</span>'}<button class="text-button give-up" id="give-up">Reveal answer</button></div><p class="guess-rule">A wrong guess unlocks the next clue and costs one point.</p>`;
}
function answerHtml(celebrate){
 const won=state.status==='won';
 return `<section class="answer-reveal ${won?'answer-won':''} ${celebrate?'celebrate':''}" tabindex="-1">${celebrate?`<div class="celebration-burst" aria-hidden="true">${Array.from({length:24},(_,i)=>`<span style="--angle:${i*15}deg;--travel:${65+i%4*18}px;--delay:${i%3*.04}s;--color:${['#537846','#b7cb6b','#dfaf57','#90b8a2'][i%4]}"></span>`).join('')}</div>`:''}<span class="small-label">THE ANSWER</span><h3>${esc(puzzle.answer)}</h3><p>${won?`Solved in <strong>${state.revealed} ${state.revealed===1?'step':'steps'}</strong>. Nicely connected!`:'Here’s how the clues connect.'}</p><p class="answer-explanation">${esc(puzzle.explanation)}</p><div class="episode-link"><span class="small-label">THERE’S MORE TO THE STORY</span><a href="${esc(puzzle.url)}" target="_blank" rel="noopener noreferrer">${esc(puzzle.episode)} ↗</a><span>Teka Teka · ${esc(puzzle.date)}</span>${podcastLinksHtml({podcast:{acastUrl:puzzle.url,spotifyUrl:puzzle.spotifyUrl,preferred:'acast'}})}</div>${sharingHtml(true,{results:'Share answer'})}</section>`;
}
function episodeHtml(index){
 return `<section class="episode-review"><div class="result-actions"><button class="primary" id="next">${editions[index+1]?'Play older puzzle →':'Back to latest →'}</button><button class="text-button replay" id="replay">Play this puzzle again</button></div></section>`;
}
function render(focus = '') {
  const complete = state.status !== 'playing', index = editions.findIndex(item=>item.id===puzzle.id);
  const celebrate=celebrateWin;celebrateWin=false;
  document.title = `${formatEditionDate(puzzle.editionDate)} — ${GAME_TITLES.clues}`;
  document.querySelector('meta[name="description"]').content = 'Five clues. One answer. A guessing game from the Teka Teka archive.';
  document.querySelector('#app').innerHTML = `
    <main class="quiz clues-game">
      ${gamesNavigationHtml('clues')}
      <header class="quiz-header"><div class="quiz-brand"><img class="quiz-brand-logo" src="${appPath('brand/pumapodcast-logo-black.png')}" width="157" height="81" alt="PumaPodcast"><h1>${esc(GAME_TITLES.clues)}</h1></div></header>
      ${storyNavigation()}
      <p class="play-prompt">Guess the answer. Reveal another clue if you need help.</p>
      <details class="how-to-play">
        <summary>How to play</summary>
        <p>Guess the answer hiding in a story from our reporting archive. It could be a place, a landmark or an everyday object.</p>
        <ol><li>Start with one clue.</li><li>Take a guess, or reveal another clue.</li><li>Fewer clues, more points.</li></ol>
        <p>You start with 5 points in play. A wrong guess or another clue reduces the available score by 1. Earlier clues stay visible as you go. You get a final guess on clue 5. After the answer, all five clues appear with explanations.</p>
      </details>
      ${sharingHtml(false,{quiz:'Share puzzle'})}
      <div class="play-layout">
        <section class="case-file" aria-label="Clue game">
          <div class="case-heading"><div><span class="small-label">${complete ? 'THE DOTS, CONNECTED' : 'THE MYSTERY'}</span><h2>${complete ? (state.status === 'won' ? 'Ang galing mo!' : 'Now you know.') : esc(puzzle.prompt)}</h2></div><div class="points"><strong>${complete ? state.score : 6-state.revealed}</strong><span>${complete ? 'OF 5 POINTS' : 'POINTS IN PLAY'}</span></div></div>
          ${complete ? answerHtml(celebrate) : guessHtml()}
          <p id="feedback" class="feedback" role="status" aria-live="polite">${esc(message)}</p>
          ${state.guesses.length ? `<div class="previous-guesses"><span class="small-label">YOUR GUESSES</span>${state.guesses.map((guess,i) => `<span class="guess-chip ${state.status === 'won' && i === state.guesses.length-1 ? 'correct' : ''}">${esc(guess)} ${state.status === 'won' && i === state.guesses.length-1 ? '✓' : '×'}</span>`).join('')}</div>` : ''}
          <div class="clue-progress" aria-label="${complete ? 'All five clues revealed' : `${state.revealed} of 5 clues revealed`}">${puzzle.clues.map((_,i)=>`<span class="${complete || i<state.revealed ? 'is-open' : ''}" aria-hidden="true">${i+1}</span>`).join('')}</div>
          <div class="clue-stage" tabindex="-1"><div class="clue-caption"><span class="small-label">${complete ? 'All five clues' : `${state.revealed} of 5 clues`}</span></div><ol class="clue-list">${puzzle.clues.slice(0,complete ? 5 : state.revealed).map((clue,i)=>`<li><span class="clue-number">${i+1}</span><div><p>${esc(clue)}</p>${complete ? `<p class="clue-connection">${esc(puzzle.connections[i])}</p>` : ''}</div></li>`).join('')}</ol></div>
          ${complete ? episodeHtml(index) : ''}
        </section></div><footer class="game-footer">From the Teka Teka archive · By PumaPodcast</footer>
    </main>`;
  document.querySelector('#edition-date').onchange = event => changeStory(event.target.value);
  document.querySelector('#guess-form')?.addEventListener('submit', event => { event.preventDefault(); const result=submitGuess(puzzle,state,document.querySelector('#guess').value); celebrateWin=state.status==='playing'&&result.state.status==='won'; state=result.state; message=result.message; save(); render(state.status==='playing' ? '#guess' : '.answer-reveal'); });
  document.querySelector('#hint')?.addEventListener('click', () => { state=revealClue(state); message='Another piece of the story. Take a guess.'; save(); render('#guess'); });
  document.querySelector('#give-up')?.addEventListener('click', () => { state={...state,status:'lost',revealed:5,score:0};message='Here’s how all five clues connect.';save();render('.answer-reveal'); });
  document.querySelector('#next')?.addEventListener('click', () => {
    changeStory(editions[index+1]?.id||editions[0].id);
  });
  document.querySelector('#replay')?.addEventListener('click', () => {state=freshClueState();message='';save();render('#guess');});
  bindSharing(document.querySelector('#app'),results=>clueShareData(puzzle,state,location.origin,results),navigator,{quiz:'Share puzzle',results:'Share answer'});
  if(focus)document.querySelector(focus)?.focus({preventScroll:true});
}
function changeStory(id) {puzzle=cluePuzzles.find(item=>item.id===id);history.replaceState(null,'',storyHref(id));message='';load();render('.case-heading');document.querySelector('.case-file').scrollIntoView({block:'start'});}
load();render();
