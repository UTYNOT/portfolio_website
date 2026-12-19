# Tony Tu: portfolio

Live site files are in the root of this repository (`index.html`, `assets/`, `images/`), so GitHub Pages can serve the `main` branch as it is.

The source is in `source/` (React, TypeScript, Vite).

```
cd source
npm install
npm run dev        # work on it locally
npm run build      # writes source/dist
npm test           # checks the content file
npm run check      # checks wording rules and that every picture exists
```

To publish a change, build, then copy the contents of `source/dist` over the root of the repository and push.

All the words on the site live in `source/src/content.ts`. Illustrations are AI generated pixel art; real photos and plots are inside the project pages that have them.
