// Two games about action words (lt-actions.js), one the reverse of the other:
//   Veiksmai     read the word, choose its picture    <body data-game="veiksmai">
//   Kas vyksta   see the picture, choose its word     <body data-game="kas-vyksta">
(() => {
  const GAME = document.body.dataset.game;
  const PICK_WORD = GAME === "kas-vyksta";   // the answers are words, not pictures
  const CHOICES = 4;
  const PRAISE = ["Šaunuolė!", "Puiku!", "Teisingai!", "Labai gerai!", "Super!"];
  const RETRY = ["Bandyk dar!", PICK_WORD ? "Ne tas žodis." : "Ne tas paveikslėlis.", "Perskaityk dar kartą."];

  const wordEl = document.getElementById("word");
  const optionsEl = document.getElementById("options");
  const msgEl = document.getElementById("message");
  const nextBtn = document.getElementById("next");
  const caseBtn = document.getElementById("case");
  const easyBtn = document.getElementById("easy");

  let target = null;  // { word, pic }
  let options = [];   // [{ entry: { word, pic }, wrong }]
  let solved = false, lastWord = MIX.lastWord;
  let lower = false, easy = false;
  try {
    lower = localStorage.getItem("raides-lower") === "1";
    easy = localStorage.getItem(MIX.key(GAME) + "-easy") === "1";
  } catch {}

  // Easy mode: only short words.
  const EASY_LETTERS = 5;
  const isEasy = ([w]) => plain(w).length <= EASY_LETTERS;
  const wordList = () => (easy ? LT_ACTIONS.filter(isEasy) : LT_ACTIONS);

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const plain = w => w.replace(/-/g, "");
  const show = s => (lower ? s.toLowerCase() : s);

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Could this picture be called by this word?
  const fitsWord = ([, pics, also], pic) => pics.includes(pic) || also.includes(pic);

  // How alike two words start: the number of shared first letters (up to 3).
  function sharedStart(wordA, wordB) {
    const a = plain(wordA), b = plain(wordB);
    let n = 0;
    while (n < 3 && n < a.length && a[n] === b[n]) n++;
    return n;
  }

  // Wrong answers: words that start like the target, so the child has to read
  // the whole word, not just guess from the first letter. Ties are random.
  // Neither the word nor the picture of a wrong answer may suit the target.
  // Word answers stay easy in easy mode; for pictures the word isn't shown.
  function distractors(action, pic) {
    const [word] = action;
    const list = shuffle(PICK_WORD ? wordList() : LT_ACTIONS);
    list.sort((a, b) => sharedStart(b[0], word) - sharedStart(a[0], word));
    const chosen = [];
    for (const other of list) {
      if (chosen.length === CHOICES - 1) break;
      if (other === action || fitsWord(other, pic)) continue;
      const pics = other[1].filter(p => !fitsWord(action, p));
      if (pics.length) chosen.push({ word: other[0], pic: pick(pics) });
    }
    return chosen;
  }

  // ---------- rounds ----------

  function newRound() {
    const list = wordList();
    let action;
    do { action = pick(list); } while (list.length > 1 && action[0] === lastWord);
    lastWord = action[0];
    target = { word: action[0], pic: pick(action[1]) };
    MIX.remember(lastWord);
    options = shuffle([target, ...distractors(action, target.pic)]).map(entry => ({ entry, wrong: false }));
    solved = false;
    nextBtn.hidden = true;
    setMessage("");
    fitK = 1;
    render();
  }

  // ---------- rendering ----------

  // The word as syllables with a faint dash between them (as in Balsės).
  function showSyllables(el, word) {
    el.innerHTML = "";
    show(word).split("-").forEach((syl, i) => {
      if (i) {
        const dash = document.createElement("span");
        dash.className = "sep";
        dash.textContent = "-";
        dash.setAttribute("aria-hidden", "true");
        el.append(dash, document.createElement("wbr"));
      }
      const s = document.createElement("span");
      s.className = "syl";
      s.textContent = syl;
      el.appendChild(s);
    });
  }

  function render() {
    if (PICK_WORD) wordEl.textContent = target.pic;
    else showSyllables(wordEl, target.word);
    wordEl.classList.toggle("win", solved);

    optionsEl.innerHTML = "";
    options.forEach((o, i) => {
      const b = document.createElement("button");
      if (PICK_WORD) showSyllables(b, o.entry.word);
      else b.textContent = o.entry.pic;
      b.dataset.i = i;
      b.setAttribute("aria-label", PICK_WORD ? show(plain(o.entry.word)) : `${i + 1} paveikslėlis`);
      const right = o.entry === target;
      b.disabled = solved || o.wrong;
      b.className = o.wrong ? "wrong" : solved ? (right ? "right" : "fade") : "";
      if (!PICK_WORD && o.entry.pic.includes(" ")) b.classList.add("two");
      optionsEl.appendChild(b);
    });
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

  function choose(i) {
    if (solved || stars.locked) return;
    const opt = options[i];
    if (!opt || opt.wrong) return;
    if (opt.entry !== target) {
      opt.wrong = true;
      setMessage(pick(RETRY), "bad");
      stars.wrong();
      render();
      flash(optionsEl.querySelector(`[data-i="${i}"]`), "nope");
      return;
    }
    solved = true;
    setMessage(pick(PRAISE), "ok");
    render();
    if (!stars.right()) {                  // a win shows its own screen
      nextBtn.hidden = false;
      fit();                               // the button makes the page taller
      nextBtn.focus();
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
    if (b) choose(Number(b.dataset.i));
  });

  // Physical keyboard: 1–4 picks an answer, Enter for the next word.
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (solved) {
      if (e.key === "Enter" && !nextBtn.hidden && document.activeElement !== nextBtn) next();
      return;
    }
    const n = Number(e.key);
    if (n >= 1 && n <= options.length) choose(n - 1);
  });

  // ---------- buttons ----------

  caseBtn.addEventListener("click", () => {
    lower = !lower;
    try { localStorage.setItem("raides-lower", lower ? "1" : "0"); } catch {}
    render();
  });
  easyBtn.addEventListener("click", () => {
    easy = !easy;
    try { localStorage.setItem(MIX.key(GAME) + "-easy", easy ? "1" : "0"); } catch {}
    newRound();
  });
  // Mixed mode (../misrus/misrus.js): the next word comes from another game.
  const next = MIX.on ? () => MIX.next(GAME) : newRound;
  nextBtn.addEventListener("click", next);
  const stars = createStars({ game: MIX.key(GAME), onNewRound: next });
  newRound();
})();
