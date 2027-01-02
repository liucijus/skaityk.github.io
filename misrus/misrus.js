// Mišrus: every word comes from a different game.
//
// A game page opened with "?mix" plays in mixed mode: stars, level and the
// easy toggle are shared under "misrus", and the next word (Toliau, Enter, or
// the button after a win/loss) opens another game instead of staying put.
// misrus/index.html just starts at a random game.
//
// Usage in a game:
//   const next = MIX.on ? () => MIX.next("balses") : newRound;
//   createStars({ game: MIX.key("balses"), onNewRound: next, ... })
//   localStorage key for easy mode: MIX.key("balses") + "-easy"
//   lastWord: start from MIX.lastWord, call MIX.remember(word) after picking.
const MIX = (() => {
  const GAMES = ["skiemenys", "balses", "paveiksleliai", "veiksmai", "kas-vyksta"];
  const on = new URLSearchParams(location.search).has("mix");
  const LAST = "misrus-last";

  // Pages live in sibling folders: "../<game>/index.html?mix".
  function go(game) {
    location.replace(`../${game}/index.html?mix`);   // back button goes home, not through every word
  }

  let lastWord = "";
  try { if (on) lastWord = sessionStorage.getItem(LAST) || ""; } catch {}

  return {
    on,
    GAMES,
    go,
    key: game => (on ? "misrus" : game),
    get lastWord() { return lastWord; },
    remember(word) {
      lastWord = word;
      try { if (on) sessionStorage.setItem(LAST, word); } catch {}
    },
    // Another game than the current one, so the kind of task always changes.
    next(current) {
      const others = GAMES.filter(g => g !== current);
      go(others[Math.floor(Math.random() * others.length)]);
    },
  };
})();
