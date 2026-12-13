(() => {
  const VOWELS = "AĄEĘĖIĮYOUŲŪ";
  // Vowels children mix up: offered as distractors before random ones.
  const LOOKALIKE = {
    A: "Ą", Ą: "A", E: "ĘĖ", Ę: "EĖ", Ė: "EĘ", I: "YĮ", Į: "IY", Y: "IĮ",
    O: "UA", U: "ŲŪ", Ų: "UŪ", Ū: "UŲ",
  };
  const OPTION_COUNT = 6;
  const PRAISE = ["Šaunuolė!", "Puiku!", "Teisingai!", "Labai gerai!", "Super!"];
  const RETRY = ["Bandyk dar!", "Ne ta balsė.", "Pagalvok dar."];

  const wordEl = document.getElementById("word");
  const optionsEl = document.getElementById("options");
  const pictureEl = document.getElementById("picture");
  const msgEl = document.getElementById("message");
  const nextBtn = document.getElementById("next");
  const caseBtn = document.getElementById("case");
  const easyBtn = document.getElementById("easy");

  let sylls = [];     // [[{ ch, gap, filled }]] per syllable
  let gaps = [];      // the gap letter objects, in reading order
  let active = 0;     // index into gaps
  let options = [];   // vowel letters offered
  let solved = false, lastWord = MIX.lastWord;
  let lower = false, easy = false;
  try {
    lower = localStorage.getItem("raides-lower") === "1";
    easy = localStorage.getItem(MIX.key("balses") + "-easy") === "1";
  } catch {}

  // Easy mode: only words where every syllable is exactly 2 letters (one vowel each).
  const isEasy = ([w]) => w.split("-").every(p => [...p].length === 2);
  const wordList = () => (easy ? LT_SYLLABLE_WORDS.filter(isEasy) : LT_SYLLABLE_WORDS);

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const show = s => (lower ? s.toLowerCase() : s);

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- rounds ----------

  function newRound() {
    const list = wordList();
    let entry;
    do { entry = pick(list); } while (list.length > 1 && entry[0] === lastWord);
    lastWord = entry[0];
    MIX.remember(lastWord);
    pictureEl.textContent = entry[1];

    gaps = [];
    sylls = entry[0].split("-").map(s => [...s].map(ch => {
      const letter = { ch, gap: VOWELS.includes(ch), filled: false };
      if (letter.gap) gaps.push(letter);
      return letter;
    }));

    // Every needed vowel, then look-alikes, then random vowels.
    const need = [...new Set(gaps.map(g => g.ch))];
    const extra = new Set();
    for (const v of need) for (const l of LOOKALIKE[v]) if (!need.includes(l)) extra.add(l);
    const fill = shuffle([...extra]);
    for (const v of shuffle([...VOWELS])) if (!need.includes(v) && !extra.has(v)) fill.push(v);
    options = shuffle(need.concat(fill.slice(0, Math.max(0, OPTION_COUNT - need.length))));

    active = 0;
    solved = false;
    nextBtn.hidden = true;
    setMessage("");
    fitK = 1;
    render();
  }

  // ---------- rendering ----------

  function render() {
    wordEl.innerHTML = "";
    wordEl.classList.toggle("win", solved);
    sylls.forEach((syl, si) => {
      if (si > 0) {
        const sep = document.createElement("span");
        sep.className = "sep";
        sep.textContent = "-";
        wordEl.appendChild(sep);
      }
      const g = document.createElement("div");
      g.className = "syl";
      syl.forEach(letter => {
        const el = document.createElement("span");
        el.textContent = show(letter.ch);
        if (letter.gap) {
          const i = gaps.indexOf(letter);
          el.className = "gap" + (letter.filled ? " filled" : "") + (!solved && i === active ? " active" : "");
          el.dataset.gap = i;
          if (!letter.filled) el.textContent = "_";
          else el.textContent = show(letter.ch);
        }
        g.appendChild(el);
      });
      wordEl.appendChild(g);
    });

    optionsEl.innerHTML = "";
    options.forEach(v => {
      const b = document.createElement("button");
      b.textContent = show(v);
      b.dataset.v = v;
      b.disabled = solved;
      optionsEl.appendChild(b);
    });
    optionsEl.hidden = solved;
    caseBtn.textContent = lower ? "ABC" : "abc";
    easyBtn.setAttribute("aria-pressed", easy);
    fit();
  }

  function setMessage(text, kind = "") {
    msgEl.textContent = text;
    msgEl.className = "message " + kind;
  }

  // ---------- fit to screen ----------
  // Shrink --fit until the page fits the visible height. Within a round it
  // only shrinks (so nothing jumps around); new rounds and resizes start over.

  const MIN_FIT = 0.4;
  let fitK = 1;
  const mainEl = document.querySelector("main");

  function fits() {
    const bs = getComputedStyle(document.body);
    const need = mainEl.offsetHeight + parseFloat(bs.paddingTop) + parseFloat(bs.paddingBottom);
    return need <= window.innerHeight;
  }

  function fit() {
    const setFit = k => document.documentElement.style.setProperty("--fit", k);
    setFit(fitK);
    if (fits()) return;
    let lo = MIN_FIT, hi = fitK;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2;
      setFit(mid);
      if (fits()) lo = mid; else hi = mid;
    }
    fitK = lo;
    setFit(fitK);
  }

  let resizeQueued = false;
  window.addEventListener("resize", () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => { resizeQueued = false; fitK = 1; fit(); });
  });

  // ---------- play ----------

  function choose(v) {
    if (solved || stars.locked) return;
    const gap = gaps[active];
    if (v !== gap.ch) {
      setMessage(pick(RETRY), "bad");
      stars.wrong();
      flash(optionsEl.querySelector(`[data-v="${v}"]`), "nope");
      flash(wordEl.querySelector(`[data-gap="${active}"]`), "miss");
      return;
    }
    gap.filled = true;
    setMessage("");
    // Next empty gap after this one, wrapping around.
    const next = [...gaps.keys()].map(k => (active + 1 + k) % gaps.length).find(k => !gaps[k].filled);
    if (next === undefined) {
      solved = true;
      setMessage(pick(PRAISE), "ok");
      render();
      if (!stars.right()) {                // a win shows its own screen
        nextBtn.hidden = false;
        nextBtn.focus();
      }
    } else {
      active = next;
      render();
    }
  }

  function flash(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;                   // restart the animation
    el.classList.add(cls);
    el.addEventListener("animationend", () => el.classList.remove(cls), { once: true });
  }

  optionsEl.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) choose(b.dataset.v);
  });

  // Tap an empty gap to fill that one next.
  wordEl.addEventListener("click", e => {
    const el = e.target.closest(".gap");
    if (!el || solved) return;
    const i = Number(el.dataset.gap);
    if (gaps[i].filled || i === active) return;
    active = i;
    render();
  });

  // Physical keyboard: type the vowel, Enter for the next word.
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (solved) {
      if (e.key === "Enter" && !nextBtn.hidden && document.activeElement !== nextBtn) next();
      return;
    }
    const k = e.key.toUpperCase();
    if (k.length === 1 && options.includes(k)) choose(k);
  });

  // ---------- buttons ----------

  caseBtn.addEventListener("click", () => {
    lower = !lower;
    try { localStorage.setItem("raides-lower", lower ? "1" : "0"); } catch {}
    render();
  });
  easyBtn.addEventListener("click", () => {
    easy = !easy;
    try { localStorage.setItem(MIX.key("balses") + "-easy", easy ? "1" : "0"); } catch {}
    newRound();
  });
  // Mixed mode (../misrus/misrus.js): the next word comes from another game.
  const next = MIX.on ? () => MIX.next("balses") : newRound;
  nextBtn.addEventListener("click", next);
  const stars = createStars({ game: MIX.key("balses"), onNewRound: next });
  newRound();
})();
