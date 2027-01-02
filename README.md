# Skaityk!

Žaidimai vaikams, mokantis skaityti lietuviškai.

- [Mišrus](misrus/) — visi žaidimai pakaitomis: kiekvienas žodis iš kito
  žaidimo, žvaigždutės bendros.
- [Skiemenys](skiemenys/) — sudėk žodį iš skiemenų.
- [Balsės](balses/) — įrašyk trūkstamas balses į žodį, suskirstytą skiemenimis.
- [Paveikslėliai](paveiksleliai/) — perskaityk žodį ir rask jo paveikslėlį
  (kiti paveikslėliai — žodžiai, prasidedantys panašiai).
- [Veiksmai](veiksmai/) — perskaityk veiksmo žodį („skrenda“) ir rask jo
  paveikslėlį (✈️).
- [Kas vyksta](kas-vyksta/) — atvirkščiai: pažiūrėk į paveikslėlį ir rask
  veiksmo žodį. Žodžiai ir kodas bendri, `veiksmai/` aplanke.

## Adding a game

1. Put it in its own folder (`<name>/index.html`), registering the shared
   service worker: `navigator.serviceWorker.register("../sw.js", { scope: "../" })`.
2. Add a card to `index.html` (and a shortcut to `manifest.webmanifest`).
3. List the game's files in `FILES` in `sw.js` and bump `VERSION`.
4. For stars and levels, include `../zvaigzdes.css` and `../zvaigzdes.js`, put
   `<div id="stars" class="stars"></div>` in the header and call
   `createStars({ game, onNewRound })`: `stars.right()` when a word is solved,
   `stars.wrong()` on a mistake, and ignore input while `stars.locked`.
5. To join Mišrus, include `../misrus/misrus.js`, use `MIX.key(game)` for the
   stars and easy-mode keys, go to the next word with `MIX.next(game)` when
   `MIX.on`, and add the game to `GAMES` in `misrus/misrus.js`.

## License

Copyright 2026 Vaidas Pilkauskas. Licensed under the [Apache License 2.0](LICENSE).
