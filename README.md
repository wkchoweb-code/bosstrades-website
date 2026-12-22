# Bosstrades LLC Website

Static, Vercel-ready marketing site for Bosstrades LLC, an independent local operator based in Elkridge, MD 21075. The site presents Pokémon card vending machine placement for venues in Elkridge, Howard County, and nearby Maryland.

## Stack

- `index.html`, `styles.css`, and `script.js` at the repository root
- No build step and no runtime server configuration
- Placement inquiries submit to Web3Forms from the browser

## Local preview

```bash
npm start
```

Then open `http://localhost:4173`.

## Verification

```bash
npm test
```

The test script checks that the required files exist, that `images/vending-machine.jpg` is a valid non-empty JPEG, that `images/bosstrades-logo.png` and `images/favicon.png` exist and are referenced in `index.html`, that the Web3Forms access key is present, and that restricted terms do not appear in the site files.

## Deploy

Import this repository into Vercel as a static project. The site is served from the repository root.
