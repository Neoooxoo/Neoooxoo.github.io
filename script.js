const translations = {
  "pl": {
    "title": "Adam Majcherczyk – programista",
    "n1": "O mnie",
    "n3": "Kontakt",
    "name": "Adam Majcherczyk",
    "nameDot": "Adam Majcherczyk.",
    "l1": "Napisz do mnie",
    "l2": "Czego się uczę",
    "slimeAlt": "Maskotka",
    "mascot": "Maskotka",
    "h2a": "O mnie.",
    "outH": "Cechy charakteru",
    "outP": "Szczery, spokojny pod presją, szybko się uczę, ekstrawertyk.",
    "h2b": "Czego używam i czego się uczę.",
    "db": "PHP, MySQL, bazy danych",
    "know": "umiem",
    "basics": "trochę znam, dalej się uczę",
    "now": "uczę się teraz",
    "next": "w planach",
    "h2c": "Kontakt.",
    "cp": "Napisz, jeśli masz pytanie.",
    "foot": "Adam Majcherczyk",
    "projects": "Projekty",
    "viewWork": "Zobacz projekty",
    "workTitle": "Projekty – Adam Majcherczyk",
    "workHeading": "Projekty.",
    "open": "Otwórz stronę",
    "desktop": "Komputer",
    "mobile": "Telefon",
    "preview": "Podgląd"
  },
  "en": {
    "title": "Adam Majcherczyk – Programmer",
    "n1": "About me",
    "n3": "Contact",
    "name": "Adam Majcherczyk",
    "nameDot": "Adam Majcherczyk.",
    "l1": "Get in touch",
    "l2": "What I’m learning",
    "slimeAlt": "Mascot",
    "mascot": "Mascot",
    "h2a": "About me.",
    "outH": "Character traits",
    "outP": "Sincere, calm under pressure, a fast learner, extrovert.",
    "h2b": "What I use and what I’m learning.",
    "db": "PHP, MySQL, databases",
    "know": "I know it",
    "basics": "know the basics, still learning",
    "now": "learning now",
    "next": "up next",
    "h2c": "Contact.",
    "cp": "Write to me if you have a question.",
    "foot": "Adam Majcherczyk",
    "projects": "Projects",
    "viewWork": "View projects",
    "workTitle": "Projects – Adam Majcherczyk",
    "workHeading": "Projects.",
    "open": "Open website",
    "desktop": "Desktop",
    "mobile": "Phone",
    "preview": "Preview"
  }
};

function setLanguage(lang) {
  const copy = translations[lang];
  document.documentElement.lang = lang;
  document.title = document.body.classList.contains('work') ? copy.workTitle : copy.title;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = copy[el.dataset.i18n];
  });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => {
    el.alt = copy[el.dataset.i18nAlt];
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
  try { localStorage.setItem('lang', lang); } catch {}
}

document.querySelectorAll('.sw button').forEach(button => {
  button.addEventListener('click', () => setLanguage(button.dataset.lang));
});
let saved;
try { saved = localStorage.getItem('lang'); } catch {}
setLanguage(saved === 'en' ? 'en' : 'pl');

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('section h2, section .row, section .lang, .contact .say, .contact p, .contact .links, .contact .mini').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}
