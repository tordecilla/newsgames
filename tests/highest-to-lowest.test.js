import test from 'node:test';
import assert from 'node:assert/strict';
import {puzzle} from '../src/games/highest-to-lowest/content.js';
import {editions} from '../src/games/budget/content.js';
import {correctOrder,evaluateOrder,moveCard,restoreState} from '../src/games/highest-to-lowest/engine.js';
test('fresh five-card puzzle has distinct, previously unused agencies and a descending answer',()=>{
 assert.equal(puzzle.cards.length,5);
 const used=new Set(editions.flatMap(e=>e.cards.map(c=>c.name)));
 assert(puzzle.cards.every(c=>!used.has(c.name)));
 assert.deepEqual(correctOrder(puzzle.cards),['sports','space','film','library','gab']);
 assert.equal(puzzle.sourceType,'GAA');assert.equal(puzzle.year,2026);
});
test('moves preserve all five cards and checking scores the submitted positions',()=>{
 const start=puzzle.cards.map(c=>c.id),moved=moveCard(start,'library',3);
 assert.deepEqual(start,['library','space','gab','sports','film']);
 assert.deepEqual(moved,['space','gab','sports','library','film']);
 assert.equal(evaluateOrder(puzzle.cards,start).score,1);
 assert.equal(evaluateOrder(puzzle.cards,correctOrder(puzzle.cards)).score,5);
 assert.throws(()=>evaluateOrder(puzzle.cards,['sports','sports','film','library','gab']));
 assert.deepEqual(moveCard(start,'library',-1),start);
});
test('saved completion needs a valid full order and scores are derived from it',()=>{
 assert.deepEqual(restoreState(puzzle.cards,{order:['bad'],submitted:true}),{order:puzzle.cards.map(c=>c.id),submitted:false});
 const saved=restoreState(puzzle.cards,{order:puzzle.cards.map(c=>c.id),submitted:true,score:5});
 assert.equal(evaluateOrder(puzzle.cards,saved.order).score,1);
});
