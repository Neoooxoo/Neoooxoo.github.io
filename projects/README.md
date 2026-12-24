# Adding a website to Projects

1. Copy your static site to its own folder under `projects/`, for example `projects/my-site/`. Keep its images, CSS and scripts together. Use relative links so the preview works locally too.
2. Open `projects/projects.js`. Copy the Stem & Still entry inside the `projects` array, including its trailing comma. Put the new entry first to show it at the top.
3. Edit the name, folder path, Polish and English text, and tools. For the example folder, set `url` to `'my-site/index.html'`. Use your own trusted sites, since the preview runs their scripts.
4. Open `projects/index.html` in a browser. Try PL, EN, Desktop, Phone and Open website before committing the new files.

The project list updates from this one array. No build or separate preview images are needed.
