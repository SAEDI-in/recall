'use strict';
function words(query) {
  return [
    ...new Set(
      (query.toLowerCase().match(/"[^"]+"|[^\s"]+/gu) || [])
        .map((x) => x.replaceAll('"', ''))
        .filter(Boolean),
    ),
  ];
}
function tags(body) {
  return [...new Set(body.toLowerCase().match(/#[\p{L}\d_-]+/gu) || [])];
}
function findNotes(notes, query, filter, sort) {
  const terms = words(query);
  const found = [];
  for (const n of notes) {
    if ((filter === 'Starred' && !n.star) || (filter.startsWith('#') && !tags(n.body).includes(filter)))
      continue;
    const title = n.title.toLowerCase(),
      content = n.body.toLowerCase();
    if (!terms.every((w) => title.includes(w) || content.includes(w))) continue;
    const positions = terms.map((w) => content.indexOf(w)).filter((v) => v >= 0);
    const offset = positions.length ? Math.max(0, Math.min(...positions) - 20) : 0;
    const snippet = (offset ? '…' : '') + n.body.slice(offset, offset + 140);
    const score = terms.reduce((s, v) => s + (title.includes(v) ? 5 : 0) + (content.includes(v) ? 1 : 0), 0);
    found.push({ note: n, score, snippet });
  }
  return found.sort((a, b) =>
    sort === 'Title'
      ? a.note.title.localeCompare(b.note.title)
      : (sort === 'Relevance' ? b.score - a.score : 0) || b.note.time - a.note.time,
  );
}

// Cards live on the source note, so deleting a note removes its cards too.
const intervals = [1, 3, 7, 14, 30];
function studyQueue(notes, now) {
  return notes
    .flatMap((note) => (note.cards || []).map((card) => ({ note, card })))
    .filter(({ card }) => card.due <= now)
    .sort((a, b) => a.card.due - b.card.due);
}
function schedule(card, remembered, now) {
  const days = remembered ? intervals[card.level] : 0;
  return {
    ...card,
    level: remembered ? Math.min(intervals.length - 1, card.level + 1) : 0,
    due: now + days * 86400000,
  };
}
if (typeof module !== 'undefined') module.exports = { findNotes, tags, words, schedule, studyQueue };
