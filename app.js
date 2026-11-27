import { Base } from './src/base.js';
import { NOTES } from './src/notes.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const kb = new Base(); NOTES.forEach((n) => kb.add(n));
let cur = 'welcome', query = '';

function nav(list) {
  $('nav').innerHTML = list.map((n) => `<a href="#/${n.id}" class="${n.id === cur ? 'on' : ''}">${esc(n.title)}${n.score ? `<small>${n.score}</small>` : ''}</a>`).join('') || '<p class="s">No matches</p>';
}
function view() {
  const n = kb.get(cur) || kb.get('welcome');
  $('doc').innerHTML = kb.html(n.id);
  const back = kb.backlinks(n.id), broken = kb.broken().filter((b) => b.from === n.id);
  $('side').innerHTML = `<h4>Backlinks</h4>${back.length ? back.map((b) => `<a href="#/${b}">${esc(kb.get(b).title)}</a>`).join('') : '<p>Nothing links here yet.</p>'}<h4>Tags</h4><div class="tags">${n.tags.map((t) => `<span>${esc(t)}</span>`).join('') || '<p>None</p>'}</div>${broken.length ? `<h4>Missing pages</h4>${broken.map((b) => `<p>${esc(b.to)}</p>`).join('')}` : ''}<p class="s" style="margin-top:20px">${kb.notes.size} notes, ${[...kb.notes.values()].reduce((s, x) => s + x.links.length, 0)} links</p>`;
  nav(query ? kb.search(query) : [...kb.notes.values()]);
  $('tags').innerHTML = [...kb.tags()].map(([t, ids]) => `<span data-t="${t}">${t} ${ids.length}</span>`).join('');
}
window.addEventListener('hashchange', () => { cur = location.hash.replace('#/', '') || 'welcome'; view(); });
$('q').addEventListener('input', () => { query = $('q').value; nav(query ? kb.search(query) : [...kb.notes.values()]); });
$('tags').onclick = (e) => { const t = e.target.dataset.t; if (t) { $('q').value = ''; query = ''; $('nav').innerHTML = kb.tags().get(t).map((id) => `<a href="#/${id}">${esc(kb.get(id).title)}</a>`).join(''); } };
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; };
cur = location.hash.replace('#/', '') || 'welcome'; view(); window.__ready = true;
