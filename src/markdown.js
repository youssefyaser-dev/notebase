// A small Markdown renderer: headings, paragraphs, bold, italic, code, links, lists, quotes, fenced code, rules and [[wiki links]].
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slug = (s) => s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');

export function inline(src, { known = () => true } = {}) {
  const codes = []; let s = src.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, label) => `<a class="wiki${known(slug(t)) ? '' : ' missing'}" href="#/${slug(t)}">${label || t}</a>`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => /^(https?:|#|\/|mailto:)/.test(u) ? `<a href="${u}">${t}</a>` : t);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
}

export function render(md, opts = {}) {
  const lines = md.replace(/\r\n/g, '\n').split('\n'); const out = []; let i = 0;
  const isBlock = (l) => /^(#{1,6}\s|>\s?|```|[-*]\s|\d+\.\s|---+\s*$)/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if (l.startsWith('```')) { const code = []; i++; while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]); i++; out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`); continue; }
    if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) { out.push(`<h${m[1].length} id="${slug(m[2])}">${inline(m[2], opts)}</h${m[1].length}>`); i++; continue; }
    if (/^---+\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (l.startsWith('>')) { const q = []; while (i < lines.length && lines[i].startsWith('>')) q.push(lines[i++].replace(/^>\s?/, '')); out.push(`<blockquote>${render(q.join('\n'), opts)}</blockquote>`); continue; }
    if (/^[-*]\s/.test(l) || /^\d+\.\s/.test(l)) {
      const ordered = /^\d+\./.test(l), items = [];
      while (i < lines.length && (ordered ? /^\d+\.\s/ : /^[-*]\s/).test(lines[i])) items.push(lines[i++].replace(ordered ? /^\d+\.\s/ : /^[-*]\s/, ''));
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.map((x) => { const t = /^\[( |x)\]\s(.*)$/.exec(x); return t ? `<li class="task"><input type="checkbox" disabled${t[1] === 'x' ? ' checked' : ''}> ${inline(t[2], opts)}</li>` : `<li>${inline(x, opts)}</li>`; }).join('')}</${ordered ? 'ol' : 'ul'}>`); continue;
    }
    const p = []; while (i < lines.length && lines[i].trim() && !isBlock(lines[i])) p.push(lines[i++]);
    out.push(`<p>${inline(p.join(' '), opts)}</p>`);
  }
  return out.join('\n');
}
