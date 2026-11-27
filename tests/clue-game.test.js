import test from 'node:test';
import assert from 'node:assert/strict';
import {cluePuzzles} from '../src/games/clues/puzzles.js';
import {freshClueState,submitGuess,revealClue,restoreClueState} from '../src/games/clues/engine.js';
import {clueShareData} from '../src/games/clues/sharing.js';
const puzzle = cluePuzzles[0];
test('social results describe steps, keep answers private and link to a specific edition',()=>{
 const won=submitGuess(puzzle,revealClue(revealClue(freshClueState())),puzzle.answer).state;
 const shared=clueShareData(puzzle,won,'https://quiz.example',true);
 assert.match(shared.text,/I found the answer in 3 steps!/);assert.ok(!shared.text.includes(puzzle.answer));
 assert.equal(shared.url,'https://quiz.example/games/clues/?puzzle=rice-terraces');
 assert.match(clueShareData(puzzle,submitGuess(puzzle,freshClueState(),puzzle.answer).state,'https://quiz.example',true).text,/1 step!/);
 assert.ok(!clueShareData(puzzle,{...freshClueState(),status:'lost'},'https://quiz.example',true).text.includes('I found'));
 assert.ok(!clueShareData(puzzle,won,'https://quiz.example').text.includes('I found'));
});
test('first-clue win accepts Filipino aliases and normalizes punctuation',()=>{
  const {state}=submitGuess(puzzle,freshClueState(),'  HAGDANG-HAGDANG PALAYAN! ');
  assert.equal(state.status,'won');assert.equal(state.score,5);
  assert.equal(submitGuess(puzzle,state,'wrong').state,state);
});
test('misses reveal clues, duplicates and empty guesses cost nothing',()=>{
  let {state}=submitGuess(puzzle,freshClueState(),'river');
  assert.equal(state.revealed,2);
  assert.equal(submitGuess(puzzle,state,'RIVER!').state,state);
  assert.equal(submitGuess(puzzle,state,' ').state,state);
  state=revealClue(state);
  const result=submitGuess(puzzle,state,'Banaue Rice Terraces');
  assert.equal(result.state.score,3);assert.equal(result.state.status,'won');
});
test('fifth clue allows a final one-point guess, then a miss ends the game',()=>{
  let state=freshClueState();
  for(let i=0;i<4;i++)state=revealClue(state);
  assert.equal(revealClue(state),state);
  assert.equal(submitGuess(puzzle,state,'rice terraces').state.score,1);
  const result=submitGuess(puzzle,state,'river').state;
  assert.equal(result.status,'lost');assert.equal(result.score,0);
});
test('saved states are checked and scores are recomputed',()=>{
  const won=submitGuess(puzzle,freshClueState(),'rice terraces').state;
  assert.deepEqual(restoreClueState(puzzle,{...won,score:100}),won);
  assert.deepEqual(restoreClueState(puzzle,{...won,revealed:9}),freshClueState());
  assert.deepEqual(restoreClueState(puzzle,{...won,guesses:['wrong']}),freshClueState());
});
test('all sample stories have five clues, distinct ids and a matching canonical answer',()=>{
  assert.equal(new Set(cluePuzzles.map(item=>item.id)).size,cluePuzzles.length);
  for(const item of cluePuzzles){assert.equal(item.clues.length,5);assert.equal(item.connections.length,5);assert.equal(submitGuess(item,freshClueState(),item.answer).state.status,'won');assert.equal(new URL(item.url).protocol,'https:');assert.match(item.spotifyUrl,/^https:\/\/open.spotify.com\/episode\/[a-zA-Z0-9]+$/);}
});
