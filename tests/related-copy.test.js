import test from 'node:test';
import assert from 'node:assert/strict';
import {relatedCopyHtml} from '../src/related-copy.js';
test('extra source links render as normal hyperlinks alongside the episode link',()=>{
 const html=relatedCopyHtml({text:'Listen to this episode. [Read Article 8](https://treaties.un.org/doc/source/docs/A_RES_61_106-E.pdf).',linkText:'this episode',url:'https://shows.acast.com/fixture/episodes/one'});
 assert.match(html,/>this episode<\/a>/);assert.match(html,/href="https:\/\/treaties.un.org\/doc\/source\/docs\/A_RES_61_106-E.pdf"[^>]*>Read Article 8<\/a>/);assert.ok(!html.includes('[Read Article 8]'));
});
test('related copy escapes HTML and never turns executable links into anchors',()=>{
 const html=relatedCopyHtml({text:'<img src=x onerror=alert(1)> [Bad](javascript:alert(1)) [Safe](https://example.com/?a=1&b=2)',linkText:'unmatched',url:'javascript:alert(1)'});
 assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('href="javascript:'));assert.ok(html.includes('href="https://example.com/?a=1&amp;b=2"'));
});
