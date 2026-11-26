import test from 'node:test';
import assert from 'node:assert/strict';
import {editionsByDate,formatEditionDate,validEditionDate} from '../src/editions.js';
test('edition navigation sorts by date and shows the newest indexed snapshot per date',()=>{
 const archive=[{id:'old',date:'2025-12-31'},{id:'latest-build',date:'2026-11-26'},{id:'older-build',date:'2026-11-26'},{id:'middle',date:'2026-01-01'}];
 assert.deepEqual(editionsByDate(archive).map(edition=>edition.id),['latest-build','middle','old']);
 assert.deepEqual(editionsByDate(archive,archive[2]).map(edition=>edition.id),['older-build','middle','old']);
 assert.deepEqual(archive.map(edition=>edition.id),['old','latest-build','older-build','middle']);
});
test('dates are calendar-valid and formatted without timezone shifts',()=>{
 for(const date of ['2026-02-30','2026-13-01','2026-1-01','garbage',null])assert.equal(validEditionDate(date),false);
 assert.equal(validEditionDate('2024-02-29'),true);assert.equal(formatEditionDate('2026-01-01'),'January 1, 2026');
 assert.deepEqual(editionsByDate([{id:'bad',date:'2026-02-30'},{id:'../path',date:'2026-11-26'}]),[]);
});
