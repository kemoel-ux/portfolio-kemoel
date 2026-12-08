document.documentElement.classList.add('js');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
menu.hidden = false;
function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
document.querySelector('#year').textContent = new Date().getFullYear();
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('reveal'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.project, .about > div, .service').forEach(element => observer.observe(element));
}
document.querySelectorAll('.project-image img').forEach(img => {
  const fallback = () => {
    img.hidden = true; img.style.display = 'none';
    const label = document.createElement('span');
    label.className = 'image-fallback'; label.textContent = 'Ver capa e projeto no Behance ↗';
    img.parentElement.append(label);
  };
  img.addEventListener('error', fallback, { once: true });
  if (img.complete && img.naturalWidth === 0) fallback();
});

// Showreel do topo: pausa para quem prefere menos movimento
const reel = document.querySelector('#showreel');
if (reel && matchMedia('(prefers-reduced-motion: reduce)').matches) { reel.removeAttribute('autoplay'); reel.pause(); }

// Filmes: a lista fica em filmes.js
const filmList = document.querySelector('.film-list');
const screen = document.querySelector('#screen');
const player = document.querySelector('#film-player');
const filmTitle = document.querySelector('#film-title');
const filmInfo = document.querySelector('#film-info');
const youtubeId = url => (String(url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1] || String(url).trim();
const instagramId = url => (String(url).match(/instagram\.com\/(?:[\w.]+\/)?(?:reel|reels|p)\/([\w-]+)/) || [])[1];
const films = (window.FILMES || []).map(f => {
  if (f.youtube) return { ...f, yt: youtubeId(f.youtube), href: 'https://www.youtube.com/watch?v=' + youtubeId(f.youtube), capa: f.capa ? 'assets/filmes/' + f.capa : 'https://i.ytimg.com/vi/' + youtubeId(f.youtube) + '/hqdefault.jpg' };
  if (f.instagram) return { ...f, ig: instagramId(f.instagram), href: 'https://www.instagram.com/reel/' + instagramId(f.instagram) + '/', capa: f.capa ? 'assets/filmes/' + f.capa : '' };
  return { ...f, href: 'assets/filmes/' + f.arquivo, capa: 'assets/filmes/' + (f.capa || f.arquivo.replace(/\.\w+$/, '.jpg')) };
});

function showFilm(film, autoplay) {
  screen.querySelector('iframe')?.remove();
  if (film.yt || film.ig) {
    player.pause(); player.hidden = true;
    const frame = document.createElement('iframe');
    frame.src = film.yt
      ? 'https://www.youtube-nocookie.com/embed/' + film.yt + '?rel=0&playsinline=1' + (autoplay ? '&autoplay=1' : '')
      : 'https://www.instagram.com/reel/' + film.ig + '/embed/';
    if (film.ig) frame.className = 'instagram';
    frame.title = film.titulo; frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; frame.allowFullscreen = true;
    screen.prepend(frame);
  } else {
    player.hidden = false; player.poster = film.capa; player.src = film.href; player.setAttribute('aria-label', film.titulo);
    if (autoplay) player.play().catch(() => player.focus());
  }
  filmTitle.textContent = film.titulo;
  filmInfo.textContent = film.info || '';
}

films.forEach((film, index) => {
  const link = document.createElement('a');
  link.href = film.href;
  if (index === 0) link.setAttribute('aria-current', 'true');
  let img;
  if (film.capa) { img = document.createElement('img'); img.loading = 'lazy'; img.src = film.capa; img.alt = ''; }
  else { img = document.createElement('i'); img.className = 'film-thumb'; img.setAttribute('aria-hidden', 'true'); img.textContent = '▶'; }
  const label = document.createElement('span'); label.textContent = film.titulo;
  link.append(img, label);
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    filmList.querySelector('[aria-current]')?.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    showFilm(film, true);
    if (screen.getBoundingClientRect().top < 0 || matchMedia('(max-width:650px)').matches) screen.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  filmList.append(link);
});
if (films[0]) showFilm(films[0], false);
