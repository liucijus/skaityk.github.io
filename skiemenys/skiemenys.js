(() => {
  const PRAISE = ["Šaunuolė!", "Puiku!", "Teisingai!", "Labai gerai!", "Super!"];
  const RETRY = ["Bandyk dar!", "Ne visai. Pagalvok!", "Dar ne visai, pagalvok."];

  const slotsEl = document.getElementById("slots");
  const poolEl = document.getElementById("pool");
  const pictureEl = document.getElementById("picture");
  const msgEl = document.getElementById("message");
  const nextBtn = document.getElementById("next");
  const caseBtn = document.getElementById("case");
  const easyBtn = document.getElementById("easy");

  let parts = [];   // correct syllables in order
  let tiles = [];   // [{ id, text }]
  let slots = [];   // slots[i] = tile id or null
  let pool = [];    // tile ids in display order
  let solved = false, lastWord = MIX.lastWord;
  let lower = false;
  let easy = false;
  try {
    lower = localStorage.getItem("raides-lower") === "1";
    easy = localStorage.getItem(MIX.key("skiemenys") + "-easy") === "1";
  } catch {}

  // Easy mode: only words where every syllable is exactly 2 letters.
  const isEasy = ([w]) => w.split("-").every(p => [...p].length === 2);
  const wordList = () => (easy ? LT_SYLLABLE_WORDS.filter(isEasy) : LT_SYLLABLE_WORDS);

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const show = s => (lower ? s.toLowerCase() : s);
  const textOf = ids => ids.map(id => tiles[id].text).join("");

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
    parts = entry[0].split("-");
    pictureEl.textContent = entry[1];

    tiles = parts.map((text, id) => ({ id, text }));
    const word = parts.join("");
    const ids = tiles.map(t => t.id);
    do { pool = shuffle(ids); } while (textOf(pool) === word && new Set(parts).size > 1);

    slots = Array(parts.length).fill(null);
    solved = false;
    nextBtn.hidden = true;
    setMessage("");
    fitK = 1;
    render();
  }

  // ---------- rendering ----------

  function tileEl(id) {
    const el = document.createElement("div");
    el.className = "tile";
    el.textContent = show(tiles[id].text);
    el.dataset.id = id;
    if (!solved) el.addEventListener("pointerdown", startDrag);
    return el;
  }

  function render() {
    if (drag) cleanupDrag();               // tiles are about to be replaced
    slotsEl.innerHTML = "";
    slotsEl.classList.toggle("win", solved);
    slots.forEach((id, i) => {
      const s = document.createElement("div");
      s.className = "slot";
      s.dataset.slot = i;
      if (id !== null) s.appendChild(tileEl(id));
      slotsEl.appendChild(s);
    });
    poolEl.innerHTML = "";
    pool.forEach(id => poolEl.appendChild(tileEl(id)));
    poolEl.hidden = solved;
    caseBtn.textContent = lower ? "ABC" : "abc";
    easyBtn.setAttribute("aria-pressed", easy);
    fit();
  }

  // ---------- fit to screen ----------
  // CSS sizes everything from the viewport, but large system text sizes,
  // browser bars or wrapping tiles can still push the game off screen.
  // Shrink the --fit factor until the page fits. Within a round it only
  // shrinks (so tiles don't jump around); new rounds and resizes start over.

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

  function setMessage(text, kind = "") {
    msgEl.textContent = text;
    msgEl.className = "message " + kind;
  }

  // ---------- moves ----------

  function moveToSlot(id, target) {
    const from = slots.indexOf(id);
    const occupant = slots[target];
    if (from >= 0) {
      if (from === target) return;
      slots[from] = occupant;              // swap (may be null)
    } else {
      pool.splice(pool.indexOf(id), 1);
      if (occupant !== null) pool.push(occupant);
    }
    slots[target] = id;
  }

  function moveToPool(id) {
    const from = slots.indexOf(id);
    if (from < 0) return;
    slots[from] = null;
    pool.push(id);
  }

  // Tap without dragging: pool → first empty slot, slot → back to pool.
  function tap(id) {
    if (slots.includes(id)) moveToPool(id);
    else {
      const empty = slots.indexOf(null);
      if (empty >= 0) moveToSlot(id, empty);
    }
  }

  function afterMove() {
    slotsEl.classList.remove("wrong");
    if (slots.includes(null)) { setMessage(""); render(); return; }

    // Compare text, so identical syllables (MA-MA) work in any order.
    if (textOf(slots) === parts.join("")) {
      solved = true;
      setMessage(pick(PRAISE), "ok");
      render();
      if (!stars.right()) {                // a win shows its own screen
        nextBtn.hidden = false;
        nextBtn.focus();
      }
    } else {
      render();
      void slotsEl.offsetWidth;            // restart the shake animation
      slotsEl.classList.add("wrong");
      setMessage(pick(RETRY), "bad");
      stars.wrong();                       // pauses, then returnMisplaced()
    }
  }

  // After a wrong answer (and the pause), send the misplaced tiles back to the
  // pool and keep the correct ones, so fixing the word never needs a "wrong"
  // in-between arrangement. Compares text, so MA-MA works in any order.
  function returnMisplaced() {
    if (solved || slots.includes(null)) return;
    slots.forEach((id, i) => { if (tiles[id].text !== parts[i]) moveToPool(id); });
    slotsEl.classList.remove("wrong");
    setMessage("");
    render();
  }

  // ---------- drag & drop (pointer events: mouse + touch) ----------
  // Only one pointer drives a drag at a time; extra fingers/palms are ignored,
  // otherwise a second touch would orphan the first drag's floating tile.

  let drag = null;

  function startDrag(e) {
    e.preventDefault();
    if (drag || e.button !== 0 || !e.isPrimary || stars.locked) return;
    const src = e.currentTarget;
    const rect = src.getBoundingClientRect();
    drag = {
      pointerId: e.pointerId,
      id: Number(src.dataset.id), src, ghost: null,
      startX: e.clientX, startY: e.clientY,
      offX: e.clientX - rect.left, offY: e.clientY - rect.top,
      width: rect.width, moved: false, over: null,
    };
    // Capture so we still get pointerup if it happens outside the tile/window.
    try { src.setPointerCapture(e.pointerId); } catch {}
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", cancelDrag);
    src.addEventListener("lostpointercapture", cancelDrag);
  }

  const isDragPointer = e => drag && e.pointerId === drag.pointerId;

  function onMove(e) {
    if (!isDragPointer(e)) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6) return;
      drag.moved = true;
      const g = drag.src.cloneNode(true);
      g.classList.add("dragging");
      g.style.width = drag.width + "px";
      document.body.appendChild(g);
      drag.ghost = g;
      drag.src.classList.add("ghost");
    }
    drag.ghost.style.left = e.clientX - drag.offX + "px";
    drag.ghost.style.top = e.clientY - drag.offY + "px";

    const target = dropTargetAt(e.clientX, e.clientY);
    if (target !== drag.over) {
      drag.over?.classList.remove("over");
      target?.classList.add("over");
      drag.over = target;
    }
  }

  function dropTargetAt(x, y) {
    const el = document.elementFromPoint(x, y);
    return el?.closest(".slot") || el?.closest(".pool") || null;
  }

  function endDrag(e) {
    if (!isDragPointer(e)) return;
    const { id, moved } = drag;
    const target = moved ? dropTargetAt(e.clientX, e.clientY) : null;
    cleanupDrag();

    if (!moved) tap(id);
    else if (target?.classList.contains("slot")) moveToSlot(id, Number(target.dataset.slot));
    else moveToPool(id);                   // dropped on pool or outside
    afterMove();
  }

  function cancelDrag(e) {
    if (!drag || (e?.pointerId !== undefined && e.pointerId !== drag.pointerId)) return;
    cleanupDrag();
    render();
  }

  function cleanupDrag() {
    if (!drag) return;
    const { src, pointerId } = drag;
    drag = null;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", endDrag);
    window.removeEventListener("pointercancel", cancelDrag);
    src.removeEventListener("lostpointercapture", cancelDrag);
    try { if (src.hasPointerCapture(pointerId)) src.releasePointerCapture(pointerId); } catch {}
    src.classList.remove("ghost");
    // Remove every floating tile / highlight, not just this drag's, as a safety net.
    document.querySelectorAll(".tile.dragging").forEach(g => g.remove());
    document.querySelectorAll(".over").forEach(el => el.classList.remove("over"));
  }

  // Abandon a drag if the app loses focus mid-drag (notification, app switch).
  window.addEventListener("blur", () => cancelDrag());
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelDrag(); });

  // ---------- buttons ----------

  caseBtn.addEventListener("click", () => {
    lower = !lower;
    try { localStorage.setItem("raides-lower", lower ? "1" : "0"); } catch {}
    render();
  });
  easyBtn.addEventListener("click", () => {
    easy = !easy;
    try { localStorage.setItem(MIX.key("skiemenys") + "-easy", easy ? "1" : "0"); } catch {}
    newRound();
  });
  // Mixed mode (../misrus/misrus.js): the next word comes from another game.
  const next = MIX.on ? () => MIX.next("skiemenys") : newRound;
  nextBtn.addEventListener("click", next);
  const stars = createStars({ game: MIX.key("skiemenys"), onNewRound: next, onUnlock: returnMisplaced });
  newRound();
})();
