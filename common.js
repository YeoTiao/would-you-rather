import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue, set, update, remove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

export const configured = typeof firebaseConfig.databaseURL === "string" && firebaseConfig.databaseURL.startsWith("https://");
export const db = configured ? getDatabase(initializeApp(firebaseConfig)) : null;
export { ref, onValue, set, update, remove };

export const $ = id => document.getElementById(id);
export const show = (id, on) => $(id).classList.toggle("hide", !on);

// Votes count only if they belong to the current round.
export function tally(S, votes) {
  const r = { a: [], b: [] };
  if (!S) return r;
  for (const [id, v] of Object.entries(votes || {})) {
    if (v && v.round === S.round && (v.choice === "a" || v.choice === "b")) r[v.choice].push(id);
  }
  return r;
}

export function notConfigured() {
  document.body.innerHTML = '<div class="msg"><h2>Almost there</h2><p>Paste your Firebase config into <b>firebase-config.js</b>, then upload the site again. See README.md.</p></div>';
}
