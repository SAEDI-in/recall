'use strict';
const key = 'recall.notes.v1',
  e = escapeHTML;
let notes = restore(
  key,
  [
    [
      'Robotics workshop',
      'The robotics club meets on Friday at noon in the design studio. Bring your laptop and a USB cable.\n\nWorkshop plan\n\n01   Calibrate the line sensors\n02   Test turns on the obstacle course\n03   Record a short demo of the final run\n\n#campus #robotics',
    ],
    [
      'Field notes on search',
      'Show a result in context. A snippet should include the words someone searched for, even if they appear near the end of a long note.\n\n#research #design',
    ],
    [
      'Design critique',
      'Ask the team to try importing two lecture notes and finding the reading list. Observe where they get stuck.\n\n#design #campus',
    ],
    [
      'Reading list',
      'Graph traversal, recursion and data structures. Review breadth-first search before the next lab.\n\n#research',
    ],
    [
      'Graph traversal',
      'Breadth-first search explores a graph one layer at a time. A queue keeps the earliest discovery first. Mark nodes as visited when adding them to avoid cycles. In an unweighted graph, the first path to a node is a shortest path.\n\n#algorithms #revision',
    ],
    ['Weekend ideas', 'Build a small robot that follows a trail of paper arrows.\n\n#robotics'],
  ].map(([title, body], i) => ({
    title,
    body,
    id: uid(),
    star: !i,
    time: Date.now() - 86400000 * i,
    sample: true,
    cards:
      title === 'Graph traversal'
        ? [
            [
              'Which data structure keeps breadth-first search in discovery order?',
              'A queue. It removes the earliest enqueued node first.',
            ],
            [
              'When should you mark a node as visited in BFS?',
              'When you enqueue it, so two neighbours cannot add it twice.',
            ],
            [
              'When does BFS give a shortest path?',
              'When every edge has the same positive cost, such as an unweighted graph.',
            ],
          ].map(([question, answer]) => ({ question, answer, id: uid(), due: 0, level: 0 }))
        : [],
  })),
);
let filter = 'All notes',
  selected,
  editing;
