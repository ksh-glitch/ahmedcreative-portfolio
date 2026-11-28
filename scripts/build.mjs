import { readFile, writeFile } from 'node:fs/promises';

const galleryFile = new URL('../public/films.json', import.meta.url);
const pageFile = new URL('../public/index.html', import.meta.url);
const films = JSON.parse(await readFile(galleryFile, 'utf8'));
const categories = new Set(['Documentary', 'Travel', 'Commercial']);
const seenIds = new Set();
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => escapes[character]);
}

function renderCard(film, index) {
  for (const field of ['id', 'title', 'category', 'context', 'description', 'credit', 'duration', 'poster']) {
    if (typeof film[field] !== 'string' || !film[field].trim()) {
      throw new Error(`Missing or empty film field: ${field}`);
    }
  }
  if (!/^\d+$/.test(film.id) || seenIds.has(film.id)) {
    throw new Error(`Invalid or duplicate Vimeo ID: ${film.id}`);
  }
  if (!categories.has(film.category) || !/^\d+:[0-5]\d$/.test(film.duration)) {
    throw new Error(`Check the category and duration for ${film.title}`);
  }
  const poster = new URL(film.poster);
  if (poster.protocol !== 'https:' || poster.hostname !== 'i.vimeocdn.com') {
    throw new Error(`Expected a Vimeo HTTPS poster for ${film.title}`);
  }

  seenIds.add(film.id);
  return `<article class="film-card" data-category="${film.category}" data-id="${film.id}">
  <a href="https://vimeo.com/${film.id}" data-film="${film.id}">
    <span class="sr">Play film</span>
    <div class="poster">
      <img src="${escapeHtml(film.poster)}" alt="" loading="lazy" decoding="async">
      <span class="run">${film.duration}</span>
    </div>
    <div class="card-line">
      <p class="kind">${film.category} · ${escapeHtml(film.context)}</p>
      <h3>${escapeHtml(film.title)}</h3>${index === 0 ? `
      <p class="lead-credit">${escapeHtml(film.credit)}</p>` : ''}
    </div>
  </a>
</article>`;
}

if (!Array.isArray(films) || !films.length) {
  throw new Error('The film gallery needs at least one entry.');
}
const cards = films.map(renderCard).join('\n');
const page = await readFile(pageFile, 'utf8');
const startMarker = '<!-- FILMS:START -->';
const endMarker = '<!-- FILMS:END -->';
const start = page.indexOf(startMarker);
const end = page.indexOf(endMarker);
if (start < 0 || end < start + startMarker.length ||
    page.lastIndexOf(startMarker) !== start || page.lastIndexOf(endMarker) !== end) {
  throw new Error('Expected one FILMS:START and FILMS:END pair in public/index.html.');
}

const updated = page.slice(0, start + startMarker.length) + '\n' + cards + '\n' + page.slice(end);
if (page !== updated) await writeFile(pageFile, updated);
console.log(`Built ${films.length} film cards.`);
