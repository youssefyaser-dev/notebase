import { slug, render } from './markdown.js';

// Parses "---\ntitle: ...\ntags: a, b\n---" front matter.
export function parseNote(raw) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(raw); const meta = {}; let body = raw;
  if (m) { body = raw.slice(m[0].length); for (const line of m[1].split('\n')) { const k = /^(\w+):\s*(.*)$/.exec(line); if (k) meta[k[1]] = k[2]; } }
  const title = meta.title || (/^#\s+(.*)$/m.exec(body) || [])[1] || 'Untitled';
  const tags = (meta.tags || '').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
  const links = [...new Set([...body.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map((x) => slug(x[1])))];
  return { title, tags, links, body };
}

const STOP = new Set('a an the and or of to in on for is are was it this that with as at by be from'.split(' '));
const words = (t) => t.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

export class Base {
  constructor() { this.notes = new Map(); }
  add(raw, id) { const n = parseNote(raw); n.id = id || slug(n.title); n.words = words(n.title + ' ' + n.title + ' ' + n.body).filter((w) => !STOP.has(w)); this.notes.set(n.id, n); return n; }
  get(id) { return this.notes.get(id); }
  has(id) { return this.notes.has(id); }
  backlinks(id) { return [...this.notes.values()].filter((n) => n.links.includes(id) && n.id !== id).map((n) => n.id).sort(); }
  broken() { const out = []; for (const n of this.notes.values()) for (const l of n.links) if (!this.has(l)) out.push({ from: n.id, to: l }); return out; }
  tags() { const t = new Map(); for (const n of this.notes.values()) for (const g of n.tags) (t.get(g) || t.set(g, []).get(g)).push(n.id); return new Map([...t].sort()); }
  orphans() { return [...this.notes.keys()].filter((id) => !this.backlinks(id).length && !this.notes.get(id).links.length); }
  // Ranked search with TF-IDF style scoring; title matches count double (see add).
  search(q) {
    const terms = words(q).filter((w) => !STOP.has(w)); if (!terms.length) return [];
    const N = this.notes.size, df = (w) => [...this.notes.values()].filter((n) => n.words.some((x) => x.startsWith(w))).length;
    const res = [];
    for (const n of this.notes.values()) {
      let score = 0;
      for (const t of terms) { const tf = n.words.filter((x) => x.startsWith(t)).length; if (!tf) { score = -1; break; } score += (1 + Math.log(tf)) * Math.log(1 + N / df(t)); }
      if (score > 0) res.push({ id: n.id, title: n.title, score: Math.round(score * 100) / 100 });
    }
    return res.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  }
  html(id) { const n = this.get(id); return n ? render(n.body, { known: (s) => this.has(s) }) : ''; }
}
