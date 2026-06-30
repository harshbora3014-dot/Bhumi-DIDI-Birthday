# Bhumi Didi Birthday Website

A self-contained interactive birthday experience built from the supplied 15-screen design.

## Open locally

Open `index.html` directly, or serve this folder with any static server.

## Publish

Upload the entire `birthday-site` folder to GitHub Pages, Netlify, or Vercel. No build command or dependencies are required.

## Customise

- Passcode: change `PASSCODE` near the top of `script.js`.
- Gift digits: change each `data-digit` in `index.html`.
- Final message: edit the `<article class="letter">` block in `index.html`.
- Music: the original ambient melody is generated in `createMusic()` in `script.js`; no audio file is needed.

The microphone feature requires HTTPS (or localhost) and asks the visitor for permission. Clicking the cake always works as a fallback.
