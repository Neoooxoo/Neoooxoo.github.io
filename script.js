const translations = {
  "pl": {
    "title": "Adam Majcherczyk – programista",
    "n1": "O mnie",
    "name": "Adam Majcherczyk",
    "nameDot": "Adam Majcherczyk.",
    "h2b": "Umiejętności i nauka.",
    "know": "umiem",
    "basics": "znam podstawy",
    "now": "uczę się",
    "next": "w planach",
    "starting": "dopiero zaczynam",
    "h2c": "Kontakt.",
    "cp": "Możesz napisać do mnie po polsku lub angielsku.",
    "foot": "Adam Majcherczyk",
    "projects": "Projekty",
    "viewWork": "Zobacz projekty",
    "workTitle": "Projekty – Adam Majcherczyk",
    "workHeading": "Projekty.",
    "open": "Otwórz stronę",
    "desktop": "Komputer",
    "mobile": "Telefon",
    "preview": "Podgląd",
    "info": "Informacje",
    "infoTitle": "Informacje – Adam Majcherczyk",
    "infoHeading": "Informacje.",
    "intro": "Jestem programistą z Polski. Tworzę strony internetowe, a ostatnio uczę się też C++, C# i modelowania w Blenderze.",
    "moreInfo": "Umiejętności i nauka",
    "jump": "Podskocz!",
    "traits": "Cechy charakteru.",
    "traitsText": "Jestem ekstrawertykiem. Mówię wprost, szybko się uczę i zachowuję spokój pod presją.",
    "emailMe": "Napisz do mnie",
    "copy": "Kopiuj adres",
    "copied": "Skopiowano!",
    "selected": "Zaznaczono adres",
    "repo": "Kod portfolio"
  },
  "en": {
    "title": "Adam Majcherczyk – Programmer",
    "n1": "About me",
    "name": "Adam Majcherczyk",
    "nameDot": "Adam Majcherczyk.",
    "h2b": "Skills and learning.",
    "know": "I know them",
    "basics": "I know the basics",
    "now": "Learning",
    "next": "Up next",
    "starting": "Just starting",
    "h2c": "Contact.",
    "cp": "You can write to me in English or Polish.",
    "foot": "Adam Majcherczyk",
    "projects": "Projects",
    "viewWork": "View projects",
    "workTitle": "Projects – Adam Majcherczyk",
    "workHeading": "Projects.",
    "open": "Open website",
    "desktop": "Desktop",
    "mobile": "Phone",
    "preview": "Preview",
    "info": "Information",
    "infoTitle": "Information – Adam Majcherczyk",
    "infoHeading": "Information.",
    "intro": "I’m a programmer from Poland. I build websites, and lately I’ve been learning C++, C# and 3D modeling in Blender.",
    "moreInfo": "Skills and learning",
    "jump": "Jump!",
    "traits": "Character traits.",
    "traitsText": "I’m an extrovert. I speak my mind, learn quickly and stay calm under pressure.",
    "emailMe": "Email me",
    "copy": "Copy address",
    "copied": "Copied!",
    "selected": "Address selected",
    "repo": "Portfolio source"
  }
};

function setLanguage(lang) {
  const copy = translations[lang];
  document.documentElement.lang = lang;
  document.title = document.body.classList.contains('work') ? copy.workTitle : document.body.classList.contains('info') ? copy.infoTitle : copy.title;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const label = copy[el.dataset.i18n];
    if (typeof label === 'string') el.textContent = label;
  });
  document.querySelectorAll('[data-label]').forEach(el => {
    el.setAttribute('aria-label', copy[el.dataset.label]);
  });
  document.querySelectorAll('.sw button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
  });
  document.querySelectorAll('[data-copy]').forEach(el => {
    el.textContent = el.dataset[lang] || el.dataset.en || el.dataset.pl;
  });
  document.querySelectorAll('iframe[data-project]').forEach(frame => {
    frame.title = copy.preview + ' — ' + frame.dataset.project;
  });
  // Local file previews can have separate storage per page.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href*="index.html"]').forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set('lang', lang);
      link.href = url.href;
    });
  }
}

const preferenceKey = 'portfolio-language';

function supportedLanguage(tag) {
  const language = tag?.toLowerCase().split('-')[0];
  return language === 'pl' || language === 'en' ? language : undefined;
}

function startingLanguage() {
  let saved;
  try { saved = supportedLanguage(localStorage.getItem(preferenceKey)); } catch {}
  const linked = supportedLanguage(new URLSearchParams(location.search).get('lang'));
  // Local preview links carry the selection across separate file URLs.
  const preferred = location.protocol === 'file:' ? linked || saved : saved || linked;
  if (preferred) return preferred;

  const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of browserLanguages) {
    const language = supportedLanguage(tag);
    if (language) return language;
  }
  return 'pl';
}

document.querySelectorAll('.sw button').forEach(button => {
  button.addEventListener('click', () => {
    const language = button.dataset.lang;
    setLanguage(language);
    try { localStorage.setItem(preferenceKey, language); } catch {}
    if (location.protocol === 'file:' && location.search) {
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      try { history.replaceState(null, '', url.href); } catch {}
    }
  });
});
setLanguage(startingLanguage());

const scene = document.querySelector('.scene');
if (scene) {
  scene.addEventListener('click', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    scene.classList.add('jumping');
  });
  const land = event => {
    if (event.animationName === 'hop') scene.classList.remove('jumping');
  };
  scene.addEventListener('animationend', land);
  scene.addEventListener('animationcancel', land);
}

// Preserve old bookmarks when sections change pages.
if (document.body.classList.contains('info') && location.hash === '#nauka') {
  location.replace('../index.html' + location.search + '#nauka');
}
if (scene && location.hash === '#kontakt') {
  location.replace('information/index.html' + location.search + location.hash);
}

document.querySelectorAll('.toolbar button').forEach(button => {
  button.addEventListener('click', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frame = button.closest('.preview').querySelector('iframe');
    frame.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
  });
});

const details = document.querySelector('.profile-details');
if (details && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  details.classList.add('reveal-on-scroll');
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    details.classList.remove('reveal-on-scroll');
    observer.disconnect();
  }, { rootMargin: '0px 0px 40px' });
  observer.observe(details);
}

const copyButton = document.querySelector('.copy-email');
if (copyButton) {
  let reset;
  copyButton.addEventListener('click', async () => {
    const email = document.querySelector('.say a');
    let message;
    try {
      await navigator.clipboard.writeText(email.textContent);
      message = 'copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(email);
      message = 'selected';
    }
    const label = key => translations[document.documentElement.lang][key];
    copyButton.textContent = label(message);
    clearTimeout(reset);
    reset = setTimeout(() => { copyButton.textContent = label('copy'); }, 2200);
  });
}
