// Add another entry here. Paths are relative to projects/index.html.
const projects = [
  {
    name: 'Stem & Still',
    url: 'stem-and-still/index.html',
    kind: { pl: 'Strona koncepcyjna', en: 'Concept website' },
    description: {
      pl: 'Dla fikcyjnej pracowni florystycznej w Portland zaprojektowałem galerię bukietów i przewodnik po kolorach kwiatów na każdą porę roku.',
      en: 'For this fictional Portland flower studio, I built a bouquet gallery and a color guide that changes with the seasons.'
    },
    tools: ['HTML', 'CSS', 'JavaScript']
  },
  {
    name: 'Bunzo',
    url: 'bunzo/index.html',
    kind: { pl: 'Strona koncepcyjna', en: 'Concept website' },
    description: {
      pl: 'Polskojęzyczna strona fikcyjnej burgerowni nad Rio Negro. Zajrzyj do menu, sprawdź skład burgerów i przewiń stronę, żeby zobaczyć, jak składa się Podwójny Bunzo.',
      en: 'A Polish-language site for a fictional burger shop on the Rio Negro. Browse the menu, check the ingredients, and scroll to see how the Double Bunzo comes together.'
    },
    tools: ['HTML', 'CSS', 'JavaScript']
  },
  {
    name: 'Forno!',
    url: 'forno/index.html',
    kind: { pl: 'Strona koncepcyjna', en: 'Concept website' },
    description: {
      pl: 'Strona fikcyjnej pizzerii neapolitańskiej na krakowskim Kazimierzu. Przejrzyj menu ośmiu pizz i sprawdź ich składniki.',
      en: 'A site for a fictional Neapolitan pizzeria in Kraków’s Kazimierz district. Explore eight pizzas and see what goes into each one.'
    },
    tools: ['HTML', 'CSS', 'JavaScript']
  },
  {
    name: 'Solenne',
    url: 'solenne/index.html',
    kind: { pl: 'Sklep demonstracyjny', en: 'Demo storefront' },
    description: {
      pl: 'Sklep demonstracyjny gdańskiej pracowni jubilerskiej. Odkryj kolekcje Perla, Selva i Terra oraz obejrzyj biżuterię z bliska.',
      en: 'A demo storefront for a jewelry studio in Gdańsk. Explore the Perla, Selva, and Terra collections and take a closer look at each piece.'
    },
    tools: ['HTML', 'CSS', 'JavaScript']
  },
];

function addProject(project, index) {
  const article = document.getElementById('project').content.firstElementChild.cloneNode(true);
  article.querySelector('h2').textContent = project.name;
  for (const key of ['kind', 'description']) {
    Object.assign(article.querySelector('.' + key).dataset, project[key]);
  }
  article.querySelector('.stack').textContent = project.tools.join(', ');
  article.querySelector('.open').href = project.url;
  article.querySelector('.filename').textContent = project.url;
  const screen = article.querySelector('.screen');
  const frame = screen.querySelector('iframe');
  frame.dataset.project = project.name;
  if (index === 0) frame.loading = 'eager';
  frame.src = project.url;
  document.getElementById('showcase').append(article);

  const compact = matchMedia('(max-width: 600px)');
  let selectedSize;
  const buttons = article.querySelectorAll('button[data-size]');

  function resize() {
    const phone = screen.classList.contains('phone');
    const width = phone ? 390 : 1280;
    const fitWidth = screen.clientWidth / width;
    const scale = phone && !compact.matches ? Math.min(fitWidth, screen.clientHeight / 814) : fitWidth;
    if (!scale) return;
    frame.style.width = width + 'px';
    frame.style.height = Math.ceil(screen.clientHeight / scale) + 'px';
    frame.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
  }
  function updatePreview() {
    const size = selectedSize ?? (compact.matches ? 'mobile' : 'desktop');
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.size === size));
    }
    screen.classList.toggle('phone', size === 'mobile');
    resize();
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      selectedSize = button.dataset.size;
      updatePreview();
    });
  }
  compact.addEventListener('change', updatePreview);
  new ResizeObserver(resize).observe(screen);
  updatePreview();
}
projects.forEach(addProject);
