import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {episodePlatformUrl,validatePodcastLinks,podcastLinks,preferredPodcastUrl,podcastLinksHtml} from '../src/podcast-links.js';
import {quizShareData,SITE_TITLE} from '../src/sharing.js';
const acast='https://shows.acast.com/teka-teka/episodes/example',spotify='https://open.spotify.com/episode/abc123';
test('podcast options accept episode URLs and reject show links, unsafe URLs and lookalike domains',()=>{
 assert.equal(episodePlatformUrl(acast,'acast'),acast);assert.equal(episodePlatformUrl(spotify,'spotify'),spotify);
 for(const url of ['https://open.spotify.com/show/abc','https://open.spotify.com.evil.example/episode/abc','http://open.spotify.com/episode/abc','javascript:alert(1)','https://user:password@open.spotify.com/episode/abc'])assert.equal(episodePlatformUrl(url,'spotify'),'');
 assert.throws(()=>validatePodcastLinks({acastUrl:acast,spotifyUrl:'',preferred:'spotify'}),/preferred/);
 assert.throws(()=>validatePodcastLinks({acastUrl:acast,spotifyUrl:'https://open.spotify.com/show/abc',preferred:'acast'}),/Spotify episode/);
 assert.ok(validatePodcastLinks({acastUrl:acast,spotifyUrl:spotify,preferred:'spotify'}));
});
test('platform preference changes the episode inline link and keeps both listening options',()=>{
 const event={related:[{url:acast}],podcast:{acastUrl:acast,spotifyUrl:spotify,preferred:'spotify'}};
 assert.equal(preferredPodcastUrl(event,acast),spotify);assert.equal(preferredPodcastUrl(event,'https://nasa.gov/history/'),'https://nasa.gov/history/');
 assert.equal(preferredPodcastUrl(event,acast+'?source=share'),spotify);
 assert.ok(podcastLinksHtml(event).includes(`href="${spotify}"`));assert.ok(podcastLinksHtml(event).includes(`href="${acast}"`));
 assert.equal(podcastLinks({related:[{url:acast}]}).acastUrl,acast);assert.equal(podcastLinksHtml({related:[{url:'https://nasa.gov/history/'}]}),'');
});
test('sharing uses the stable quiz URL and shares scores without historical answers',()=>{
 const puzzle=JSON.parse(readFileSync(new URL('../public/puzzles/turning-points.json',import.meta.url))),answers=puzzle.events.map((event,index)=>({correct:index!==1,points:index!==1?event.points:0}));
 const link=quizShareData(puzzle,answers,'https://quiz.example',false),results=quizShareData(puzzle,answers,'https://quiz.example',true);
 assert.equal(link.title,SITE_TITLE);assert.equal(link.url,`https://quiz.example/games/flashback/?puzzle=${puzzle.id}`);assert.ok(!link.text.includes('correct'));
 assert.match(results.text,/7 of 8 correct/);assert.ok(results.text.includes('🟩🟥🟩'));assert.ok(!results.text.includes(puzzle.events[0].detail));assert.ok(!results.text.includes(puzzle.events[0].title));
});
