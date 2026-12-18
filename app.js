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
    ['Weekend ideas', 'Build a small robot that follows a trail of paper arrows.\n\n#robotics'],
  ].map(([title, body], i) => ({
    title,
    body,
    id: uid(),
    star: !i,
    time: Date.now() - 86400000 * i,
    sample: true,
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
    '</div><div class="row"><button id="export">Download ↓</button><button class="right danger" id="delete">Delete</button></div>';
  $('#star').onclick = () => {
    current.star = !current.star;
    persist();
  };
  $('#change').onclick = () => edit(current);
  $('#export').onclick = () => download(current.title.replace(/[^\p{L}\d ._-]/gu, '_') + '.md', current.body);
  $('#delete').onclick = () => {
    if (confirm('Remove this note from your notebook?')) {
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
  const note = { id: editing?.id || uid(), star: editing?.star || false, title, body, time: Date.now() };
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
$('nav').onclick = (event) => {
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
  if (event.key === '/' && !$('#edit').open && document.activeElement !== query) {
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
