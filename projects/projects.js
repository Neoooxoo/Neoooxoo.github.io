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

  function resize() {
    const phone = screen.classList.contains('phone');
    const width = phone ? 390 : 1280;
    const scale = phone ? Math.min(screen.clientWidth / width, screen.clientHeight / 814) : screen.clientWidth / width;
    if (!scale) return;
    frame.style.width = width + 'px';
    frame.style.height = Math.ceil(screen.clientHeight / scale) + 'px';
    frame.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
  }
  const buttons = article.querySelectorAll('button[data-size]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const option of buttons) option.setAttribute('aria-pressed', String(button === option));
      screen.classList.toggle('phone', button.dataset.size === 'mobile');
      resize();
    });
  }
  new ResizeObserver(resize).observe(screen);
  resize();
}
projects.forEach(addProject);
