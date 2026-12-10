import { db, configured, ref, onValue, set, update, remove, $, show, tally, notConfigured } from "./common.js";
import { QUESTIONS } from "./questions.js";
import { avatarSVG, hopStyle } from "./avatars.js";

if (!configured) notConfigured();
else start();

function start() {
  let S = null, players = {}, votes = {}, spinning = false, resetArmed = false;
  const newRound = () => Math.random().toString(36).slice(2, 9);
  const nameOf = id => (players[id] && players[id].name) || "Someone";
  const gameRef = ref(db, "game");

  // ---------- questions text <-> list ----------
  const toText = qs => qs.map(q => (q.t ? q.t + " :: " : "") + q.a + " | " + q.b).join("\n");
  function parseQs(txt) {
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    return txt.split(/\n+/).map(l => l.trim()).filter(Boolean).map(l => {
      let t = "";
      if (l.includes("::")) { const i = l.indexOf("::"); t = l.slice(0, i).trim(); l = l.slice(i + 2).trim(); }
      l = l.replace(/^\d+[.)]\s*/, "").replace(/^would you rather\s*[:,.…-]*\s*/i, "").replace(/\?+$/, "").trim();
      let p = l.includes("|") ? l.split("|") : l.split(/\s+\/\s+/);
      if (p.length < 2) p = l.split(/\s+or\s+/i);
      if (p.length < 2) return null;
      const a = p[0].replace(/\?+$/, "").trim(), b = p.slice(1).join(" or ").replace(/\?+$/, "").trim();
      return a && b ? { t, a: cap(a), b: cap(b) } : null;
    }).filter(Boolean);
  }

  async function save(patch) {
    S = Object.assign({}, S || {}, patch);
    render();
    try { await update(gameRef, patch); }
    catch (e) { $("hStatus").textContent = "Couldn't save. Check your connection and the database rules."; }
  }


  // ---------- roster (keyed, so a new arrival pops in once and nobody else restarts) ----------
  const tiles = new Map();
  function renderRoster() {
    const wrap = $("roster");
    for (const [id, el] of tiles) if (!players[id]) { el.remove(); tiles.delete(id); }
    const ids = Object.keys(players).sort((a, b) => (players[a].at || 0) - (players[b].at || 0));
    for (const id of ids) {
      const p = players[id] || {};
      let el = tiles.get(id);
      if (!el) {
        el = document.createElement("div"); el.className = "tile pop";
        el.innerHTML = '<div class="av"><span class="sh"></span><div class="art"></div></div><div class="nm"></div>';
        el.querySelector(".av").setAttribute("style", hopStyle(id));
        tiles.set(id, el); wrap.append(el);
      }
      const sig = (p.char || "") + "|" + (p.color || "") + "|" + (p.name || "");
      if (el.dataset.sig !== sig) {
        el.dataset.sig = sig;
        el.querySelector(".art").innerHTML = avatarSVG(p.char, p.color || id);
        el.querySelector(".nm").textContent = p.name || "Someone";
      }
    }
    show("rosterEmpty", !ids.length);
    const n = ids.length;
    $("lobbySub").textContent = n ? n + (n === 1 ? " player is in. " : " players are in. ") + "Press Start game when everyone is here." : "Scan the QR code to join. Press Start game when everyone is in.";
  }

  // ---------- render ----------
  function render() {
    const qs = (S && S.questions) || [], ph = S ? S.phase : "lobby";
    const lobby = !qs.length || ph === "lobby";
    show("hLobby", lobby); show("hGame", !lobby);
    $("pCount").textContent = Object.keys(players).length;
    const t = tally(S, votes), tot = t.a.length + t.b.length;
    $("vCount").textContent = ph === "voting" ? tot + " voted so far" : "";
    $("roundLbl").textContent = !lobby && ph !== "done" ? "Q" + (S.qIndex + 1) + " / " + qs.length : "";

    const main = $("bMain");
    $("bPrev").disabled = lobby || !S || S.qIndex <= 0 || spinning;
    $("bSkip").disabled = lobby || !S || S.qIndex >= qs.length - 1 || spinning;
    $("bEdit").disabled = spinning;

    if (lobby) {
      renderRoster();
      $("qSummary").textContent = "Edit questions (" + qs.length + ")";
      main.textContent = "Start game"; main.disabled = !qs.length;
      $("qCount").textContent = qs.length ? qs.length + " questions ready." : "No questions yet.";
      return;
    }

    const q = qs[S.qIndex];
    $("hQn").textContent = ph === "done" ? "Game over. Thanks for playing!" : (q.t || "Question " + (S.qIndex + 1) + " of " + qs.length);
    const reveal = ph !== "voting";
    const hot = ph === "spinning" || ph === "picked";
    for (const c of ["a", "b"]) {
      const p = $(c === "a" ? "hA" : "hB");
      p.querySelector("h3").textContent = q[c];
      const n = p.querySelector(".n");
      n.textContent = reveal ? t[c].length : "?";
      if (reveal) { const em = document.createElement("em"); em.textContent = t[c].length === 1 ? "vote" : "votes"; n.append(em); }
      p.querySelector(".bar i").style.width = reveal && tot ? (t[c].length / tot * 100) + "%" : "0";
      const isLoser = hot && S.loser === c;
      p.classList.toggle("lose", isLoser);
      const old = p.querySelector(".tag"); if (old) old.remove();
      if (isLoser) { const tg = document.createElement("span"); tg.className = "tag"; tg.textContent = S.loserNote || "Less popular"; p.append(tg); }
    }
    $("hStatus").textContent =
      ph === "voting" ? "Voting is open. " + tot + " of " + Object.keys(players).length + " players have voted." :
      ph === "results" ? (tot ? "Voting closed." : "No votes this round. Skip or go back to reopen.") :
      ph === "picked" && !S.loser ? "It was a tie, so everyone was in the pool." : "";
    show("hSlot", hot);
    main.textContent = { voting: "Close voting", results: "Pick someone", spinning: "Picking…", picked: S.qIndex >= qs.length - 1 ? "Finish game" : "Next question", done: "Play again" }[ph] || "Open voting";
    main.disabled = ph === "spinning" || (ph === "results" && !tot);
    $("toNext").textContent = S.qIndex >= qs.length - 1 ? "Finish game" : "Next question";
    if (ph === "picked" && !spinning && !$("strip").children.length) staticSlot();
  }

  // ---------- game flow ----------
  function goTo(i) {
    $("strip").replaceChildren();
    save({ qIndex: i, phase: "voting", round: newRound(), pickedId: null, pickedName: null, pickedChoice: null, loser: null, loserNote: null, picked: null });
  }
  function next() { const n = S.qIndex + 1; if (n >= S.questions.length) save({ phase: "done" }); else goTo(n); }

  function pick() {
    const t = tally(S, votes);
    if (!t.a.length && !t.b.length) return;
    let side = null, note;
    if (t.a.length && t.b.length && t.a.length !== t.b.length) { side = t.a.length < t.b.length ? "a" : "b"; note = "Naughty list"; }
    else if (!t.a.length || !t.b.length) { side = t.a.length ? "a" : "b"; note = "Everyone picked this"; }
    else note = "Tie";
    let pool = side ? t[side].slice() : t.a.concat(t.b);
    const used = (S.picked && Object.values(S.picked)) || [];
    const fresh = pool.filter(id => !used.includes(id));
    if (fresh.length) pool = fresh;
    const id = pool[Math.floor(Math.random() * pool.length)];
    const choice = votes[id].choice;
    spinning = true;
    save({ phase: "spinning", loser: side, loserNote: note, pickedId: null, pickedName: null, pickedChoice: null });
    spin(pool, id, () => {
      spinning = false;
      save({ phase: "picked", pickedId: id, pickedName: nameOf(id), pickedChoice: choice, picked: used.concat(id) });
    });
  }

  function spin(pool, winner, done) {
    const strip = $("strip"), names = pool.map(nameOf), N = 34;
    const rnd = () => names[Math.floor(Math.random() * names.length)];
    const seq = []; for (let i = 0; i < N; i++) seq.push(rnd());
    seq.push(nameOf(winner), rnd());
    strip.replaceChildren(...seq.map(n => { const d = document.createElement("div"); d.textContent = n; return d; }));
    const q = S.questions[S.qIndex], lose = S.loser;
    const b = document.createElement("b"); b.textContent = lose ? "“" + q[lose] + "”" : "everyone";
    $("slotLbl").replaceChildren("Santa is picking from ", b, " (" + pool.length + (pool.length === 1 ? " person)" : " people)"));
    strip.style.transition = "none"; strip.style.transform = "translateY(0)";
    void strip.offsetHeight;
    const dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 4200;
    strip.style.transition = "transform " + dur + "ms cubic-bezier(.12,.72,.14,1)";
    strip.style.transform = "translateY(" + (-(N - 1) * 72) + "px)";
    setTimeout(() => { strip.children[N].classList.add("win2"); done(); }, dur + 150);
  }

  function staticSlot() {
    const strip = $("strip"), d = document.createElement("div");
    d.textContent = S.pickedName || ""; d.className = "win2";
    strip.replaceChildren(document.createElement("div"), d, document.createElement("div"));
    strip.style.transition = "none"; strip.style.transform = "translateY(0)";
    $("slotLbl").textContent = "In the hot seat";
  }

  // ---------- buttons ----------
  $("bMain").onclick = () => {
    if (!S || !S.questions || !S.questions.length || spinning) return;
    const ph = S.phase;
    if (ph === "lobby") goTo(S.qIndex || 0);
    else if (ph === "voting") save({ phase: "results" });
    else if (ph === "results") pick();
    else if (ph === "picked") next();
    else if (ph === "done") goTo(0);
  };
  $("reroll").onclick = () => { if (S && S.phase === "picked" && !spinning) pick(); };
  $("toNext").onclick = () => { if (S && S.phase === "picked" && !spinning) next(); };
  $("bPrev").onclick = () => { if (S && S.qIndex > 0) goTo(S.qIndex - 1); };
  $("bSkip").onclick = () => { if (S && S.qIndex < S.questions.length - 1) goTo(S.qIndex + 1); };
  $("bEdit").onclick = () => { $("qIn").value = toText((S && S.questions) || []); $("qDetails").open = true; save({ phase: "lobby" }); };
  $("defaultQ").onclick = () => { $("qIn").value = toText(QUESTIONS); $("qCount").textContent = "Default list restored. Press Save questions to use it."; };
  $("saveQ").onclick = () => {
    const qs = parseQs($("qIn").value);
    if (!qs.length) { $("qCount").textContent = "No questions found. Use one per line: Title :: Option A | Option B"; return; }
    $("qDetails").open = false;
    save({ questions: qs, qIndex: 0, phase: "lobby", round: newRound() });
  };
  $("bReset").onclick = async () => {
    if (!resetArmed) {
      resetArmed = true; $("bReset").textContent = "Tap again to confirm";
      $("resetHint").textContent = "Clears all players and votes. People with the page open rejoin automatically.";
      setTimeout(() => { resetArmed = false; $("bReset").textContent = "New game (clear players)"; $("resetHint").textContent = ""; }, 4000);
      return;
    }
    resetArmed = false; $("bReset").textContent = "New game (clear players)"; $("resetHint").textContent = "";
    $("strip").replaceChildren();
    await Promise.all([remove(ref(db, "players")), remove(ref(db, "votes"))]).catch(() => {});
    save({ qIndex: 0, phase: "lobby", round: newRound(), pickedId: null, pickedName: null, pickedChoice: null, loser: null, loserNote: null, picked: null });
  };

  // ---------- join link + QR ----------
  const joinUrl = new URL("./", location.href).href;
  $("joinUrl").textContent = joinUrl;
  $("copyLink").onclick = async () => {
    try { await navigator.clipboard.writeText(joinUrl); $("copyLink").textContent = "Copied"; } catch (_) { $("copyLink").textContent = "Select the link above to copy"; }
    setTimeout(() => { $("copyLink").textContent = "Copy link"; }, 2000);
  };
  if (window.QRCode) new QRCode($("qr"), { text: joinUrl, width: 360, height: 360, colorDark: "#1E1E1E", colorLight: "#ffffff" });

  // ---------- live data ----------
  const timer = setTimeout(() => { $("loadMsg").textContent = "Still connecting. Check your internet connection, firebase-config.js and the database rules."; }, 10000);
  let first = true;
  onValue(gameRef, s => {
    clearTimeout(timer);
    const v = s.val();
    if (!v || !v.questions) {
      // First run: load the default question bank.
      S = { questions: QUESTIONS, qIndex: 0, phase: "lobby", round: newRound() };
      set(gameRef, S).catch(() => {});
    } else if (!spinning) S = v;
    if (first) { first = false; $("qIn").value = toText(S.questions); show("vLoad", false); show("vHost", true); }
    render();
  }, () => { $("loadMsg").textContent = "Couldn't read the database. Check the rules in README.md."; });
  onValue(ref(db, "players"), s => { players = s.val() || {}; render(); });
  onValue(ref(db, "votes"), s => { votes = s.val() || {}; render(); });
}
