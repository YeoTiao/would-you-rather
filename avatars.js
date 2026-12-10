// Christmas characters. --c is the player's chosen colour (scarf, hat, buttons, ornaments, or the whole bauble).
// Only ids in ART and #rrggbb colours ever reach innerHTML (see avatarSVG), so player data can't inject markup.
const eye = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#222"/>`;
const GB = `<circle cx="50" cy="26" r="16"/><rect x="31" y="38" width="38" height="38" rx="12"/><rect x="12" y="40" width="28" height="13" rx="6.5"/><rect x="60" y="40" width="28" height="13" rx="6.5"/><rect x="33" y="64" width="15" height="28" rx="7.5"/><rect x="52" y="64" width="15" height="28" rx="7.5"/>`;

const ART = {
  snowman: `<circle cx="50" cy="72" r="22" fill="#fff" stroke="#c9d4dc" stroke-width="2"/><circle cx="50" cy="40" r="17" fill="#fff" stroke="#c9d4dc" stroke-width="2"/>
    <rect x="36" y="15" width="28" height="14" rx="3" fill="var(--c)"/><rect x="31" y="27" width="38" height="5" rx="2.5" fill="var(--c)"/>
    ${eye(44, 38, 2.4)}${eye(56, 38, 2.4)}<path d="M50 41L64 44L50 46Z" fill="#ff8a2b"/>
    <path d="M45 48Q50 52 55 48" stroke="#222" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <rect x="33" y="54" width="34" height="8" rx="4" fill="var(--c)"/><rect x="56" y="58" width="9" height="18" rx="4" fill="var(--c)"/>
    <circle cx="50" cy="72" r="2.2" fill="#222"/><circle cx="50" cy="81" r="2.2" fill="#222"/>`,
  reindeer: `<path d="M36 40C32 30 26 26 24 16M31 30C26 30 21 28 18 24M64 40C68 30 74 26 76 16M69 30C74 30 79 28 82 24" stroke="#6d4a2b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="27" cy="50" rx="9" ry="5" transform="rotate(-25 27 50)" fill="#9a6b43"/><ellipse cx="73" cy="50" rx="9" ry="5" transform="rotate(25 73 50)" fill="#9a6b43"/>
    <ellipse cx="50" cy="58" rx="23" ry="21" fill="#a9754a"/><ellipse cx="50" cy="68" rx="13" ry="10" fill="#d9b48a"/>
    ${eye(42, 54, 3)}${eye(58, 54, 3)}<circle cx="50" cy="66" r="5.5" fill="#e53935"/>
    <path d="M45 73Q50 77 55 73" stroke="#222" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <rect x="28" y="77" width="44" height="9" rx="4.5" fill="var(--c)"/><rect x="58" y="81" width="9" height="16" rx="4" fill="var(--c)"/>`,
  elf: `<path d="M31 56L16 50L30 66Z" fill="#ffd9b8"/><path d="M69 56L84 50L70 66Z" fill="#ffd9b8"/><circle cx="50" cy="58" r="20" fill="#ffd9b8"/>
    <path d="M29 46C30 24 52 14 80 24C64 28 64 40 71 46Z" fill="var(--c)"/><rect x="28" y="43" width="44" height="8" rx="4" fill="#fff"/><circle cx="81" cy="24" r="5" fill="#fff"/>
    ${eye(43, 59)}${eye(57, 59)}<circle cx="38" cy="66" r="3.5" fill="#ff9aa2" opacity=".6"/><circle cx="62" cy="66" r="3.5" fill="#ff9aa2" opacity=".6"/>
    <path d="M44 68Q50 74 56 68" stroke="#222" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M30 80Q50 72 70 80L74 98L26 98Z" fill="var(--c)"/>`,
  penguin: `<ellipse cx="50" cy="60" rx="27" ry="33" fill="#2d3748"/><ellipse cx="50" cy="68" rx="17" ry="23" fill="#fff"/>
    <ellipse cx="22" cy="66" rx="7" ry="16" transform="rotate(15 22 66)" fill="#2d3748"/><ellipse cx="78" cy="66" rx="7" ry="16" transform="rotate(-15 78 66)" fill="#2d3748"/>
    <circle cx="42" cy="48" r="5.5" fill="#fff"/><circle cx="58" cy="48" r="5.5" fill="#fff"/>${eye(43, 49, 2.4)}${eye(57, 49, 2.4)}
    <path d="M44 53L56 53L50 61Z" fill="#ffa726"/><ellipse cx="38" cy="94" rx="9" ry="4" fill="#ffa726"/><ellipse cx="62" cy="94" rx="9" ry="4" fill="#ffa726"/>
    <path d="M25 40C27 16 73 16 75 40Z" fill="var(--c)"/><rect x="24" y="37" width="52" height="7" rx="3.5" fill="#fff"/><circle cx="50" cy="15" r="5" fill="#fff"/>`,
  gingerbread: `<g fill="#8a5526" stroke="#8a5526" stroke-width="5" stroke-linejoin="round">${GB}</g><g fill="#b9773e">${GB}</g>
    <circle cx="44" cy="24" r="2.4" fill="#fff"/><circle cx="56" cy="24" r="2.4" fill="#fff"/>
    <path d="M44 31Q50 36 56 31" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="4" fill="var(--c)"/><circle cx="50" cy="61" r="4" fill="var(--c)"/><circle cx="50" cy="72" r="4" fill="var(--c)"/>
    <path d="M17 46H35M65 46H83" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 5"/>`,
  tree: `<rect x="44" y="82" width="12" height="14" rx="2" fill="#7a4a24"/><path d="M50 44L84 86H16Z" fill="#1f7a43"/><path d="M50 26L75 64H25Z" fill="#26904f"/><path d="M50 12L68 40H32Z" fill="#2fa95c"/>
    <polygon points="50,1 53,8 60,8 54.5,12.5 56.5,19 50,15 43.5,19 45.5,12.5 40,8 47,8" fill="#F2B632"/>
    <circle cx="43" cy="52" r="4" fill="#fff"/><circle cx="57" cy="52" r="4" fill="#fff"/>${eye(43, 53, 2)}${eye(57, 53, 2)}
    <path d="M45 59Q50 63 55 59" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <circle cx="35" cy="78" r="5" fill="var(--c)"/><circle cx="63" cy="74" r="5" fill="var(--c)"/><circle cx="50" cy="68" r="4.5" fill="var(--c)"/>
    <circle cx="33.5" cy="76.5" r="1.4" fill="#fff" opacity=".7"/><circle cx="61.5" cy="72.5" r="1.4" fill="#fff" opacity=".7"/>`,
  bear: `<circle cx="27" cy="30" r="10" fill="#fff" stroke="#cdd7de" stroke-width="2"/><circle cx="27" cy="30" r="5" fill="#f4b6c0"/>
    <circle cx="73" cy="30" r="10" fill="#fff" stroke="#cdd7de" stroke-width="2"/><circle cx="73" cy="30" r="5" fill="#f4b6c0"/>
    <circle cx="50" cy="52" r="27" fill="#fff" stroke="#cdd7de" stroke-width="2"/><ellipse cx="50" cy="63" rx="13" ry="10" fill="#eaf0f4"/>
    <ellipse cx="50" cy="58" rx="5.5" ry="4" fill="#2b2b2b"/>${eye(39, 47, 3)}${eye(61, 47, 3)}
    <path d="M50 62V66M44 69Q50 72 56 69" stroke="#2b2b2b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <rect x="26" y="76" width="48" height="10" rx="5" fill="var(--c)"/><rect x="60" y="81" width="10" height="16" rx="4.5" fill="var(--c)"/>`,
  bauble: `<path d="M50 2V14" stroke="#b98a1e" stroke-width="2.5"/><rect x="41" y="12" width="18" height="9" rx="2.5" fill="#F2B632" stroke="#b97f08" stroke-width="2"/>
    <circle cx="50" cy="58" r="36" fill="var(--c)"/><path d="M18 44Q50 58 82 44" stroke="#fff" stroke-width="5" fill="none" opacity=".45"/>
    <ellipse cx="34" cy="38" rx="7" ry="12" transform="rotate(30 34 38)" fill="#fff" opacity=".35"/>
    ${eye(40, 64, 3.6)}${eye(60, 64, 3.6)}<path d="M43 74Q50 81 57 74" stroke="#222" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="32" cy="72" r="4" fill="#fff" opacity=".3"/><circle cx="68" cy="72" r="4" fill="#fff" opacity=".3"/>`
};

