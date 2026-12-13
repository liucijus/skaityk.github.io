(() => {
  const CHOICES = 4;
  const PRAISE = ["Šaunuolė!", "Puiku!", "Teisingai!", "Labai gerai!", "Super!"];
  const RETRY = ["Bandyk dar!", "Ne tas paveikslėlis.", "Perskaityk dar kartą."];

  // Words whose pictures could pass for each other (a kitten is also a cat,
  // a parrot is also a bird). Never offer one as a wrong answer for another.
  const LOOK_ALIKE = [
    ["KA-TĖ", "KA-TY-TĖ"],
    ["PE-LĖ", "PE-LY-TĖ"],
    ["ŠU-NIU-KAS", "VIL-KAS"],
    ["MEŠ-KA", "MEŠ-KIU-KAS"],
    ["ŽU-VIS", "ŽU-VE-LĖ", "RY-KLYS"],
    ["BAN-GI-NIS", "DEL-FI-NAS"],
    ["PAUK-ŠTIS", "PA-PŪ-GA", "GAI-DYS", "VIŠ-TA", "VIŠ-ČIU-KAS", "GUL-BĖ", "E-RE-LIS",
     "FLA-MIN-GAS", "PE-LĖ-DA", "AN-TIS", "KA-LA-KU-TAS"],
    ["BEŽ-DŽIO-NĖ", "GO-RI-LA", "O-RAN-GU-TA-NAS"],
    ["TI-GRAS", "LE-O-PAR-DAS"],
    ["DRA-KO-NAS", "DI-NO-ZAU-RAS"],
    ["KRE-VE-TĖ", "VĖ-ŽYS"],
    ["MU-SĖ", "UO-DAS"],
    ["GĖ-LĖ", "RO-ŽĖ", "TUL-PĖ", "RA-MU-NĖ", "SAU-LĖ-GRĄ-ŽA"],
    ["ME-DIS", "E-GLU-TĖ", "PAL-MĖ", "MIŠ-KAS"],
    ["LA-PAS", "ŠA-KA"],
    ["DE-BE-SIS", "LIE-TUS"],
    ["ŽE-MĖ", "PLA-NE-TA"],
    ["KAL-NAS", "VUL-KA-NAS"],
    ["U-PĖ", "JŪ-RA"],
    ["TĖ-TIS", "DĖ-DĖ", "SE-NE-LIS"],
    ["MA-MA", "MO-KY-TO-JA"],
    ["KA-RŪ-NA", "KA-RA-LIE-NĖ", "KA-RA-LIUS"],
    ["KA-VA", "AR-BA-TA"],
    ["KO-ŠĖ", "SRIU-BA"],
    ["LĖK-ŠTĖ", "ŠA-KU-TĖ", "PEI-LIS", "ŠAUK-ŠTAS"],
    ["RAN-KA", "PIR-ŠTAS"],
    ["MA-ŠI-NA", "MA-ŠI-NĖ-LĖ", "TAK-SI", "PO-LI-CI-JA"],
    ["TRAU-KI-NYS", "VA-GO-NAS", "TRAM-VA-JUS"],
    ["LAI-VAS", "KA-NO-JA"],
    ["TE-LE-VI-ZO-RIUS", "KOM-PIU-TE-RIS", "TE-LE-FO-NAS"],
  ];

  const wordEl = document.getElementById("word");
  const optionsEl = document.getElementById("options");
  const msgEl = document.getElementById("message");
  const nextBtn = document.getElementById("next");
  const caseBtn = document.getElementById("case");
  const easyBtn = document.getElementById("easy");

  let target = null;  // [word, picture]
  let options = [];   // [{ entry, wrong }]
  let solved = false, lastWord = MIX.lastWord;
  let lower = false, easy = false;
  try {
    lower = localStorage.getItem("raides-lower") === "1";
    easy = localStorage.getItem(MIX.key("paveiksleliai") + "-easy") === "1";
  } catch {}

  // Easy mode: only words where every syllable is exactly 2 letters.
  const isEasy = ([w]) => w.split("-").every(p => [...p].length === 2);
  const wordList = () => (easy ? LT_SYLLABLE_WORDS.filter(isEasy) : LT_SYLLABLE_WORDS);

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const show = s => (lower ? s.toLowerCase() : s);
  const plain = w => w.replace(/-/g, "");

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const lookAlike = (a, b) => LOOK_ALIKE.some(g => g.includes(a) && g.includes(b));

  // How alike two words start: the number of shared first letters (up to 3).
  function sharedStart(a, b) {
    const x = [...plain(a)], y = [...plain(b)];
    let n = 0;
    while (n < 3 && n < x.length && x[n] === y[n]) n++;
    return n;
  }

  // Wrong pictures: words that start like the target, so the child has to read
  // the whole word, not just guess from the first letter. Ties are random.
  // They come from the full list even in easy mode: only the picture is shown.
  function distractors([word, pic]) {
    const ok = shuffle(LT_SYLLABLE_WORDS).filter(([w, p]) =>
      w !== word && p !== pic && !lookAlike(w, word));
    ok.sort((a, b) => sharedStart(b[0], word) - sharedStart(a[0], word));
    const chosen = [];
    for (const e of ok) {
      if (chosen.length === CHOICES - 1) break;
      if (chosen.some(c => c[1] === e[1] || lookAlike(c[0], e[0]))) continue;
      chosen.push(e);
    }
    return chosen;
  }

  // ---------- rounds ----------

  function newRound() {
    const list = wordList();
    do { target = pick(list); } while (list.length > 1 && target[0] === lastWord);
    lastWord = target[0];
    MIX.remember(lastWord);
    options = shuffle([target, ...distractors(target)]).map(entry => ({ entry, wrong: false }));
    solved = false;
    nextBtn.hidden = true;
    setMessage("");
    fitK = 1;
    render();
  }

  // ---------- rendering ----------

  function render() {
    wordEl.textContent = show(plain(target[0]));
    wordEl.classList.toggle("win", solved);

    optionsEl.innerHTML = "";
    options.forEach((o, i) => {
      const b = document.createElement("button");
      b.textContent = o.entry[1];
      b.dataset.i = i;
      b.setAttribute("aria-label", `${i + 1} paveikslėlis`);
      const right = o.entry === target;
      b.disabled = solved || o.wrong;
      b.className = o.wrong ? "wrong" : solved ? (right ? "right" : "fade") : "";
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

  // Physical keyboard: 1–4 picks a picture, Enter for the next word.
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
    try { localStorage.setItem(MIX.key("paveiksleliai") + "-easy", easy ? "1" : "0"); } catch {}
    newRound();
  });
  // Mixed mode (../misrus/misrus.js): the next word comes from another game.
  const next = MIX.on ? () => MIX.next("paveiksleliai") : newRound;
  nextBtn.addEventListener("click", next);
  const stars = createStars({ game: MIX.key("paveiksleliai"), onNewRound: next });
  newRound();
})();
