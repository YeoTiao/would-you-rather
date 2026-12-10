import { db, configured, ref, onValue, set, $, show, tally, notConfigured } from "./common.js";
import { CHARS, COLORS, isHex, avatarSVG, cleanLook } from "./avatars.js";

if (!configured) notConfigured();
else start();

function start() {
  const views = ["vLoad", "vJoin", "vPlay"];
  const view = v => views.forEach(x => show(x, x === v));
  let pid, myName = "", S = null, votes = {};
  let stored = null;
  try {
    pid = localStorage.getItem("wyr-pid"); myName = localStorage.getItem("wyr-name") || "";
    stored = { char: localStorage.getItem("wyr-char"), color: localStorage.getItem("wyr-color") };
  } catch (_) {}
  if (!pid) { pid = "p" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); try { localStorage.setItem("wyr-pid", pid); } catch (_) {} }
  let look = cleanLook(stored, pid);   // what the host sees
  let pick = { ...look };              // what the picker is showing

  const timer = setTimeout(() => { $("loadMsg").textContent = "Still connecting. Check your internet connection and reload."; }, 10000);

  // ---------- character + colour picker ----------
  const customInput = document.createElement("input");
  customInput.type = "color"; customInput.setAttribute("aria-label", "Custom colour"); customInput.value = "#7b4fd6";
  function buildPicker() {
    $("chars").replaceChildren(...CHARS.map(c => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chr"; b.dataset.c = c.id; b.setAttribute("role", "radio"); b.setAttribute("aria-label", c.name);
      b.onclick = () => { pick.char = c.id; paintPicker(); };
      return b;
    }));
    const sw = COLORS.map(k => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sw"; b.dataset.k = k; b.setAttribute("role", "radio"); b.setAttribute("aria-label", "Colour " + k);
      b.style.setProperty("--k", k);
      b.onclick = () => { pick.color = k; paintPicker(); };
      return b;
    });
    const custom = document.createElement("label");
    custom.className = "sw custom"; custom.id = "customSw"; custom.title = "Pick any colour";
    customInput.oninput = () => { if (isHex(customInput.value)) { pick.color = customInput.value; paintPicker(); } };
    custom.append(customInput);
    $("cols").replaceChildren(...sw, custom);
  }
  function paintPicker() {
    $("prevAv").innerHTML = avatarSVG(pick.char, pick.color);
    $("chars").querySelectorAll("button").forEach(b => { b.setAttribute("aria-checked", String(b.dataset.c === pick.char)); b.innerHTML = avatarSVG(b.dataset.c, pick.color); });
    let preset = false;
    $("cols").querySelectorAll("button").forEach(b => { const on = b.dataset.k.toLowerCase() === pick.color.toLowerCase(); preset = preset || on; b.setAttribute("aria-checked", String(on)); });
    $("customSw").classList.toggle("on", !preset);
    if (!preset) { customInput.value = pick.color.toLowerCase(); $("customSw").style.setProperty("--k", pick.color); }
  }
  buildPicker(); paintPicker();

  // ---------- screens ----------
  let meSig = "";
  function render() {
    $("hiName").textContent = myName ? "Playing as " + myName : "";
    const sig = look.char + look.color;
    if (sig !== meSig) {
      meSig = sig;
      $("meAv").innerHTML = avatarSVG(look.char, look.color);
      $("hiAv").innerHTML = avatarSVG(look.char, look.color);
    }
    const ph = S && S.phase, q = S && S.questions && S.questions[S.qIndex];
    const live = !!q && ["voting", "results", "spinning", "picked"].includes(ph);
    $("roundLbl").textContent = live ? "Q" + (S.qIndex + 1) + " / " + S.questions.length : "";
    show("pWait", !live); show("pQ", live);
    if (!live) {
      const done = ph === "done";
      $("pWait").querySelector("h2").textContent = done ? "That's a wrap. Thanks for playing!" : "You're in, " + myName;
      $("pWait").querySelector("p").classList.toggle("hide", done);
      show("changeLook", !done);
      return;
    }

    $("pQn").textContent = q.t || "Question " + (S.qIndex + 1) + " of " + S.questions.length;
    const t = tally(S, votes), tot = t.a.length + t.b.length;
    const mine = votes[pid] && votes[pid].round === S.round ? votes[pid].choice : null;
    const open = ph === "voting";
    for (const c of ["a", "b"]) {
      const el = $(c === "a" ? "pA" : "pB");
      el.querySelector("b").textContent = q[c];
      el.classList.toggle("sel", mine === c);
      el.disabled = !open;
      el.querySelector(".ct").textContent = open ? "" : t[c].length;
      el.querySelector(".fill").style.width = open || !tot ? "0" : (t[c].length / tot * 100) + "%";
    }
    $("pNote").textContent = open
      ? (mine ? "Vote locked in. You can still switch until voting closes." : "Tap your choice.")
      : (ph === "results" ? "Voting closed. Picking someone soon…" : "");

    const hot = ph === "spinning" || ph === "picked";
    show("pHot", hot);
    if (hot) {
      const isMe = ph === "picked" && S.pickedId === pid;
      $("pHot").classList.toggle("me", isMe);
      $("hotK").textContent = ph === "spinning" ? "Santa is picking someone" : (isMe ? "You're in the hot seat" : "In the hot seat");
      $("hotN").textContent = ph === "spinning" ? "…" : (isMe ? "Explain yourself!" : (S.pickedName || ""));
      $("hotS").textContent = ph === "picked" && S.pickedChoice ? "Why would you rather " + q[S.pickedChoice].charAt(0).toLowerCase() + q[S.pickedChoice].slice(1) + "?" : "";
    }
  }

  function vote(c) {
    if (!S || S.phase !== "voting") return;
    const v = { round: S.round, choice: c };
    votes[pid] = v; render();
    set(ref(db, "votes/" + pid), v).catch(() => { $("pNote").textContent = "Vote didn't save. Tap again."; });
  }
  $("pA").onclick = () => vote("a");
  $("pB").onclick = () => vote("b");

  const record = () => ({ name: myName, char: look.char, color: look.color, at: Date.now() });
  function join(n) {
    myName = n; look = { ...pick };
    try { localStorage.setItem("wyr-name", n); localStorage.setItem("wyr-char", look.char); localStorage.setItem("wyr-color", look.color); } catch (_) {}
    view("vPlay"); render();
    set(ref(db, "players/" + pid), record()).catch(() => { $("pWait").querySelector("p").textContent = "Couldn't join. Reload and try again."; });
  }
  $("joinForm").onsubmit = e => {
    e.preventDefault();
    const n = $("nameIn").value.trim().slice(0, 30);
    if (n) join(n);
  };
  $("changeLook").onclick = () => { pick = { ...look }; $("nameIn").value = myName; paintPicker(); view("vJoin"); };

  let first = true;
  onValue(ref(db, "game"), s => {
    clearTimeout(timer);
    S = s.val();
    if (first) {
      first = false;
      if (myName) join(myName); else view("vJoin");
    }
    render();
  }, () => { $("loadMsg").textContent = "Couldn't reach the game. Ask the host to check the database rules."; });
  onValue(ref(db, "votes"), s => { votes = s.val() || {}; render(); });
  // If the host clears the player list, anyone still on the page re-registers automatically.
  onValue(ref(db, "players/" + pid), s => {
    if (!s.exists() && myName && !first) set(ref(db, "players/" + pid), record()).catch(() => {});
  });
}
