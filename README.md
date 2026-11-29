# Skaityk!

Žaidimai vaikams, mokantis skaityti lietuviškai.

- [Skiemenys](skiemenys/) — sudėk žodį iš skiemenų.
- [Balsės](balses/) — įrašyk trūkstamas balses į žodį, suskirstytą skiemenimis.

## Adding a game

1. Put it in its own folder (`<name>/index.html`), registering the shared
   service worker: `navigator.serviceWorker.register("../sw.js", { scope: "../" })`.
2. Add a card to `index.html` (and a shortcut to `manifest.webmanifest`).
3. List the game's files in `FILES` in `sw.js` and bump `VERSION`.
