# Notebase

A markdown knowledge base with no dependencies. The renderer is written from scratch, notes link to each other with `[[wiki links]]`, every note shows its backlinks, and search is ranked.

![Notebase](docs/screenshots/deploy.png)

## What it does
- **Markdown**: headings, paragraphs, bold, italic, inline code, fenced code, links, ordered and bullet lists, task lists, quotes and rules. HTML in notes is escaped and only `http`, `https`, `mailto`, `#` and `/` links are kept.
- **Wiki links**: `[[Deploy Guide]]` or `[[Deploy Guide|the guide]]`. A link to a page that does not exist is shown dashed in red and listed under "Missing pages".
- **Front matter**: `title:` and `tags:` at the top of a note.
- **Backlinks, tag index, orphan finder, broken link report** in `src/base.js`.
- **Search**: every word must match (prefixes allowed), scored by word frequency and how rare the word is across notes. Title words count double.

```js
import { Base } from './src/base.js';
const kb = new Base();
kb.add('---\ntitle: Deploy Guide\ntags: ops\n---\nShip with [[Rollback Plan]].');
kb.backlinks('rollback-plan');   // ['deploy-guide']
kb.search('roll');               // ranked matches
kb.html('deploy-guide');         // rendered HTML
```

![Search](docs/screenshots/search-dark.png)

## Run and test
```
npm start      # http://localhost:8770
npm test
```
MIT licensed. The sample notes describe a made-up team.
