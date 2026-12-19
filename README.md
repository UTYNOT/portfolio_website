# Tony Tu: portfolio

Live at https://utynot.github.io/portfolio_website/

## How it is hosted

GitHub Pages serves the root of the `main` branch (`index.html`, `assets/`, `images/`). Nothing runs on my own computer.

The source is in `source/` (React, TypeScript, Vite). When a change to `source/` is pushed to `main`, the "Build site" workflow in `.github/workflows/build.yml` builds it and commits the result to the root, and Pages publishes it a minute or two later. Do not edit the files in the root by hand: the next build replaces them.

## Changing the site

```
git pull
cd source
npm install
npm run dev        # preview locally while editing
npm test           # checks the content file
npm run check      # checks wording rules and that every picture exists
```

Then commit and push. The site updates itself.

All the words on the site live in `source/src/content.ts`, and pictures go in `source/public/images/`.

Illustrations and scenes are AI generated pixel art (the scenes are redrawn from my own photos). Real photos, screenshots and plots are inside the project pages that have them.
