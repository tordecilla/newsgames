import test from 'node:test';
import assert from 'node:assert/strict';
import {edition,editions,getEdition} from '../src/games/budget/content.js';
import {evaluateGuess,restoreGuesses} from '../src/games/budget/engine.js';
import {describeBudgetSource} from '../src/games/budget/sources.js';

test('the sample has five audited cards and four comparisons against the preceding card',()=>{
 assert.equal(edition.cards.length,5);
 assert.deepEqual(edition.cards.map(c=>c.amount),[986964000,2838780000,1057033000,3468029000,1127241000]);
 const saved=['higher','lower','higher','lower'].reduce((guesses,choice)=>[...guesses,evaluateGuess(edition.cards,guesses,choice)],[]);
 assert.equal(saved.filter(g=>g.correct).length,4);
 assert.equal(evaluateGuess(edition.cards,saved,'higher'),null);
});
test('saved scores are recalculated from choices and malformed storage is tolerated',()=>{
 assert.deepEqual(restoreGuesses(edition.cards,null),[]);
 const restored=restoreGuesses(edition.cards,[{choice:'lower',correct:true},{choice:'higher',correct:true}]);
 assert.deepEqual(restored.map(r=>r.correct),[false,false]);
 assert.equal(evaluateGuess(edition.cards,[],'invalid'),null);
});
test('the new edition has five distinct audited programs and independent identity',()=>{
 const latest=getEdition();
 assert.equal(latest.id,'everyday-essentials-2026-v1');
 assert.equal(getEdition(edition.id),edition);
 assert.equal(new Set(editions.map(e=>e.id)).size,editions.length);
 assert.equal(new Set(latest.cards.map(c=>c.id)).size,5);
 assert.deepEqual(latest.cards.map(c=>c.amount),[25695443000,9563551000,1500000000,51864795000,10680275000]);
 const guesses=restoreGuesses(latest.cards,['lower','lower','higher','lower'].map(choice=>({choice})));
 assert.equal(guesses.filter(g=>g.correct).length,4);
});
test('the archive contains seven distinct editions on a three-day cadence',()=>{
 assert.equal(editions.length,7);
 assert.equal(new Set(editions.map(e=>e.id)).size,7);
 assert.equal(getEdition().date,'2026-12-02');
 assert.equal(getEdition(edition.id).date,'2026-11-29');
 for(const [i,puzzle] of editions.entries()){
  assert.equal(puzzle.cards.length,5);
  assert.equal(puzzle.sourceType,'GAA');
  assert.equal(describeBudgetSource(puzzle).label,'2026 GAA');
  assert.equal(new Set(puzzle.cards.map(card=>card.id)).size,5);
  assert(puzzle.cards.every(card=>Number.isSafeInteger(card.amount)&&card.amount>0));
  assert(puzzle.cards.every((card,j)=>j===0||card.amount!==puzzle.cards[j-1].amount));
  if(i)assert.equal(Date.parse(puzzle.date)-Date.parse(editions[i-1].date),3*24*60*60*1000);
 }
});
test('source labels distinguish enacted GAA from proposed NEP without using puzzle dates',()=>{
 assert.equal(describeBudgetSource(getEdition()).verb,'allocates');
 const proposed=describeBudgetSource({year:2027,sourceType:'NEP',date:'2026-11-14'});
 assert.equal(proposed.label,'2027 NEP');
 assert.equal(proposed.status,'Proposed');
 assert.equal(proposed.verb,'proposes');
 assert.equal(describeBudgetSource(getEdition(),{budgetSource:{year:2027,sourceType:'NEP'}}).label,'2027 NEP');
 assert.throws(()=>describeBudgetSource({year:2027}),/source type/);
});
