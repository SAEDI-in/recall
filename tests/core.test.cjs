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
