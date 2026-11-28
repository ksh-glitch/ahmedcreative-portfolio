const cinema = document.querySelector('#cinema');
const cards = [...document.querySelectorAll('.film-card')];
const filters = [...document.querySelectorAll('[data-filter]')];
const picks = [...document.querySelectorAll('[data-feature]')];
const more = document.querySelector('#more-films');
let category = 'All';
let limit = 6;

function updateLibrary() {
  document.querySelector('#film-list').toggleAttribute('data-filtered', category !== 'All');
  const matching = cards.filter(card => category === 'All' || card.dataset.category === category);
  const visible = new Set(matching.slice(0, limit));
  for (const card of cards) card.hidden = !visible.has(card);
  const remaining = matching.length - visible.size;
  more.parentElement.hidden = remaining === 0;
  more.textContent = 'Show all ' + matching.length + ' films';
  document.querySelector('#library-status').textContent = visible.size + ' of ' + matching.length + ' films shown.';
}

const studioIntro = 'https://33mm.co.uk/wp-content/uploads/2019/03/Website-Intros_2-small.mp4';
const fullReel = document.querySelector('#full-reel');

function showScreen() {
  if (!cinema.open) cinema.showModal();
  document.querySelector('#close-film').focus({preventScroll:true});
}

function openStudioIntro() {
  const player = document.createElement('video');
  player.controls = true;
  player.autoplay = true;
  player.playsInline = true;
  player.src = studioIntro;
  player.setAttribute('aria-label', '33mm studio intro, a silent montage');
  document.querySelector('#screen').replaceChildren(player);
  document.querySelector('#film-title').textContent = '33mm Studio Intro';
  document.querySelector('#film-context').textContent = 'Studio preview / 0:08';
  document.querySelector('#film-description').textContent = 'A silent montage from the opening of the 33mm studio website.';
  document.querySelector('#film-credit').textContent = 'Production · 33mm';
  const source = document.querySelector('#watch-source');
  source.href = 'https://33mm.co.uk/';
  source.textContent = 'Visit the studio';
  document.querySelector('#studio-option').hidden = true;
  showScreen();
}

document.addEventListener('click', event => {
  if (!event.target.closest('a[data-studio]') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof cinema.showModal !== 'function') return;
  event.preventDefault();
  openStudioIntro();
});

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
  document.querySelector('#watch-source').textContent = 'Watch on Vimeo';
  document.querySelector('#studio-option').hidden = false;
  showScreen();
}

async function selectFeature(film) {
  const poster = document.querySelector('#hero-poster');
  poster.dataset.selection = film.id;
  if (poster.src !== film.poster) {
    const next = new Image();
    next.src = film.poster;
    try {
      await next.decode();
    } catch {
      return;
    }
    if (poster.dataset.selection !== film.id) return;
    poster.src = next.src;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      poster.animate([{opacity: .72, transform: 'scale(1.015)'}, {opacity: 1, transform: 'scale(1)'}],
        {duration: 260, easing: 'ease-out'});
    }
  }
  const button = document.querySelector('.hero-play');
  const isStudio = film.id === '741626597';
  button.toggleAttribute('data-studio', isStudio);
  if (isStudio) delete button.dataset.film;
  else button.dataset.film = film.id;
  button.href = isStudio ? studioIntro : 'https://vimeo.com/' + film.id;
  fullReel.hidden = !isStudio;
  document.querySelector('#hero-action').textContent = isStudio ? 'Studio intro' : 'Play film';
  document.querySelector('#hero-time').textContent = isStudio ? '0:08' : film.duration;
  document.querySelector('#frame-title').textContent = film.title;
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

const photography = document.querySelector('#photography');
const photoSets = [...photography.querySelectorAll('[data-photo-set]')];
const photoChoices = [...photography.querySelectorAll('[data-photo-choice]')];
const photoFrames = photoSets.map(set => set.querySelector('iframe'));

function choosePhotoSet(id) {
  for (const set of photoSets) {
    set.toggleAttribute('data-active', set.dataset.photoSet === id);
  }
  for (const choice of photoChoices) {
    choice.setAttribute('aria-pressed', String(choice.dataset.photoChoice === id));
  }
}
for (const choice of photoChoices) {
  choice.addEventListener('click', () => choosePhotoSet(choice.dataset.photoChoice));
}
choosePhotoSet(photoSets[0].dataset.photoSet);
photography.dataset.enhanced = '';
photography.querySelector('.photo-choices').hidden = false;

// Instagram reports the full height of each post, including its attribution and controls.
window.addEventListener('message', event => {
  if (event.origin !== 'https://www.instagram.com' || typeof event.data !== 'string') return;
  const frame = photoFrames.find(item => item.contentWindow === event.source);
  if (!frame) return;
  let message;
  try { message = JSON.parse(event.data); } catch { return; }
  const height = message?.details?.height;
  if (message?.type !== 'MEASURE' || !Number.isFinite(height) || height < 200 || height > 2200) return;
  frame.height = Math.ceil(height);
  frame.dataset.measured = '';
});
