import '../../style.css';
import '../../game-navigation.css';
import './style.css';
import {appPath,gameHref} from '../../app-paths.js';
import {gamesNavigationHtml} from '../../game-navigation.js';
document.title='NewsGames';
const games=[
 {id:'highest-to-lowest',title:'Highest to Lowest',publisher:'NewsGames',description:'Five agencies. Arrange their budgets from largest to smallest.',action:'Put them in order',type:'Budget ordering puzzle'},
 {id:'budget',title:'Higher or Lower',publisher:'NewsGames',description:'Five budgets. Four guesses. Which gets more?',action:'Play the latest puzzle',type:'Budget puzzle'},
 {id:'flashback',title:'PumaFlashback',publisher:'PumaPodcast',description:'Find each story’s place in history.',action:'Play Flashback',type:'History puzzle'},
 {id:'clues',title:'Teka, Ano ’To?',publisher:'PumaPodcast',description:'Five clues. One answer. Make the connection.',action:'Play the clue game',type:'Clue puzzle'},
];
document.querySelector('#app').innerHTML=`<main class="quiz newsgames-home">${gamesNavigationHtml('')}<header class="home-intro"><h1>Play the news.</h1><p>Puzzles about the news, history and the world around us.</p></header><section class="home-games" aria-label="Choose a game">${games.map((game,i)=>`<a class="home-game" href="${gameHref(game.id)}"><span class="home-game-type">${game.type}<span>0${i+1}</span></span><div class="home-game-title"><h2>${game.title}</h2><p>${game.description}</p></div><span class="game-publisher">${game.publisher==='PumaPodcast'?`<img src="${appPath('brand/pumapodcast-logo-black.png')}" alt="PumaPodcast" width="70" height="36">`:'A NewsGames puzzle'}</span><span class="home-game-action">${game.action}<span aria-hidden="true">→</span></span></a>`).join('')}</section><footer class="home-footer">NewsGames</footer></main>`;
