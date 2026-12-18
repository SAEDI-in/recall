const test = require('node:test'),
  assert = require('node:assert/strict');
const { findNotes, tags, words } = require('../search.js');
const notes = [
  { title: 'Design', body: 'A club meets at noon #campus', time: 1, star: true },
  { title: 'Club', body: 'Design sprint at noon', time: 2 },
];
const search = (q, filter = 'All notes') => findNotes(notes, q, filter, 'Relevance');
test('all search terms must occur and title matches rank first', () => {
  assert.equal(search('CLUB noon')[0].note.title, 'Club');
  assert.equal(search('club midnight').length, 0);
});
test('phrases and filters', () => {
  assert.equal(search('"club meets"').length, 1);
  assert.equal(search('club', '#campus').length, 1);
  assert.equal(search('club', 'Starred')[0].note.title, 'Design');
  assert.deepEqual(tags(' #design #design #冬'), ['#design', '#冬']);
});
test('snippets start near the first hit', () => {
  const [result] = findNotes(
    [{ title: 'Note', body: 'a'.repeat(300) + 'hello' }],
    'hello',
    'All notes',
    'Relevance',
  );
  assert.match(result.snippet, /hello/);
});
const { schedule, studyQueue } = require('../search.js');
test('Remembered cards come back at increasing intervals and reset on retry', () => {
  let card = { level: 0, due: 0 };
  for (const days of [1, 3, 7, 14, 30, 30]) {
    const { due } = card;
    card = schedule(card, true, due);
    assert.equal(card.due - due, days * 86400000);
  }
  assert.deepEqual(schedule(card, false, 100), { level: 0, due: 100 });
});
test('Older notes need no migration, cards retain their source and only due cards appear', () => {
  const note = { cards: [{ due: 300 }, { due: 20 }, { due: 50 }] };
  const queue = studyQueue([...notes, note], 50);
  assert.deepEqual(
    queue.map((x) => x.card.due),
    [20, 50],
  );
  assert.equal(queue[0].note, note);
});