const query = $('#query');
function highlight(text) {
  const terms = words(query.value).slice(0, 32);
  if (!terms.length) return e(text);
  const pattern = terms.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return text
    .split(new RegExp('(' + pattern + ')', 'giu'))
    .map((s, i) => (i % 2 ? '<mark>' + e(s) + '</mark>' : e(s)))
    .join('');
}
function date(n) {
  return new Date(n.time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
function render() {
  updateDue();
  const topics = [...new Set(notes.flatMap((n) => tags(n.body)))].sort();
  if (filter.startsWith('#') && !topics.includes(filter)) filter = 'All notes';
  const chip = (f) =>
    '<button class="ghost ' +
    (filter === f ? 'active' : '') +
    '" data-filter="' +
    e(f) +
    '">' +
    e(f) +
    '</button>';
  $('#filters').innerHTML = ['All notes', 'Starred'].map(chip).join('');
  $('#tags').innerHTML = topics.map(chip).join('');
  $('#clearSamples').hidden = !notes.some((n) => n.sample);
  const results = findNotes(notes, query.value, filter, $('#sort').value);
  $('#count').textContent = results.length + ' ' + (results.length === 1 ? 'note' : 'notes');
  $('#list').innerHTML = '';
  const current = results.find((r) => r.note.id === selected)?.note || results[0]?.note;
  selected = current?.id;
  const reader = $('#reader');
  if (!current) {
    reader.innerHTML = notes.length
      ? '<h2>No matching notes</h2><p>Try fewer keywords or search all notes.</p><br><button id="reset">Reset search</button>'
      : '<h2>Your notebook is empty</h2><p>Write a note or import a Markdown or text file to start.</p>';
    if ($('#reset')) $('#reset').onclick = reset;
    return;
  }
  $('#list').innerHTML = results
    .map(
      ({ note: n, snippet }) =>
        '<button data-id="' +
        e(n.id) +
        '" class="' +
        (selected === n.id ? 'active' : '') +
        '"><strong>' +
        (n.star ? '★ ' : '') +
        highlight(n.title) +
        '</strong><p>' +
        highlight(snippet) +
        '</p><small>' +
        date(n) +
        (n.sample ? ' · Sample' : '') +
        '</small></button>',
    )
    .join('');
  reader.innerHTML =
    '<div class="row wrap"><span class="pill">' +
    (current.sample ? 'Sample note' : 'Local note') +
    '</span><button class="right" id="star">' +
    (current.star ? '★ Starred' : '☆ Star') +
    '</button><button id="change">Edit</button></div><h2>' +
    highlight(current.title) +
    '</h2><small>' +
    date(current) +
    ' · ' +
    current.body.trim().split(/\s+/).length +
    ' words</small><div id="body">' +
    highlight(current.body) +
    '</div><div class="row wrap"><button class="primary" id="addCard">＋ Add card</button><button id="export">Download ↓</button><button class="right danger" id="delete">Delete</button></div>';
  $('#addCard').onclick = () => createCard(current);
  $('#star').onclick = () => {
    current.star = !current.star;
    persist();
  };
  $('#change').onclick = () => edit(current);
  $('#export').onclick = () => download(current.title.replace(/[^\p{L}\d ._-]/gu, '_') + '.md', current.body);
  $('#delete').onclick = () => {
    if (confirm('Delete this note and any cards attached to it?')) {
      notes = notes.filter((n) => n !== current);
      persist();
    }
  };
}
function persist() {
  save(key, notes);
  render();
}
function reset() {
  query.value = '';
  filter = 'All notes';
  $('#list').scrollTop = 0;
  render();
}
function edit(n) {
  editing = n;
  const f = $('#form').elements;
  f.title.value = n?.title || '';
  f.body.value = n?.body || '';
  $('#edit').showModal();
}
$('#form').onsubmit = (event) => {
  event.preventDefault();
  const f = event.target.elements,
    title = f.title.value.trim(),
    body = f.body.value;
  if (!title || !body.trim()) return alert('Add a title and some text.');
  const note = {
    cards: editing?.cards || [],
    id: editing?.id || uid(),
    star: editing?.star || false,
    title,
    body,
    time: Date.now(),
  };
  notes = [note, ...notes.filter((n) => n !== editing)];
  selected = note.id;
  $('#edit').close();
  reset();
  persist();
};
$('#new').onclick = () => edit();
$('#cancel').onclick = () => $('#edit').close();
$('#clearSamples').onclick = () => {
  notes = notes.filter((n) => !n.sample);
  persist();
};
$('nav.stack').onclick = (event) => {
  const button = event.target.closest('[data-filter]');
  if (button) {
    filter = button.dataset.filter;
    render();
  }
};
$('#list').onclick = (event) => {
  const btn = event.target.closest('button');
  if (btn) {
    selected = btn.dataset.id;
    render();
    if (innerWidth < 670) $('#reader').scrollIntoView({ block: 'start' });
  }
};
query.maxLength = 256;
query.oninput = () => {
  selected = null;
  $('#list').scrollTop = 0;
  render();
};
$('#sort').onchange = render;
document.onkeydown = (event) => {
  if (event.key === '/' && !$('dialog[open]') && document.activeElement !== query) {
    event.preventDefault();
    query.focus();
  }
};
async function importNotes(files) {
  const added = [];
  for (const file of files) {
    if (!/\.(txt|md|markdown)$/i.test(file.name) || file.size > 500000 || added.length >= 50) continue;
    try {
      const body = await file.text();
      if (body.trim()) added.push({ id: uid(), title: file.name, body, time: Date.now(), star: false });
    } catch {}
  }
  $('#files').value = '';
  notes = added.concat(notes);
  selected = added[0]?.id;
  reset();
  if (save(key, notes))
    notice(
      'Imported ' +
        added.length +
        ' of ' +
        files.length +
        ' files. Up to 50 text or Markdown files, 500 KB each.',
    );
}
$('#import').onclick = () => $('#files').click();
$('#files').onchange = (event) => importNotes([...event.target.files]);
document.ondragover = (event) => event.preventDefault();
document.ondrop = (event) => {
  event.preventDefault();
  importNotes([...event.dataTransfer.files]);
};
render();

function updateDue() {
  const total = notes.reduce((sum, n) => sum + (n.cards?.length || 0), 0);
  $('#due').textContent = studyQueue(notes, Date.now()).length + ' due · ' + total + ' total';
}
function createCard(note) {
  const selection = window.getSelection();
  const text =
    selection && $('#body').contains(selection.anchorNode) && $('#body').contains(selection.focusNode)
      ? selection.toString()
      : '';
  $('#sourceTitle').textContent = note.title;
  const form = $('#cardForm');
  form.reset();
  const answer = (text || note.body).trim();
  form.elements.answer.value = answer.length <= 1500 ? answer : '';
  form.onsubmit = (event) => {
    event.preventDefault();
    const question = form.elements.question.value.trim(),
      answer = form.elements.answer.value.trim();
    if (!question || !answer) return alert('Fill in both sides of the card.');
    (note.cards ??= []).push({ id: uid(), question, answer, due: 0, level: 0 });
    note.sample = false;
    $('#creator').close();
    persist();
  };
  $('#creator').showModal();
}
$('#closeCard').onclick = () => $('#creator').close();
let queue;
function showCard() {
  const flash = $('#flash');
  const all = notes.flatMap((note) => (note.cards || []).map((card) => ({ card, note })));
  $('#collection').hidden = !all.length;
  $('#deck').innerHTML = all
    .map(
      ({ card, note }, i) =>
        '<div class="row"><div class="grow">' +
        e(card.question) +
        '<br><small>' +
        e(note.title) +
        ' · ' +
        (card.due <= Date.now() ? 'Due now' : 'Next review ' + new Date(card.due).toLocaleString()) +
        '</small></div><button data-remove="' +
        i +
        '" class="danger">Remove</button></div>',
    )
    .join('');
  $('#deck').onclick = (event) => {
    const entry = all[event.target.dataset.remove];
    if (!entry || !confirm('Delete this card?')) return;
    entry.note.cards = entry.note.cards.filter((c) => c !== entry.card);
    queue = queue.filter((item) => item.card !== entry.card);
    persist();
    showCard();
  };
  if (!queue.length) {
    flash.innerHTML = all.length
      ? '<h2>All caught up.</h2><p>Next review ' +
        new Date(Math.min(...all.map((x) => x.card.due))).toLocaleString() +
        '</p>'
      : '<h2>Make your first card</h2><p>Open a note, select an answer and choose Add card. Write a question to test yourself later.</p>';
    return;
  }
  const { card, note } = queue[0];
  flash.innerHTML =
    '<div class="eyebrow">' +
    queue.length +
    ' left · ' +
    (note.sample ? 'Sample · ' : '') +
    e(note.title) +
    '</div><h2>' +
    e(card.question) +
    '</h2><button id="reveal" class="primary">Show answer</button><div id="answer" hidden><p>' +
    e(card.answer) +
    '</p><div class="row wrap"><button id="again">Try again</button><button class="primary" id="got">Got it · ' +
    intervals[card.level] +
    (card.level ? ' days' : ' day') +
    '</button></div></div>';
  $('#reveal').onclick = () => {
    $('#reveal').hidden = true;
    $('#answer').hidden = false;
    $('#again').focus();
  };
  function grade(remembered) {
    Object.assign(card, schedule(card, remembered, Date.now()));
    const item = queue.shift();
    if (!remembered) queue.push(item);
    persist();
    showCard();
    ($('#reveal') || $('#leave')).focus();
  }
  $('#again').onclick = () => grade(false);
  $('#got').onclick = () => grade(true);
}
$('#study').onclick = () => {
  queue = studyQueue(notes, Date.now());
  $('#collection').open = false;
  showCard();
  $('#session').showModal();
};
$('#leave').onclick = () => $('#session').close();
window.addEventListener('focus', updateDue);
if (location.hash === '#study') $('#study').click();
