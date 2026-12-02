if(new URLSearchParams(location.search).get('game')==='clues'||/\/clues(?:\/index.html)?\/?$/.test(location.pathname))import('./games/clues/index.js');
else if(new URLSearchParams(location.search).has('puzzle')||new URLSearchParams(location.search).get('game')==='flashback'||/\/flashback(?:\/index.html)?\/?$/.test(location.pathname))import('./games/flashback/index.js');
else import('./games/home/index.js');
