const cinema = document.querySelector('#cinema');
const cards = [...document.querySelectorAll('.film-card')];
const filters = [...document.querySelectorAll('[data-filter]')];
const picks = [...document.querySelectorAll('[data-feature]')];
const more = document.querySelector('#more-films');
let category = 'All';
let limit = 6;

function updateLibrary() {
  const matching = cards.filter(card => category === 'All' || card.dataset.category === category);
  const visible = new Set(matching.slice(0, limit));
  for (const card of cards) card.hidden = !visible.has(card);
  const remaining = matching.length - visible.size;
  more.parentElement.hidden = remaining === 0;
  more.textContent = 'Show all ' + matching.length + ' films';
  document.querySelector('#library-status').textContent = visible.size + ' of ' + matching.length + ' films shown.';
}

function openFilm(film) {
  const player = document.createElement('iframe');
  player.src = 'https://player.vimeo.com/video/' + film.id + '?autoplay=1&dnt=1';
  player.title = film.title + ' — Vimeo film player';
  player.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
  player.allowFullscreen = true;
  player.referrerPolicy = 'strict-origin-when-cross-origin';
  document.querySelector('#screen').replaceChildren(player);
  document.querySelector('#film-title').textContent = film.title;
  document.querySelector('#film-context').textContent = [film.category, film.context, film.duration].join(' / ');
  document.querySelector('#film-description').textContent = film.description;
  document.querySelector('#film-credit').textContent = film.credit;
  document.querySelector('#watch-source').href = 'https://vimeo.com/' + film.id;
  cinema.showModal();
  document.querySelector('#close-film').focus({preventScroll:true});
}

function selectFeature(film) {
  const button = document.querySelector('.hero-play');
  button.dataset.film = film.id;
  button.href = 'https://vimeo.com/' + film.id;
  document.querySelector('#hero-action').textContent = film.id === '741626597' ? 'Play showreel' : 'Play film';
  document.querySelector('#hero-time').textContent = film.duration;
  document.querySelector('#frame-title').textContent = film.title;
  document.querySelector('#hero-poster').src = film.poster;
  for (const pick of picks) pick.setAttribute('aria-pressed', String(pick.dataset.feature === film.id));
}

async function enableScreeningRoom() {
  const response = await fetch('/films.json');
  if (!response.ok) return;
  const catalog = new Map((await response.json()).map(film => [film.id, film]));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-film]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const film = catalog.get(link.dataset.film);
    if (!film || typeof cinema.showModal !== 'function') return;
    event.preventDefault();
    openFilm(film);
  });
  for (const pick of picks) {
    pick.addEventListener('click', () => selectFeature(catalog.get(pick.dataset.feature)));
  }
  document.querySelector('.frame-picks').hidden = false;
}

for (const filter of filters) {
  filter.addEventListener('click', () => {
    category = filter.dataset.filter;
    limit = 6;
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    updateLibrary();
  });
}
more.addEventListener('click', () => {
  const firstNew = cards.find(card => card.hidden && (category === 'All' || card.dataset.category === category));
  limit = cards.length;
  updateLibrary();
  firstNew?.querySelector('a').focus({preventScroll:true});
});
document.querySelector('.filters').hidden = false;
document.querySelector('#close-film').addEventListener('click', () => cinema.close());
cinema.addEventListener('close', () => document.querySelector('#screen').replaceChildren());
cinema.addEventListener('click', event => {
  if (event.target !== cinema) return;
  const box = cinema.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) cinema.close();
});
updateLibrary();
enableScreeningRoom().catch(() => { /* The generated film links remain available. */ });
