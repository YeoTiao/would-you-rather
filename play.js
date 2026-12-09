import { db, configured, ref, onValue, set, $, show, tally, notConfigured } from "./common.js";

if (!configured) notConfigured();
else start();

function start() {
  const views = ["vLoad", "vJoin", "vPlay"];
  const view = v => views.forEach(x => show(x, x === v));
  let pid, myName = "", S = null, votes = {};
  try { pid = localStorage.getItem("wyr-pid"); myName = localStorage.getItem("wyr-name") || ""; } catch (_) {}
  if (!pid) { pid = "p" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); try { localStorage.setItem("wyr-pid", pid); } catch (_) {} }

  const timer = setTimeout(() => { $("loadMsg").textContent = "Still connecting. Check your internet connection and reload."; }, 10000);

  function render() {
    $("hiName").textContent = myName ? "Playing as " + myName : "";
    const ph = S && S.phase, q = S && S.questions && S.questions[S.qIndex];
    const live = !!q && ["voting", "results", "spinning", "picked"].includes(ph);
    $("roundLbl").textContent = live ? "Q" + (S.qIndex + 1) + " / " + S.questions.length : "";
    show("pWait", !live); show("pQ", live);
    if (!live) { $("pWait").querySelector("h2").textContent = ph === "done" ? "That's a wrap. Thanks for playing!" : "You're in"; return; }

    $("pQn").textContent = "Question " + (S.qIndex + 1) + " of " + S.questions.length + (q.t ? " · " + q.t : "");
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
      $("hotK").textContent = ph === "spinning" ? "Picking someone" : (isMe ? "You're in the hot seat" : "In the hot seat");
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

  function join(n) {
    myName = n;
    try { localStorage.setItem("wyr-name", n); } catch (_) {}
    view("vPlay"); render();
    set(ref(db, "players/" + pid), { name: n, at: Date.now() }).catch(() => { $("pWait").querySelector("p").textContent = "Couldn't join. Reload and try again."; });
  }
  $("joinForm").onsubmit = e => {
    e.preventDefault();
    const n = $("nameIn").value.trim().slice(0, 30);
    if (n) join(n);
  };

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
    if (!s.exists() && myName && !first) set(ref(db, "players/" + pid), { name: myName, at: Date.now() }).catch(() => {});
  });
}
