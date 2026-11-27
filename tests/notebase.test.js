import test from 'node:test';
import assert from 'node:assert/strict';
import { render, inline, slug } from '../src/markdown.js';
import { Base, parseNote } from '../src/base.js';

test('slugs', () => { assert.equal(slug('Rate Limiting & Queues!'), 'rate-limiting-queues'); assert.equal(slug('  Hello  '), 'hello'); });

test('headings, paragraphs and inline styles', () => {
  const h = render('# Title\n\nSome **bold** and *soft* text with `code`.');
  assert.match(h, /<h1 id="title">Title<\/h1>/); assert.match(h, /<strong>bold<\/strong>/); assert.match(h, /<em>soft<\/em>/); assert.match(h, /<code>code<\/code>/);
});

test('html is escaped, code is kept literal', () => {
  assert.equal(inline('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
  assert.match(render('```\n<b>*x*</b>\n```'), /<pre><code>&lt;b&gt;\*x\*&lt;\/b&gt;<\/code><\/pre>/);
  assert.match(inline('`a<b`'), /<code>a&lt;b<\/code>/);
});

test('links: only safe urls are linked', () => {
  assert.match(inline('[site](https://example.test)'), /<a href="https:\/\/example.test">site<\/a>/);
  assert.equal(inline('[bad](javascript:void)'), 'bad');
});

test('lists, tasks, quotes and rules', () => {
  assert.match(render('- one\n- two'), /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(render('1. a\n2. b'), /<ol>/);
  assert.match(render('- [x] done\n- [ ] todo'), /checked> done[\s\S]*<input type="checkbox" disabled> todo/);
  assert.match(render('> quoted *line*'), /<blockquote><p>quoted <em>line<\/em><\/p><\/blockquote>/);
  assert.match(render('a\n\n---\n\nb'), /<hr>/);
});

test('wiki links mark missing targets', () => {
  const h = inline('See [[Deploy Guide]] and [[Ghost|a ghost]]', { known: (s) => s === 'deploy-guide' });
  assert.match(h, /<a class="wiki" href="#\/deploy-guide">Deploy Guide<\/a>/); assert.match(h, /class="wiki missing" href="#\/ghost">a ghost/);
});

test('front matter, title and tags', () => {
  const n = parseNote('---\ntitle: Cache Notes\ntags: Redis, performance\n---\nBody [[Other]] and [[Other|again]]');
  assert.equal(n.title, 'Cache Notes'); assert.deepEqual(n.tags, ['redis', 'performance']); assert.deepEqual(n.links, ['other']);
  assert.equal(parseNote('# From heading\n\ntext').title, 'From heading');
});

const kb = () => { const b = new Base();
  b.add('---\ntitle: Deploy Guide\ntags: ops\n---\nShip with [[Rollback Plan]] ready. Uses [[Missing Page]].');
  b.add('---\ntitle: Rollback Plan\ntags: ops, safety\n---\nRevert the release quickly.');
  b.add('---\ntitle: Lunch Ideas\ntags: life\n---\nFalafel on Thursday.'); return b; };

test('backlinks, broken links, tags and orphans', () => {
  const b = kb();
  assert.deepEqual(b.backlinks('rollback-plan'), ['deploy-guide']); assert.deepEqual(b.broken(), [{ from: 'deploy-guide', to: 'missing-page' }]);
  assert.deepEqual([...b.tags().keys()], ['life', 'ops', 'safety']); assert.deepEqual(b.tags().get('ops'), ['deploy-guide', 'rollback-plan']); assert.deepEqual(b.orphans(), ['lunch-ideas']);
});

test('search ranks title hits higher and supports prefixes', () => {
  const b = kb();
  assert.equal(b.search('rollback')[0].id, 'rollback-plan'); assert.equal(b.search('roll').length, 2);
  assert.deepEqual(b.search('falafel').map((r) => r.id), ['lunch-ideas']); assert.deepEqual(b.search('the of'), []); assert.deepEqual(b.search('falafel rollback'), []);
});

test('rendered note links to known notes', () => {
  const h = kb().html('deploy-guide'); assert.match(h, /class="wiki" href="#\/rollback-plan"/); assert.match(h, /wiki missing/);
});
