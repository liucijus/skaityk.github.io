// Stars and levels, shared by every game.
//
// Rules: a solved word gives +1 star, every wrong answer takes 1 away.
// Reaching WIN stars wins the round and raises the level; dropping below 0
// loses the round (the level stays). Each new round starts with START stars.
// After a wrong answer the game is locked for a moment, so tapping through
// every option quickly doesn't pay off.
//
// Usage:
//   const stars = createStars({ game: "skiemenys", onNewRound: newRound });
//   stars.right()   // word solved; returns true if that won the round
//   stars.wrong()   // wrong answer; returns true if that lost the round
//   stars.locked    // ignore input while true
// Needs <div id="stars"></div> in the page and zvaigzdes.css.
function createStars({ game, onNewRound, onUnlock = () => {} }) {
  const START = 2, WIN = 5, PAUSE_MS = 1500, WIN_DELAY_MS = 900;
  const key = game + "-stars";
  const el = document.getElementById("stars");

  let { stars, level } = load();
  let locked = false;

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      if (s && Number.isInteger(s.stars) && Number.isInteger(s.level)) {
        return { stars: Math.min(Math.max(s.stars, 0), WIN - 1), level: Math.max(s.level, 1) };
      }
    } catch {}
    return { stars: START, level: 1 };
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify({ stars, level })); } catch {}
  }

  function render() {
    el.innerHTML = "";
    el.setAttribute("aria-label", `${level} lygis, ${stars} žvaigždutės iš ${WIN}`);
    const lvl = document.createElement("span");
    lvl.className = "lvl";
    lvl.textContent = level + " lyg.";
    lvl.title = level + " lygis";
    const meter = document.createElement("span");
    meter.className = "meter";
    for (let i = 0; i < WIN; i++) {
      const s = document.createElement("span");
      s.textContent = "★";
      if (i < stars) s.className = "on";
      meter.appendChild(s);
    }
    el.append(lvl, meter);
  }

  // A "+1" / "−1" that floats up from the meter.
  function float(text, cls) {
    const f = document.createElement("span");
    f.className = "float " + cls;
    f.textContent = text;
    el.appendChild(f);
    f.addEventListener("animationend", () => f.remove());
  }

  function overlay(won) {
    const box = document.createElement("div");
    box.className = "overlay";
    box.innerHTML = won
      ? `<div class="card win"><div class="big">🏆</div><h2>Pergalė!</h2><p>Pasiekei <b>${level}</b> lygį!</p><button>Žaisti toliau ➜</button></div>`
      : `<div class="card lose"><div class="big">😢</div><h2>Žvaigždutės baigėsi</h2><p>Nieko tokio, bandyk dar kartą!<br>Lygis lieka: <b>${level}</b></p><button>Iš naujo</button></div>`;
    document.body.appendChild(box);
    const btn = box.querySelector("button");
    btn.focus();
    btn.addEventListener("click", () => {
      box.remove();
      stars = START;
      locked = false;
      save();
      render();
      onNewRound();
    });
  }

  const api = {
    get locked() { return locked; },

    right() {
      stars++;
      float("+1", "plus");
      if (stars >= WIN) {
        level++;
        locked = true;                     // until the overlay button
        save();
        render();
        setTimeout(() => overlay(true), WIN_DELAY_MS);
        return true;
      }
      save();
      render();
      return false;
    },

    wrong() {
      stars--;
      float("−1", "minus");
      if (stars < 0) {
        stars = 0;
        locked = true;
        save();
        render();
        setTimeout(() => overlay(false), 600);
        return true;
      }
      save();
      render();
      locked = true;
      document.body.classList.add("thinking");
      setTimeout(() => {
        locked = false;
        document.body.classList.remove("thinking");
        onUnlock();
      }, PAUSE_MS);
      return false;
    },
  };

  render();
  return api;
}
