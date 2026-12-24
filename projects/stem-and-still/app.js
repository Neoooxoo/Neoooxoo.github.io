const slides = [
  {
    title: 'Flowers for <em>living</em> moments.',
    description: 'Seasonal floral design for everyday gestures, memorable gatherings, and creative afternoons.',
    image: 'assets/hero.jpg',
    alt: 'An airy arrangement of lavender and ivory flowers in a ribbed glass vase',
    caption: 'Seasonal arrangements'
  },
  {
    title: 'A table in <em>full bloom.</em>',
    description: 'Personal floral styling for intimate celebrations, gatherings, and thoughtfully set tables.',
    image: 'assets/events.jpg',
    alt: 'Blush and ivory flowers on an elegant event table',
    caption: 'Event florals'
  },
  {
    title: 'Make something <em>beautiful.</em>',
    description: 'Gather in the studio for a hands-on introduction to arranging with seasonal flowers.',
    image: 'assets/workshops.jpg',
    alt: 'Hands arranging delicate flowers on a studio workbench',
    caption: 'Floral workshops'
  }
];

let currentSlide = 0;
const heroImage = document.querySelector('#hero-image');
const heroCopy = document.querySelector('#hero-copy');

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  const slide = slides[currentSlide];
  document.querySelector('#hero-title').innerHTML = slide.title;
  document.querySelector('#hero-description').textContent = slide.description;
  heroImage.src = slide.image;
  heroImage.alt = slide.alt;
  document.querySelector('#image-caption').textContent = slide.caption;
  document.querySelector('#slide-count').textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  for (const element of [heroImage, heroCopy]) {
    element.classList.remove('is-changing');
    void element.offsetWidth;
    element.classList.add('is-changing');
  }
}
document.querySelector('#prev-slide').addEventListener('click', () => showSlide(currentSlide - 1));
document.querySelector('#next-slide').addEventListener('click', () => showSlide(currentSlide + 1));

const seasons = {
  spring: {
    colors: [['Blush rose', '#e7afbc'], ['Buttercream', '#f4df9a'], ['Lilac', '#b8a5d1'], ['Fresh green', '#9eae83']],
    description: 'Spring inspiration includes tulips, ranunculus, and sweet peas. Soft petals and fresh greens create an airy feel.'
  },
  summer: {
    colors: [['Coral', '#e98771'], ['Sunflower', '#edbd54'], ['Cream', '#f4e5c4'], ['Leaf green', '#738d65']],
    description: 'Summer inspiration includes garden roses, cosmos, and zinnias. Bright colors bring energy to gatherings.'
  },
  autumn: {
    colors: [['Terracotta', '#bf7256'], ['Amber', '#d6a253'], ['Plum', '#825d77'], ['Olive', '#85865e']],
    description: 'Autumn inspiration includes chrysanthemums, dahlias, and seed heads. Rich tones add warmth and texture.'
  },
  winter: {
    colors: [['Ivory', '#eee3d2'], ['Berry', '#9c5267'], ['Misty blue', '#a8b8c5'], ['Evergreen', '#537564']],
    description: 'Winter inspiration includes hellebores, anemones, and evergreen foliage. Cool tones pair with deep berry accents.'
  }
};
const seasonTabs = [...document.querySelectorAll('[data-season]')];
const palette = document.querySelector('#palette');
const seasonPanel = document.querySelector('#season-panel');
function showSeason(tab, moveFocus = false) {
  const season = seasons[tab.dataset.season];
  seasonTabs.forEach(item => {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
  });
  seasonPanel.setAttribute('aria-labelledby', tab.id);
  palette.replaceChildren(...season.colors.map(([name, color], index) => {
    const swatch = document.createElement('div');
    swatch.className = 'swatch';
    swatch.style.setProperty('--swatch-index', index);
    const colorBlock = document.createElement('span');
    colorBlock.className = 'swatch-color';
    colorBlock.style.setProperty('--swatch', color);
    colorBlock.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'swatch-name';
    label.textContent = name;
    swatch.append(colorBlock, label);
    return swatch;
  }));
  document.querySelector('#season-description').textContent = season.description;
  if (moveFocus) tab.focus();
}
seasonTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showSeason(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % seasonTabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + seasonTabs.length) % seasonTabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = seasonTabs.length - 1;
    else return;
    event.preventDefault();
    showSeason(seasonTabs[next], true);
  });
});
showSeason(seasonTabs[0]);

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menuToggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
}
menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
window.matchMedia('(min-width: 801px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

// Motion is optional. Content stays visible when observers or animation are unavailable.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('#motion-toggle');
const revealItems = [...document.querySelectorAll('[data-reveal]')];
let motionPaused = false;
let revealObserver;
try { motionPaused = localStorage.getItem('stem-still-motion-paused') === 'true'; } catch {}

function revealAll() {
  if (revealObserver) revealObserver.disconnect();
  revealItems.forEach(item => item.classList.remove('reveal-pending'));
}
function startReveals() {
  revealAll();
  if (!('IntersectionObserver' in window) || motionPreference.matches || motionPaused) return;
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('reveal-pending');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  revealItems.forEach(item => {
    if (item.getBoundingClientRect().top > window.innerHeight + 20) {
      item.classList.add('reveal-pending');
      revealObserver.observe(item);
    }
  });
}
function updateMotion() {
  const reduced = motionPreference.matches;
  document.body.classList.toggle('motion-paused', motionPaused || reduced);
  motionToggle.setAttribute('aria-pressed', String(motionPaused || reduced));
  motionToggle.textContent = reduced ? 'Motion reduced' : motionPaused ? 'Resume motion' : 'Pause motion';
  motionToggle.disabled = reduced;
  startReveals();
}
motionToggle.addEventListener('click', () => {
  motionPaused = !motionPaused;
  try { localStorage.setItem('stem-still-motion-paused', String(motionPaused)); } catch {}
  updateMotion();
});
motionPreference.addEventListener('change', updateMotion);
revealItems.forEach(item => item.addEventListener('focusin', () => {
  item.classList.remove('reveal-pending');
  if (revealObserver) revealObserver.unobserve(item);
}));
updateMotion();
