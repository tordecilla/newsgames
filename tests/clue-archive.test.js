import test from 'node:test';
import assert from 'node:assert/strict';
import {loadClueArchive} from '../src/games/clues/archive.js';
import {cluePuzzles} from '../src/games/clues/puzzles.js';
test('clue archive loads only the selected JSON and preserves directly linked snapshots',async()=>{
 const sample=cluePuzzles[0],archive=cluePuzzles.map(item=>({id:item.id,date:item.editionDate})),seen=[];
 const fetcher=async url=>{seen.push(url);return {ok:true,json:async()=>url.endsWith('index.json')?archive:{...sample,id:url.split('/').at(-1).replace('.json','')}};};
 const result=await loadClueArchive('',fetcher);assert.equal(result.puzzle.id,sample.id);assert.equal(seen.length,2);
 const snapshot=await loadClueArchive('prior-build',fetcher);assert.equal(snapshot.puzzle.id,'prior-build');assert.equal(snapshot.editions.filter(item=>item.date===sample.editionDate).length,1);assert.equal(snapshot.editions[0].id,'prior-build');
});
test('clue archive rejects missing editions, invalid dates, unsafe links and malformed clue content',async()=>{
 const sample=cluePuzzles[0],archive=[{id:sample.id,date:sample.editionDate}];
 const fetcher=value=>async url=>({ok:true,json:async()=>url.endsWith('index.json')?archive:value});
 await assert.rejects(loadClueArchive('../private',fetcher(sample)),/invalid/);
 await assert.rejects(loadClueArchive('',fetcher({...sample,editionDate:'2026-02-31'})),/date/);
 await assert.rejects(loadClueArchive('',fetcher({...sample,url:'javascript:alert(1)'})),/links/);
 await assert.rejects(loadClueArchive('',fetcher({...sample,clues:[]})),/five/);
 await assert.rejects(loadClueArchive('',async()=>({ok:false})),/could not be loaded/);
});
