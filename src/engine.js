import {validatePodcastLinks} from './podcast-links.js';
export const pointsFor = (round, event) => event?.points ?? 2 + Math.floor(round / 2);
export const maxScore = events => events.reduce((sum, event, round) => sum + pointsFor(round, event), 0);
export const ordered = events => [...events].sort((a, b) => a.year - b.year);
export function correctSlot(timeline, event, slot) {
  return Number.isInteger(slot) && slot >= 0 && slot <= timeline.length &&
    (slot === 0 || timeline[slot - 1].year <= event.year) &&
    (slot === timeline.length || event.year <= timeline[slot].year);
}
export function evaluatePlacement(timeline, event, slot, round) {
  if (!Number.isInteger(slot) || slot < 0 || slot > timeline.length) throw new Error('Invalid timeline position.');
  const valid = Array.from({length:timeline.length+1},(_,i)=>i).filter(i=>correctSlot(timeline,event,i));
  const distance = Math.min(...valid.map(i=>Math.abs(slot-i)));
  return {correct:distance===0, points:distance===0?pointsFor(round,event):distance===1?1:0, distance};
}
export function validatePuzzle(puzzle) {
  if (!puzzle || !/^[a-z0-9-]+$/.test(puzzle.id) || !puzzle.title || !puzzle.anchor || !Array.isArray(puzzle.events) || puzzle.events.length !== 8) throw new Error('A puzzle needs an id, title, anchor and eight events.');
  const ids = new Set();
  for (const event of [puzzle.anchor, ...puzzle.events]) {
    if (!event.id || ids.has(event.id) || !Number.isFinite(event.year) || event.year === 0 || !event.title || !event.detail) throw new Error('Events need unique ids, a nonzero numeric year, a title and detail.');
    ids.add(event.id);
    if(event.podcast!==undefined)validatePodcastLinks(event.podcast);
    if (event.points !== undefined && (!Number.isInteger(event.points) || event.points < 2 || event.points > 5)) throw new Error('Event points must be an integer from 2 to 5.');
    if (event.related !== undefined) {
      if (!Array.isArray(event.related)) throw new Error('Related reading must be a list of paragraphs.');
      for (const item of event.related) {
        let url;
        try { url = new URL(item.url); } catch { throw new Error('Related reading needs a valid HTTPS link.'); }
        if (typeof item.text !== 'string' || !item.text.trim() || typeof item.linkText !== 'string' || !item.linkText.trim() || !item.text.includes(item.linkText) || url.protocol !== 'https:') throw new Error('Related reading needs copy, matching link text and an HTTPS link.');
      }
    }
  }
  return puzzle;
}
