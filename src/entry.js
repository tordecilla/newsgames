if(new URLSearchParams(location.search).get('game')==='clues'||/\/clues(?:\/index.html)?\/?$/.test(location.pathname))import('./games/clues/index.js');
else import('./games/flashback/index.js');