export const CHARS = [
  { id: "snowman", name: "Snowman" }, { id: "reindeer", name: "Reindeer" }, { id: "elf", name: "Elf" }, { id: "penguin", name: "Penguin" },
  { id: "gingerbread", name: "Gingerbread" }, { id: "tree", name: "Tree" }, { id: "bear", name: "Polar bear" }, { id: "bauble", name: "Bauble" }
];
export const COLORS = ["#D7263D", "#1B8A5A", "#F2B632", "#2F6FDE", "#7B4FD6", "#F06292", "#FD5108", "#12A5A5"];
export const isHex = c => typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c);

function hash(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
export function defaultLook(id) { const h = hash(id); return { char: CHARS[h % CHARS.length].id, color: COLORS[(h >>> 3) % COLORS.length] }; }
export function cleanLook(look, id) {
  const d = defaultLook(id || "x");
  return { char: look && ART[look.char] ? look.char : d.char, color: look && isHex(look.color) ? look.color : d.color };
}
export function avatarSVG(char, color) {
  const l = cleanLook({ char, color }, "x");
  return `<svg viewBox="0 0 100 100" style="--c:${l.color}" aria-hidden="true" focusable="false">${ART[l.char]}</svg>`;
}
// Each avatar hops on its own rhythm so a room of them never moves in lockstep.
export function hopStyle(id) { const h = hash(id); return `--d:-${((h % 24) / 10).toFixed(1)}s;--t:${(2.1 + (h % 9) / 10).toFixed(1)}s`; }
