// "Sina und s'Füür" – a short SVG animation. renderAt(t) is deterministic (used for live playback and video export).
(() => {
const W = 1920, H = 1080, DUR = 79.5;
const NEW0 = 17.4, NEW1 = 43.7, D = 13.5; // wood-gathering/fire-building section inserted between NEW0..NEW1
const G = 900;          // ground line of the clearing
const GH = 800;         // pivot ground point in the hiking scene
const SIT_X = 760, FIRE_X = 1160;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = (t, a, b) => ease(seg(t, a, b));
const pulse = (t, a, b, f = .4) => Math.min(E(t, a, a + f), 1 - E(t, b - f, b)); // fade in/out window
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (c1, c2, u) => '#' + hex(c1).map((v, i) => Math.round(lerp(v, hex(c2)[i], u)).toString(16).padStart(2, '0')).join('');
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
const rot = (v, d) => { const r = d * Math.PI / 180; return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)]; };

// ---------- palette ----------
const C = {
  skin: '#f2c7a5', skinS: '#dba383', hair: '#4a2e1f', hairH: '#6e4631',
  shirt: '#5f7f5c', shirtD: '#4b684a', shirtL: '#7a9a74', pants: '#1f2a44', pantsD: '#18213a', pantsL: '#2b3a5e',
  cap: '#1d2a4f', capB: '#2f5fb3', shoe: '#17171a',
};

// ---------- defs ----------
const DEFS = `
<defs>
 <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa8e0"/><stop offset=".7" stop-color="#bcdcf2"/><stop offset="1" stop-color="#eef6f6"/></linearGradient>
 <linearGradient id="skyClear" x1="0" y1="0" x2="0" y2="1"><stop id="sk0" offset="0"/><stop id="sk1" offset=".55"/><stop id="sk2" offset="1"/></linearGradient>
 <linearGradient id="alpFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9db3cf"/><stop offset="1" stop-color="#cdd9e6"/></linearGradient>
 <linearGradient id="alpMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8ca6"/><stop offset="1" stop-color="#93acbb"/></linearGradient>
 <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb35a"/><stop offset="1" stop-color="#5d9444"/></linearGradient>
 <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc266"/><stop offset="1" stop-color="#4a8338"/></linearGradient>
 <linearGradient id="trail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0cda2"/><stop offset="1" stop-color="#c9b083"/></linearGradient>
 <linearGradient id="bread" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2a55a"/><stop offset="1" stop-color="#9a5b22"/></linearGradient>
 <linearGradient id="shirtG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.shirtD}"/><stop offset=".55" stop-color="${C.shirt}"/><stop offset="1" stop-color="${C.shirtL}"/></linearGradient>
 <linearGradient id="lens" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3d6e"/><stop offset=".3" stop-color="#ffb02e"/><stop offset=".6" stop-color="#3fd17a"/><stop offset="1" stop-color="#3a8bff"/></linearGradient>
 <linearGradient id="logG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a7148"/><stop offset="1" stop-color="#5e4128"/></linearGradient>
 <linearGradient id="packG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f3121"/><stop offset="1" stop-color="#c24e34"/></linearGradient>
 <radialGradient id="sunG"><stop offset="0" stop-color="#fffbe6"/><stop offset=".35" stop-color="#fff1c0" stop-opacity=".9"/><stop offset="1" stop-color="#fff1c0" stop-opacity="0"/></radialGradient>
 <radialGradient id="fireGlow"><stop offset="0" stop-color="#ffcf73" stop-opacity="1"/><stop offset=".45" stop-color="#ff9a3d" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a2d" stop-opacity="0"/></radialGradient>
 <radialGradient id="flameG" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd24a"/><stop offset=".75" stop-color="#ff7a1f"/><stop offset="1" stop-color="#e8401a"/></radialGradient>
 <radialGradient id="cheek"><stop offset="0" stop-color="#ee8f80" stop-opacity=".7"/><stop offset="1" stop-color="#ee8f80" stop-opacity="0"/></radialGradient>
 <radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
 <filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter>
 <filter id="blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
 <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#0b1020" flood-opacity=".28"/></filter>
</defs>`;

// ---------- scenery builders ----------
function fir(x, y, s = 1, c1 = '#2f6b3f', c2 = '#22533a', hi = '#3f8350') {
  let tiers = '';
  for (let i = 0; i < 4; i++) {
    const ty = -60 - i * 55, w = 80 - i * 16;
    tiers += `<path d="M0,${ty - 90} L${-w},${ty} Q0,${ty + 14} ${w},${ty} Z" fill="${c1}"/>
      <path d="M0,${ty - 90} L${w},${ty} Q${w * .4},${ty + 10} 0,${ty + 8} Z" fill="${c2}"/>
      <path d="M0,${ty - 88} L${-w * .55},${ty - 22}" stroke="${hi}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="4" rx="60" ry="10" fill="#000" opacity=".12"/><rect x="-8" y="-70" width="16" height="74" fill="#5a3d2b"/>${tiers}</g>`;
}
function cloud(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><g fill="#c9dbe9"><ellipse cx="10" cy="12" rx="120" ry="26"/></g>
    <g fill="#fff"><circle cx="-60" cy="0" r="38"/><circle cx="-10" cy="-26" r="52"/><circle cx="50" cy="-8" r="42"/><circle cx="95" cy="6" r="28"/><rect x="-100" y="0" width="220" height="24" rx="12"/></g></g>`;
}
function tufts(seed, n, x0, x1, y0, y1, col = '#3f7a2f', col2 = '#6fae4d') {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), k = .6 + r() * .8, c = r() < .5 ? col : col2;
    s += `<path d="M${x - 8 * k},${y} Q${x - 6 * k},${y - 14 * k} ${x - 10 * k},${y - 22 * k} Q${x - 2 * k},${y - 12 * k} ${x},${y - 26 * k} Q${x + 3 * k},${y - 12 * k} ${x + 11 * k},${y - 20 * k} Q${x + 6 * k},${y - 10 * k} ${x + 8 * k},${y} Z" fill="${c}"/>`;
  }
  return s;
}
function flowers(seed, n, x0, x1, y0, y1) {
  const r = rng(seed); let s = ''; const cols = ['#ffffff', '#ffd84d', '#e8485a', '#b98cf0'];
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), c = cols[Math.floor(r() * 4)], k = .7 + r() * .6;
    s += `<path d="M${x},${y} L${x},${y - 14 * k}" stroke="#3d7a2c" stroke-width="2"/>`;
    for (let p = 0; p < 5; p++) { const a = p * 72 * Math.PI / 180; s += `<circle cx="${x + Math.cos(a) * 4 * k}" cy="${y - 14 * k + Math.sin(a) * 4 * k}" r="${3.2 * k}" fill="${c}"/>`; }
    s += `<circle cx="${x}" cy="${y - 14 * k}" r="${2.2 * k}" fill="#f2a516"/>`;
  }
  return s;
}
function stones(seed, n, x0, x1, y0, y1) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), w = 8 + r() * 16;
    s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * .55}" fill="#9a958c"/><ellipse cx="${x - w * .25}" cy="${y - w * .2}" rx="${w * .5}" ry="${w * .25}" fill="#b9b4aa"/>`; }
  return s;
}
const ALPS = `
 <path d="M-200,600 L80,330 L200,420 L420,200 L560,330 L700,260 L900,470 L1080,250 L1250,380 L1430,180 L1640,400 L1800,300 L2100,560 L2100,1100 L-200,1100Z" fill="url(#alpFar)"/>
 <path d="M420,200 L560,330 L470,300 L440,360 Z M1430,180 L1640,400 L1520,330 L1470,380 Z M1080,250 L1250,380 L1150,340Z" fill="#8aa1bd" opacity=".8"/>
 <path d="M420,200 L370,262 L398,256 L420,280 L446,252 L480,268 L460,232Z M1430,180 L1380,240 L1410,236 L1436,262 L1462,234 L1500,250 L1468,212Z M1080,250 L1040,300 L1066,296 L1086,316 L1110,290 L1124,284Z M80,330 L50,368 L84,362 L110,370Z" fill="#fbfdff"/>`;

function chalet(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">
   <rect x="-40" y="-40" width="80" height="40" fill="#8a5a32"/><rect x="-40" y="-40" width="80" height="6" fill="#6b4425"/>
   <path d="M-56,-36 L0,-76 L56,-36Z" fill="#5a3a22"/><rect x="-26" y="-30" width="14" height="12" fill="#ffe7a8"/><rect x="12" y="-30" width="14" height="12" fill="#ffe7a8"/>
   <rect x="-26" y="-18" width="14" height="4" fill="#d9444b"/><rect x="12" y="-18" width="14" height="4" fill="#d9444b"/>
   <line x1="44" y1="-40" x2="44" y2="-110" stroke="#ddd" stroke-width="3"/>
   <rect x="44" y="-110" width="24" height="24" fill="#e0262e"/><path d="M53,-104 h6 v5 h5 v6 h-5 v5 h-6 v-5 h-5 v-6 h5z" fill="#fff"/></g>`;
}

// ---------- Sina rig ----------
function sinaHead() {
  return `<g id="sHead">
   <path d="M-46,-14 C-62,20 -56,56 -38,66 C-32,44 -30,30 -28,18Z" fill="${C.hair}"/>
   <path d="M44,-14 C58,18 54,50 38,60 C32,40 30,28 28,18Z" fill="${C.hair}"/>
   <path d="M-50,40 C-52,52 -46,62 -40,64 M46,36 C48,48 44,56 38,58" stroke="${C.hairH}" stroke-width="3" fill="none"/>
   <rect x="-10" y="40" width="20" height="44" fill="${C.skinS}"/>
   <ellipse cx="0" cy="10" rx="38" ry="44" fill="${C.skin}"/>
   <path d="M-38,14 C-36,40 -20,56 0,56 C-16,50 -30,38 -34,12Z" fill="${C.skinS}" opacity=".5"/>
   <ellipse cx="38" cy="16" rx="7" ry="10" fill="${C.skinS}"/>
   <circle cx="-22" cy="30" r="12" fill="url(#cheek)"/><circle cx="24" cy="30" r="12" fill="url(#cheek)"/>
   <path d="M4,14 Q8,24 2,26" stroke="${C.skinS}" stroke-width="3" fill="none" stroke-linecap="round"/>
   <path d="M-42,-8 C-48,-40 48,-40 42,-8 C36,-14 20,-10 12,-18 C2,-10 -24,-16 -42,-8Z" fill="${C.hair}"/>
   <path d="M-40,-2 C-44,10 -40,22 -36,26 M40,-4 C44,8 42,18 38,22" stroke="${C.hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
   <path d="M-42,-16 C-42,-56 42,-56 42,-16Z" fill="${C.cap}"/>
   <path d="M-2,-54 C22,-54 42,-40 42,-16 L10,-16Z" fill="${C.capB}"/>
   <path d="M-30,-40 C-20,-50 -6,-52 4,-52" stroke="#33457a" stroke-width="3" fill="none"/>
   <circle cx="0" cy="-54" r="4" fill="${C.cap}"/>
   <path d="M-44,-16 L64,-16 C70,-8 54,-2 22,-5 L-44,-7Z" fill="${C.cap}"/>
   <path d="M-44,-9 L22,-7" stroke="#0f1830" stroke-width="2"/>
   <g id="brows"><path d="M-30,-4 Q-20,-10 -8,-6 M8,-6 Q20,-10 30,-4" stroke="${C.hair}" stroke-width="4" fill="none" stroke-linecap="round"/></g>
   <path d="M-38,2 Q0,-9 38,2 L36,15 Q20,22 4,13 L-4,13 Q-20,22 -36,15Z" fill="url(#lens)" stroke="#f6f6f6" stroke-width="3.5" stroke-linejoin="round"/>
   <path d="M-27,4 L-13,2 M14,2 L22,1" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/>
   <path d="M-38,4 L-44,10 M38,4 L44,10" stroke="#f6f6f6" stroke-width="3"/>
   <g id="mSmile"><path d="M-15,34 Q0,48 15,34 Q0,40 -15,34Z" fill="#fff" stroke="#8a3d2f" stroke-width="3.5" stroke-linejoin="round"/></g>
   <g id="mO" opacity="0"><ellipse cx="0" cy="38" rx="8" ry="10" fill="#7a2f26"/><ellipse cx="0" cy="43" rx="5" ry="3" fill="#e06a6a"/></g>
   <g id="mGrin" opacity="0"><path d="M-20,30 Q0,58 20,30Z" fill="#7a2f26"/><path d="M-18,31 L18,31 L15,37 L-15,37Z" fill="#fff"/><ellipse cx="0" cy="45" rx="8" ry="4" fill="#e06a6a"/></g>
  </g>`;
}
function leg(id, dark) {
  const p = dark ? C.pantsD : C.pants;
  return `<g id="${id}"><rect x="-15" y="-6" width="30" height="80" rx="13" fill="${p}"/>
    <path d="M-6,20 Q2,30 -4,46" stroke="${C.pantsL}" stroke-width="2" fill="none" opacity=".6"/>
    <g id="${id}K"><rect x="-13" y="-6" width="26" height="78" rx="12" fill="${p}"/>
      <path d="M-4,40 Q4,50 -2,62" stroke="${C.pantsL}" stroke-width="2" fill="none" opacity=".5"/>
      <g transform="translate(0,70)"><path d="M-15,-6 L18,-6 Q34,-2 34,8 L-15,8Z" fill="${C.shoe}"/><path d="M-15,8 L34,8" stroke="#e9e9e9" stroke-width="4"/><path d="M0,-4 L10,2 M6,-5 L16,1" stroke="#555" stroke-width="2"/></g>
    </g></g>`;
}
function arm(id, dark) {
  return `<g id="${id}">
    <rect x="-11" y="-4" width="22" height="58" rx="10" fill="${dark ? C.skinS : C.skin}"/>
    <path d="M-16,-10 Q-18,16 -14,22 L14,22 Q18,10 14,-10 Q0,-18 -16,-10Z" fill="${dark ? C.shirtD : C.shirt}"/>
    <path d="M-14,20 L14,20" stroke="${C.shirtD}" stroke-width="3"/>
    <g id="${id}E"><rect x="-9" y="-4" width="18" height="54" rx="9" fill="${dark ? C.skinS : C.skin}"/>
      ${dark ? '' : '<path d="M-9,34 L9,36" stroke="#8aa0b8" stroke-width="2"/>'}
      <g id="${id}H" transform="translate(0,52)"><g id="${id}P"></g><ellipse cx="0" cy="2" rx="11" ry="12" fill="${dark ? C.skinS : C.skin}"/><path d="M-9,0 Q-14,8 -8,12" stroke="${C.skinS}" stroke-width="3" fill="none"/></g>
    </g></g>`;
}
function backpack() {
  return `<g id="packOnBack" transform="translate(-50,-70)">${packArt()}</g>`;
}
function packArt() {
  return `<rect x="-36" y="-70" width="62" height="118" rx="18" fill="url(#packG)"/>
   <rect x="-30" y="-20" width="50" height="40" rx="8" fill="#7e2a1c"/><path d="M-30,-8 L20,-8" stroke="#5d1e14" stroke-width="2"/>
   <path d="M-24,-60 L-24,40" stroke="#6a2417" stroke-width="2" stroke-dasharray="4 4"/>
   <g transform="translate(-6,-84) rotate(-8)"><ellipse cx="0" cy="0" rx="52" ry="28" fill="url(#bread)"/>
     <path d="M-34,-8 l12,10 M-16,-16 l12,12 M2,-18 l12,12 M20,-14 l12,10" stroke="#f4d4a0" stroke-width="5" stroke-linecap="round"/>
     <ellipse cx="-10" cy="-12" rx="22" ry="6" fill="#fff" opacity=".18"/></g>
   <g transform="translate(-2,-126) rotate(-5)"><rect x="-36" y="-15" width="72" height="30" rx="4" fill="#e23a2a"/>
     <rect x="-36" y="-15" width="72" height="8" fill="#ffd34d"/><rect x="-36" y="9" width="72" height="6" fill="#b3261a"/>
     <text x="0" y="8" font-family="Arial Black,Arial" font-weight="900" font-size="14" fill="#fff" text-anchor="middle">Blévita</text></g>`;
}
function sinaRig() {
  return `<g id="sina" filter="url(#sh)">
   ${leg('legB', true)}
   <g id="sTorso">
     ${arm('armB', true)}
     ${backpack()}
     <path d="M-32,-4 L30,-4 L32,12 L-32,12Z" fill="${C.pants}"/>
     <path d="M-32,2 C-38,-40 -36,-84 -26,-118 Q2,-132 28,-118 C38,-84 36,-40 30,2Z" fill="url(#shirtG)"/>
     <path d="M-18,-60 Q-8,-50 -16,-34 M12,-90 Q18,-76 14,-64 M-22,-10 Q0,-4 22,-10" stroke="${C.shirtD}" stroke-width="2.5" fill="none" opacity=".8"/>
     <rect x="8" y="-96" width="16" height="16" rx="2" fill="none" stroke="${C.shirtD}" stroke-width="2"/>
     <path d="M-12,-124 Q0,-114 14,-124" stroke="${C.shirtD}" stroke-width="3" fill="none"/>
     <path id="strap" d="M-24,-118 Q-30,-70 -26,-30" stroke="#6a2417" stroke-width="9" fill="none" stroke-linecap="round"/>
     <g id="headPos">${sinaHead()}</g>
     ${arm('armF', false)}
   </g>
   ${leg('legF', false)}
  </g>`;
}
// pose: {x,y,flip,lean,lf:[hip,knee],lb,af:[sh,el],ab,head,mouth:'smile'|'o'|'grin',brow}
function applySina(p) {
  set('sina', `translate(${p.x},${p.y}) scale(${p.flip ? -1 : 1},1)`);
  set('sTorso', `rotate(${p.lean})`);
  set('legF', `translate(6,0) rotate(${p.lf[0]})`); set('legFK', `translate(0,70) rotate(${p.lf[1]})`);
  set('legB', `translate(-6,0) rotate(${p.lb[0]})`); set('legBK', `translate(0,70) rotate(${p.lb[1]})`);
  set('armF', `translate(4,-106) rotate(${p.af[0]})`); set('armFE', `translate(0,52) rotate(${p.af[1]})`);
  set('armB', `translate(-6,-104) rotate(${p.ab[0]})`); set('armBE', `translate(0,52) rotate(${p.ab[1]})`);
  set('headPos', `translate(2,-172) rotate(${p.head})`);
  el('mSmile').setAttribute('opacity', p.mouth === 'smile' ? 1 : 0);
  el('mO').setAttribute('opacity', p.mouth === 'o' ? 1 : 0);
  el('mGrin').setAttribute('opacity', p.mouth === 'grin' ? 1 : 0);
  set('brows', `translate(0,${-(p.brow || 0) * 7})`);
}
function handWorld(p) { // forward kinematics for the front hand (no flip)
  const s = rot([4, -106], p.lean), e = rot([0, 52], p.lean + p.af[0]), h = rot([0, 52], p.lean + p.af[0] + p.af[1]);
  return [p.x + s[0] + e[0] + h[0], p.y + s[1] + e[1] + h[1]];
}
const POSE = {
  stand: { lean: 0, lf: [0, 0], lb: [0, 0], af: [-6, -8], ab: [8, -8], head: 0 },
  sit: { lean: -2, lf: [-86, 86], lb: [-80, 82], af: [-30, -60], ab: [-20, -50], head: 0 },
  bend: { lean: 48, lf: [-38, 50], lb: [-20, 40], af: [-40, -10], ab: [-30, -10], head: -20 },
  carry: { lean: 4, lf: [0, 0], lb: [0, 0], af: [-30, -80], ab: [-26, -76], head: 0 },
};
function blend(a, b, u) {
  const o = {};
  for (const k in b) o[k] = Array.isArray(b[k]) ? b[k].map((v, i) => lerp(a[k][i], v, u)) : typeof b[k] === 'number' ? lerp(a[k], b[k], u) : (u < .5 ? a[k] : b[k]);
  return o;
}
function walkPose(ph, carry = false) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return {
    lean: carry ? 4 : 6,
    lf: [-26 * s, 8 + 34 * Math.max(0, Math.sin(ph - 1.2))], lb: [26 * s, 8 + 34 * Math.max(0, Math.sin(ph + Math.PI - 1.2))],
    af: carry ? [-30, -80] : [20 * s, -18], ab: carry ? [-26, -76] : [-20 * s, -18], head: 0, bob: -4 * Math.abs(c),
  };
}

// ---------- props ----------
function fireArt() {
  let tongues = '';
  for (let i = 0; i < 5; i++) tongues += `<path id="ft${i}" d="M0,-120 C22,-80 40,-56 30,-20 C24,0 -24,0 -30,-20 C-40,-56 -18,-80 0,-120Z" fill="url(#flameG)"/>`;
  let sparks = ''; for (let i = 0; i < 14; i++) sparks += `<circle id="sp${i}" r="3" fill="#ffd27a"/>`;
  return `<g id="fire" transform="translate(${FIRE_X},${G})">
    <ellipse cx="0" cy="4" rx="120" ry="20" fill="#2c241c" opacity=".5"/>
    <g fill="#6f6a63">${[[-92, 0], [-66, 14], [-30, 20], [10, 22], [50, 18], [84, 6], [-80, -8], [92, -6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="14"/><ellipse cx="${x - 6}" cy="${y - 5}" rx="12" ry="5" fill="#8d877e"/>`).join('')}</g>
    <g id="pitWood">
      <g id="pw0" opacity="0"><path d="M-66,-2 L66,-2 M-62,-22 L62,-22" stroke="#4f3420" stroke-width="15" stroke-linecap="round"/><path d="M-66,-5 L66,-5 M-62,-25 L62,-25" stroke="#7a5536" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="-2" r="7" fill="#c9a06a"/><circle cx="62" cy="-22" r="7" fill="#c9a06a"/></g>
      <g id="pw1" opacity="0"><path d="M-22,-4 C-18,-26 -4,-22 0,-34 C6,-22 18,-26 22,-4Z" fill="#d9b86a"/><path d="M-14,-6 L-4,-28 M0,-6 L2,-32 M12,-6 L6,-26" stroke="#b08a40" stroke-width="2"/></g>
      ${[[-34, 6], [30, 4], [-6, 10]].map(([x, y], i) => `<path id="pw${2 + i}" opacity="0" d="M${x},${y} L${-x * .1},-66" stroke="#9a7446" stroke-width="5" stroke-linecap="round"/>`).join('')}
      ${[[-62, 6], [62, 4], [-30, 14], [34, 12]].map(([x, y], i) => `<g id="pw${5 + i}" opacity="0"><path d="M${x},${y} L${-x * .06},-96" stroke="#5a3b25" stroke-width="13" stroke-linecap="round"/><path d="M${x - 3},${y - 4} L${-x * .06 - 3},-92" stroke="#7d5838" stroke-width="3" stroke-linecap="round"/></g>`).join('')}<g id="embers" opacity="0"><circle cx="-10" cy="-14" r="6" fill="#ff7a2d"/><circle cx="16" cy="-20" r="5" fill="#ffb347"/><circle cx="-34" cy="-10" r="4" fill="#ff5a1f"/></g></g>
    <g id="flames">${tongues}</g>
    <g id="sparks">${sparks}</g>
    <g id="smoke" opacity=".0"><circle cx="0" cy="-200" r="30" fill="#ccc" filter="url(#blur8)"/></g>
  </g>`;
}
function woodBundle() {
  return `<g><path d="M-55,-8 L55,-14 M-55,4 L55,0 M-50,14 L50,12 M-45,-18 L52,-24" stroke="#6b4a2e" stroke-width="10" stroke-linecap="round"/>
    <path d="M-55,-8 L55,-14 M-50,14 L50,12" stroke="#8a6440" stroke-width="3" stroke-linecap="round"/><path d="M-6,-26 L-6,22 M10,-26 L10,22" stroke="#c9a46a" stroke-width="3"/></g>`;
}
function badStickArt() {
  return `<path d="M0,0 L-6,36 L5,66 L-3,104" stroke="#5b4a30" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="-4" cy="30" rx="7" ry="10" fill="#6f9a3a"/><ellipse cx="3" cy="80" rx="6" ry="9" fill="#5e8a32"/>
    <path d="M10,50 q4,8 0,10 q-4,-2 0,-10Z M-12,74 q4,8 0,10 q-4,-2 0,-10Z" fill="#7cc4ff"/>`;
}
function cervelatArt() {
  return `<g id="cerv"><rect x="-6" y="-18" width="96" height="36" rx="18" id="cervBody" fill="#d0604a"/>
    <path d="M14,-16 v32 M30,-17 v34 M46,-17 v34 M62,-17 v34 M78,-16 v32" stroke="#9a3527" stroke-width="2" opacity=".5"/>
    <g id="cervEndL"><path id="cpL1" fill="#e08a70"/><path id="cpL2" fill="#e08a70"/></g>
    <g id="cervEndR"><path id="cpR1" fill="#e08a70"/><path id="cpR2" fill="#e08a70"/></g>
    <ellipse cx="40" cy="-8" rx="30" ry="4" fill="#fff" opacity=".25"/></g>`;
}
function storkArt() {
  return `<g id="stork" filter="url(#sh)">
   <g id="wingFar"><path d="M0,-10 C-30,-120 -120,-200 -210,-196 C-160,-150 -110,-80 -40,6Z" fill="#dcdcd4"/><path d="M-120,-170 C-150,-190 -180,-198 -210,-196 C-180,-170 -160,-150 -140,-120Z" fill="#202020"/></g>
   <path d="M-80,4 L-190,40 M-70,14 L-180,64" stroke="#e8503a" stroke-width="7" stroke-linecap="round"/>
   <path d="M-80,-10 L-160,-30 L-150,0 L-170,14 L-80,20Z" fill="#f4f4ee"/><path d="M-140,-26 L-160,-30 L-150,0 L-170,14 L-145,10Z" fill="#222"/>
   <ellipse cx="0" cy="0" rx="100" ry="40" fill="#fafaf5"/><ellipse cx="10" cy="14" rx="80" ry="20" fill="#e6e6de"/>
   <path d="M70,-8 C110,-24 120,-60 152,-72" stroke="#fafaf5" stroke-width="28" stroke-linecap="round" fill="none"/>
   <circle cx="162" cy="-76" r="27" fill="#fafaf5"/>
   <path d="M140,-98 Q162,-118 186,-98 L188,-92 L138,-92Z" fill="#2f5fb3"/><path d="M178,-94 L206,-90 L182,-86Z" fill="#1d2a4f"/><circle cx="162" cy="-104" r="5" fill="#ffd34d"/>
   <circle cx="170" cy="-80" r="6" fill="#1a1a1a"/><circle cx="172" cy="-82" r="2" fill="#fff"/>
   <path d="M160,-88 L178,-90" stroke="#1a1a1a" stroke-width="3" stroke-linecap="round"/>
   <g id="jaw"><path d="M182,-68 L296,-54 L184,-60Z" fill="#c63c28"/></g>
   <path d="M182,-84 L300,-58 L182,-68Z" fill="#e8503a"/>
   <g id="wingNear"><path d="M10,-16 C-10,-130 -100,-220 -200,-220 C-150,-170 -100,-100 -30,6Z" fill="#ffffff"/>
     <path d="M-110,-196 C-140,-214 -170,-222 -200,-220 C-170,-190 -150,-168 -128,-140Z" fill="#1b1b1b"/>
     <path d="M-20,-60 C-50,-110 -90,-150 -130,-170" stroke="#e2e2da" stroke-width="3" fill="none"/></g>
  </g>`;
}
function babyBundle() {
  return `<g id="bundle"><g id="bundleIn">
    <path id="strings" d="M0,0 L-62,44 M0,0 L62,44" stroke="#efe2c8" stroke-width="5"/>
    <path d="M-72,44 C-74,128 74,128 72,44Z" fill="#f1dfc0"/>
    <g id="babyHead" transform="translate(0,40)">
      <circle cx="0" cy="0" r="32" fill="#f7d3b5"/>
      <path d="M-6,-32 C-2,-44 12,-42 8,-32 C16,-38 18,-28 10,-26" stroke="#c98b4e" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="-30" cy="2" r="7" fill="#f2c4a0"/><circle cx="30" cy="2" r="7" fill="#f2c4a0"/>
      <circle cx="-17" cy="12" r="9" fill="url(#cheek)"/><circle cx="17" cy="12" r="9" fill="url(#cheek)"/>
      <g id="bEyes"><ellipse cx="-11" cy="-2" rx="8" ry="9" fill="#2a1a12"/><ellipse cx="11" cy="-2" rx="8" ry="9" fill="#2a1a12"/>
        <circle cx="-8" cy="-6" r="3" fill="#fff"/><circle cx="14" cy="-6" r="3" fill="#fff"/><circle cx="-13" cy="1" r="1.5" fill="#fff"/><circle cx="9" cy="1" r="1.5" fill="#fff"/></g>
      <g id="bStars" opacity="0"><path id="star1" d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6Z" fill="#fff" transform="translate(-8,-6)"/>
        <path id="star2" d="M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6Z" fill="#fff" transform="translate(14,-6)"/></g>
      <g id="bMouthS"><path d="M-5,16 Q0,21 5,16" stroke="#a24a3a" stroke-width="3" fill="none" stroke-linecap="round"/></g>
      <g id="bMouthO" opacity="0"><ellipse cx="0" cy="18" rx="5" ry="6" fill="#8a2f26"/></g>
    </g>
    <path d="M-74,44 C-74,130 74,130 74,44 Q40,66 0,60 Q-40,66 -74,44Z" fill="#fff4e2"/>
    <path d="M-70,50 Q-30,72 0,66 Q30,72 70,50" stroke="#e5cfa6" stroke-width="4" fill="none"/>
    <path d="M-40,96 Q0,108 40,96" stroke="#e5cfa6" stroke-width="3" fill="none"/>
    <circle cx="-30" cy="84" r="4" fill="#9cc6e8"/><circle cx="10" cy="90" r="4" fill="#f4a3b5"/><circle cx="38" cy="80" r="4" fill="#9cc6e8"/>
    <g id="babyArm" transform="translate(-22,58) rotate(0)" opacity="0"><rect x="-8" y="-4" width="16" height="44" rx="8" fill="#f7d3b5"/><circle cx="0" cy="42" r="9" fill="#f7d3b5"/><rect x="-3" y="44" width="6" height="16" rx="3" fill="#f7d3b5"/></g>
  </g></g>`;
}

function bubble(id, w, h, lines, size = 40) {
  const t = lines.map((l, i) => `<tspan x="0" dy="${i ? size * 1.15 : 0}">${l}</tspan>`).join('');
  return `<g id="${id}" opacity="0"><g id="${id}S" filter="url(#sh)">
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="36" fill="#fff"/>
    <path id="${id}T" fill="#fff"/>
    <text y="${-((lines.length - 1) * size * 1.15) / 2 + size * .35}" font-family="'Patrick Hand','Comic Neue',sans-serif" font-size="${size}" fill="#2b2b33" text-anchor="middle">${t}</text></g></g>`;
}

// ---------- build ----------
const rH = rng(7);
let hikeNear = '';
for (let i = 0; i < 14; i++) hikeNear += stones(100 + i, 3, i * 300, i * 300 + 300, GH + 20, GH + 300);
const svg = `
<svg id="film" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
${DEFS}
<clipPath id="frame"><rect width="${W}" height="${H}"/></clipPath>
<g clip-path="url(#frame)">
<g id="world">
  <!-- ===== Hiking scene ===== -->
  <g id="bgHike">
    <rect x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="url(#skyDay)"/>
    <circle cx="1560" cy="170" r="200" fill="url(#sunG)"/><circle cx="1560" cy="170" r="62" fill="#fffbe8"/>
    <g id="hClouds">${cloud(260, 150, 1)}${cloud(980, 230, .7)}${cloud(1500, 110, .55)}${cloud(2300, 190, .9)}</g>
    <g id="hFar">${ALPS}</g>
    <path d="M1180,150 l14,-8 l14,8 M1220,120 l10,-6 l10,6" stroke="#4a5a70" stroke-width="3" fill="none" id="birds"/>
    <g id="hMid">
      <path d="M-200,700 C200,560 500,640 800,560 C1100,480 1400,600 1700,520 C1900,470 2100,520 2400,500 L2400,1100 L-200,1100Z" fill="url(#hill)"/>
      ${chalet(1250, 548, .8)}
      ${[[150, 660, .6], [230, 650, .75], [320, 640, .55], [1700, 540, .6], [1790, 530, .7], [1880, 545, .5], [2050, 520, .6]].map(([x, y, s]) => fir(x, y, s, '#3a7346', '#2b5b3b', '#4b8a57')).join('')}
    </g>
    <g transform="rotate(-11 820 ${GH})">
      <rect x="-1500" y="${GH}" width="6000" height="900" fill="url(#meadow)"/>
      <g id="hNear">
        <rect x="-1500" y="${GH - 6}" width="6000" height="54" fill="url(#trail)"/>
        <path d="M-1500,${GH + 48} L4500,${GH + 48}" stroke="#b39a6c" stroke-width="3"/>
        ${tufts(11, 260, -800, 4000, GH + 60, GH + 360)}${flowers(12, 140, -800, 4000, GH + 70, GH + 360)}${hikeNear}
        ${tufts(13, 80, -800, 4000, GH - 4, GH - 2, '#5a9a3e', '#78b452')}
      </g>
    </g>
  </g>
  <!-- ===== Clearing scene ===== -->
  <g id="bgClear" opacity="0">
    <rect x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="url(#skyClear)"/>
    <g id="stars" opacity="0">${(() => { const r = rng(3); let s = ''; for (let i = 0; i < 60; i++) s += `<circle cx="${r() * W}" cy="${r() * 420}" r="${.8 + r() * 1.6}" fill="#fff"/>`; return s; })()}</g>
    <circle id="sun" cx="1500" cy="300" r="70" fill="#fff3d0"/>
    <g transform="translate(0,90)" opacity=".85">${ALPS}</g>
    <path d="M-200,720 C200,600 500,680 900,610 C1300,540 1600,650 2200,600 L2200,1100 L-200,1100Z" fill="#4f6f5e"/>
    ${[...Array(22)].map((_, i) => fir(-60 + i * 100 + (i % 3) * 20, 690 + (i % 2) * 14, .55 + (i % 3) * .1, '#355e48', '#2a4d3c', '#46745a')).join('')}
    <path d="M-200,${G - 140} C400,${G - 190} 1300,${G - 190} 2200,${G - 140} L2200,1300 L-200,1300Z" fill="url(#meadow)"/>
    <path d="M-200,${G + 30} C200,${G - 30} 500,${G - 40} 700,${G - 10}" stroke="url(#trail)" stroke-width="60" fill="none" opacity=".85"/>
    ${tufts(21, 160, -100, 2000, G - 150, G + 190)}${flowers(22, 70, -100, 2000, G - 120, G + 180)}${stones(23, 10, 400, 1900, G - 100, G + 160)}
    ${fir(60, G - 110, 1.7)}${fir(220, G - 150, 1.45, '#2a6239', '#1f4c33', '#3a7a4a')}${fir(-40, G - 60, 1.9)}${fir(380, G - 160, 1.2, '#2a6239', '#1f4c33', '#3a7a4a')}
    ${fir(1760, G - 150, 1.4)}${fir(1880, G - 120, 1.7)}${fir(1640, G - 170, 1.0, '#2a6239', '#1f4c33', '#3a7a4a')}
    <g id="fw0" transform="translate(470,${G - 4}) scale(.55)">${woodBundle()}</g>
    <g id="fwBad" transform="translate(320,${G - 2}) rotate(80)">${badStickArt()}</g>
    <g id="fw1" transform="translate(250,${G - 6}) scale(.8)">${woodBundle()}</g>
    <g id="fw2" transform="translate(120,${G - 8})"><path d="M-60,0 L60,-4 M-56,-16 L58,-20" stroke="#5a3b25" stroke-width="16" stroke-linecap="round"/><circle cx="60" cy="-4" r="8" fill="#c9a06a"/><circle cx="58" cy="-20" r="8" fill="#c9a06a"/></g>
    <g id="woodPile" opacity="0" transform="translate(915,${G - 10})"><g id="wp2"><path d="M-50,0 L50,-2 M-46,-14 L48,-16" stroke="#5a3b25" stroke-width="15" stroke-linecap="round"/></g><g id="wp1" transform="translate(0,-24) scale(.7)">${woodBundle()}</g><g id="wp0" transform="translate(-6,-36) scale(.45)">${woodBundle()}</g></g>
    <g id="log"><ellipse cx="${SIT_X + 10}" cy="${G + 2}" rx="140" ry="16" fill="#000" opacity=".18"/>
      <rect x="${SIT_X - 110}" y="${G - 76}" width="240" height="72" rx="30" fill="url(#logG)"/>
      <path d="M${SIT_X - 90},${G - 50} Q${SIT_X},${G - 58} ${SIT_X + 100},${G - 48} M${SIT_X - 80},${G - 26} Q${SIT_X + 10},${G - 34} ${SIT_X + 110},${G - 24}" stroke="#4a321e" stroke-width="3" fill="none"/>
      <ellipse cx="${SIT_X + 128}" cy="${G - 40}" rx="16" ry="35" fill="#c9a06a"/><ellipse cx="${SIT_X + 128}" cy="${G - 40}" rx="8" ry="20" fill="none" stroke="#9a7446" stroke-width="2"/></g>
    <g id="packGround" opacity="0">${packArt()}</g>
    ${fireArt()}
  </g>

  ${sinaRig()}
  <g id="woodHand" opacity="0"><g id="wh2" transform="translate(0,14)"><path d="M-60,0 L60,-4 M-56,-14 L58,-18" stroke="#5a3b25" stroke-width="15" stroke-linecap="round"/></g><g id="wh1" transform="translate(0,-8) scale(.8)">${woodBundle()}</g><g id="wh0" transform="translate(4,-24) scale(.55)">${woodBundle()}</g></g>
  <g id="tossStick" opacity="0">${badStickArt()}</g>
  <g id="stickG" opacity="0"><line id="stick" x1="0" y1="0" x2="300" y2="0" stroke="#7b5534" stroke-width="7" stroke-linecap="round"/><g id="cervPos">${cervelatArt()}</g></g>
  ${babyBundle()}
  ${storkArt()}
  <g id="fgHike">${fir(0, 1150, 3.2, '#1f4a2c', '#163a22', '#2b5c39')}</g>

  <rect id="dusk" x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="#2a2058" opacity="0" style="mix-blend-mode:multiply"/>
  <circle id="glow" cx="${FIRE_X}" cy="${G - 70}" r="480" fill="url(#fireGlow)" opacity="0" style="mix-blend-mode:screen"/>
  <g id="heart" opacity="0"><path d="M0,10 C-30,-20 -60,10 0,50 C60,10 30,-20 0,10Z" fill="#ff4d6d" stroke="#fff" stroke-width="4"/></g>
</g>
<rect width="${W}" height="${H}" fill="url(#vign)" pointer-events="none"/>

<!-- ===== Overlays (screen space) ===== -->
${bubble('b1', 760, 170, ['Ich will es Gotti, wo mir zeigt,', 'wie mer es Füür macht!'], 44)}
${bubble('b2', 330, 110, ['Ab zu de Sina!'], 40)}
${bubble('b3', 640, 170, ['Wotsch du mis Gotti si?'], 56)}
${bubble('b4', 200, 120, ['?!'], 64)}
<g id="title" opacity="0" font-family="'Patrick Hand','Comic Neue',sans-serif" text-anchor="middle">
  <text x="${W / 2}" y="330" font-size="128" fill="#fff" stroke="#1d2a4f" stroke-width="10" paint-order="stroke">Sina und s'Füür</text>
  <text x="${W / 2}" y="410" font-size="46" fill="#1d2a4f">E chlini Gschicht vom Berg</text></g>
<rect id="fade" width="${W}" height="${H}" fill="#0b0d16" opacity="1"/>
<g id="endCard" opacity="0" font-family="'Patrick Hand','Comic Neue',sans-serif" text-anchor="middle" fill="#fff">
  <text x="${W / 2}" y="360" font-size="96">Wotsch du mis Gotti si?</text>
  ${[['Ja', 640], ['Sicher', 920], ['Unbedingt', 1240]].map(([l, x], i) => `<g transform="translate(${x},520)"><rect x="-80" y="-46" width="56" height="56" rx="8" fill="none" stroke="#fff" stroke-width="5"/><path id="tick${i}" d="M-70,-20 L-54,-2 L-30,-40" stroke="#ff6b8a" stroke-width="9" fill="none" stroke-linecap="round" opacity="0"/><text x="${l.length * 12}" y="0" font-size="60">${l}</text></g>`).join('')}
  <text x="${W / 2}" y="760" font-size="40" fill="#b9c3e6">♥ Ende ♥</text>
</g>
</g>
</svg>`;

document.getElementById('stage').innerHTML = svg;
const cache = {};
const el = id => cache[id] || (cache[id] = document.getElementById(id));
const set = (id, tr) => el(id).setAttribute('transform', tr);
const op = (id, v) => el(id).setAttribute('opacity', v);
el('armFP').innerHTML = `<g id="badHand" opacity="0">${badStickArt()}</g>
  <g id="match" opacity="0"><line x1="6" y1="0" x2="6" y2="34" stroke="#e9d3a4" stroke-width="4"/><circle cx="6" cy="36" r="4.5" fill="#c62f2f"/>
  <g id="matchFlame"><circle cx="6" cy="40" r="16" fill="#ffcf73" opacity=".35"/><ellipse cx="6" cy="42" rx="6" ry="10" fill="url(#flameG)"/></g></g>`;
el('armBP').innerHTML = `<g id="matchbox" opacity="0" transform="translate(-4,4) rotate(-20)"><rect x="-16" y="-10" width="32" height="22" rx="2" fill="#f0e0c0"/><rect x="-16" y="-10" width="32" height="9" fill="#d93b2b"/><rect x="-16" y="8" width="32" height="4" fill="#5a3a2a"/></g>`;

function placeBubble(id, x, y, tx, ty, w, h, s) { // tail from bubble towards (tx,ty) (local)
  set(id, `translate(${x},${y}) scale(${s})`);
  const bx = clamp(tx * .5, -w / 2 + 60, w / 2 - 60), by = h / 2 - 2;
  el(id + 'T').setAttribute('d', `M${bx - 24},${by} L${tx},${ty} L${bx + 24},${by}Z`);
}

// ---------- wood gathering & fire building (absolute time T) ----------
const PLACE = [34.9, 35.5, 36.1, 36.6, 37.1, 37.8, 38.4, 39.0, 39.6]; // base logs, tinder, 3 twigs, 4 big sticks
const KNEEL = { lean: 40, lf: [-84, 96], lb: [14, 80], af: [-20, -40], ab: [-30, -40], head: -32 };
function gather(T) {
  const wk = (x0, x1, a, b, carry, flip) => { const u = seg(T, a, b), w = walkPose((T - a) * 7, carry); return { ...w, x: lerp(x0, x1, u), y: G - 148 + w.bob, flip }; };
  const bendAt = (x, a, b, flip, carry) => ({ ...blend({ ...(carry ? POSE.carry : POSE.stand), x, y: G - 148 }, { ...POSE.bend, x, y: G - 128 }, pulse(T, a, b, .45)), flip });
  if (T < 19.6) return wk(680, 450, 17.4, 19.6, false, true);
  if (T < 20.8) return bendAt(450, 19.6, 20.8, true);
  if (T < 22.4) return wk(450, 300, 20.8, 22.4, true, true);
  if (T < 23.4) return bendAt(300, 22.4, 23.4, true, true);
  if (T < 24.8) { // inspects a wet, mossy stick – nope – and throws it away
    const up = E(T, 23.4, 23.7), thr = pulse(T, 24.1, 24.8, .3);
    return { ...POSE.carry, x: 300, y: G - 148, flip: true, af: [lerp(-30, -130, up) + 60 * thr, lerp(-80, -20, up)], ab: [-26, -76],
      head: Math.sin((T - 23.7) * 16) * 7 * pulse(T, 23.7, 24.2, .1), brow: -.6, mouth: 'o' };
  }
  if (T < 26.0) return bendAt(300, 24.8, 26.0, true, true);
  if (T < 27.4) return wk(300, 160, 26.0, 27.4, true, true);
  if (T < 28.6) return bendAt(160, 27.4, 28.6, true, true);
  if (T < 29.0) return { ...POSE.carry, x: 160, y: G - 148, flip: T < 28.8, mouth: 'grin' };
  if (T < 33.0) return wk(160, 1010, 29.0, 33.0, true, false);
  if (T < 34.0) return blend({ ...POSE.carry, x: 1010, y: G - 148 }, { ...POSE.bend, x: 1010, y: G - 128, af: [-10, -10], ab: [10, -10] }, pulse(T, 33.0, 34.0, .45));
  const kn = { ...KNEEL, x: 1010, y: G - 74 };
  if (T < 34.6) return blend({ ...POSE.stand, x: 1010, y: G - 148 }, kn, E(T, 34.0, 34.6));
  if (T < 40.0) { // placing piece after piece
    let r = 0; PLACE.forEach(pt => { r = Math.max(r, pulse(T, pt - .45, pt + .2, .2)); });
    return { ...kn, af: [lerp(-20, -65, r), lerp(-40, -10, r)], ab: [lerp(-30, -50, r * .5), -40] };
  }
  if (T < 43.0) { // match: hands together, strike, light the tinder, shake it out
    const tog = E(T, 40.0, 40.4), strike = pulse(T, 40.7, 41.0, .12), down = pulse(T, 41.2, 42.6, .4);
    return { ...kn, ab: [lerp(-30, -70, tog), lerp(-40, -60, tog)], af: [lerp(-20, -70, tog) + 25 * strike + lerp(0, 8, down), lerp(-40, -60, tog) + 40 * down - 20 * strike],
      mouth: T > 42.6 ? 'grin' : 'smile', brow: T > 41 && T < 42.6 ? .4 : 0 };
  }
  return blend(kn, { ...POSE.stand, x: 1010, y: G - 148, mouth: 'grin' }, E(T, 43.0, 43.6));
}

// ---------- the timeline ----------
function renderAt(T) {
  const t = T < NEW0 ? T : T < NEW1 ? NEW0 + (T - NEW0) * (30.2 - NEW0) / (NEW1 - NEW0) : T - D;
  // global fades
  const fade = Math.max(1 - E(t, 0, 1.2), pulse(t, 8.9, 10.6, .7), E(t, 60.5, 61.6));
  op('fade', fade);
  const hike = t < 9.75;
  op('bgHike', hike ? 1 : 0); op('fgHike', hike ? 1 : 0); op('bgClear', hike ? 0 : 1);
  op('title', pulse(t, 1.0, 5.2, .6));

  // ---- lighting over time on the clearing
  const dusk = E(t, 12, 46);
  el('sk0').setAttribute('stop-color', mix('#7fb4e2', '#2c3a6e', dusk));
  el('sk1').setAttribute('stop-color', mix('#c4def0', '#e3876a', dusk));
  el('sk2').setAttribute('stop-color', mix('#f3f0dc', '#ffd39a', dusk));
  el('sun').setAttribute('cy', lerp(300, 720, dusk)); el('sun').setAttribute('fill', mix('#fff3d0', '#ffb070', dusk));
  op('stars', E(t, 40, 52) * .8);
  op('dusk', hike ? 0 : dusk * .42);

  // ---- camera
  const z = E(t, 50.6, 52.4) * (1 - E(t, 59.5, 61));
  const cx = lerp(W / 2, 850, z), cy = lerp(H / 2, G - 200, z), s = lerp(1, 2.1, z);
  set('world', `translate(${W / 2},${H / 2}) scale(${s}) translate(${-cx},${-cy})`);

  // ---- hiking parallax
  if (hike) {
    set('hClouds', `translate(${-8 * t},0)`); set('hFar', `translate(${-6 * t},0)`); set('hMid', `translate(${-22 * t},0)`);
    set('hNear', `translate(${-150 * t},0)`); set('fgHike', `translate(${3400 - 330 * t},0)`);
    set('birds', `translate(${-30 * t},${Math.sin(t * 2) * 6})`);
  }

  // ---- Sina
  let p, packOn = t < 16.6, wood = 0, stick = 0;
  const walk = (x0, x1, a, b, carry) => { const u = seg(t, a, b); const w = walkPose((t - a) * 7, carry); return { ...w, x: lerp(x0, x1, u), y: G - 148 + w.bob }; };
  if (hike) {
    const w = walkPose(t * 6.5); p = { ...w, x: 820, y: GH - 150 + w.bob, lean: 12, head: -4 };
  } else if (t < 16) {
    p = t < 15.2 ? walk(-200, 680, 10, 15.2) : blend({ ...walkPose(0), x: 680, y: G - 148 }, { ...POSE.stand, x: 680, y: G - 148 }, E(t, 15.2, 15.6));
  } else if (t < 17.4) {
    p = { ...POSE.stand, x: 680, y: G - 148, ab: [-30 * pulse(t, 16, 17.2), -60 * pulse(t, 16, 17.2)], af: [-6, -8] };
  } else if (T < NEW1) {
    p = gather(T);
  } else if (t < 21) {
    p = { ...walk(680, 360, 17.4, 21), flip: true };
  } else if (t < 22.8) {
    const b = pulse(t, 21, 22.8, .6); p = { ...blend({ ...POSE.stand, x: 360, y: G - 148 }, { ...POSE.bend, x: 360, y: G - 128 }, b), flip: true };
    if (t > 21.9) wood = 1;
  } else if (t < 26.6) {
    wood = 1; p = walk(360, 1010, 22.8, 26.6, true);
  } else if (t < 28.6) {
    const b = pulse(t, 26.6, 28.6, .6); p = blend({ ...POSE.carry, x: 1010, y: G - 148 }, { ...POSE.bend, x: 1010, y: G - 128 }, b);
    wood = t < 27.6 ? 1 : 0; if (t > 27.6) p = blend({ ...POSE.stand, x: 1010, y: G - 148 }, { ...POSE.bend, x: 1010, y: G - 128 }, b);
  } else if (t < 29.6) {
    p = { ...POSE.bend, x: 1010, y: G - 128, af: [-60, -20 + 20 * Math.sin(t * 30)] };
  } else if (t < 30.2) {
    p = blend({ ...POSE.bend, x: 1010, y: G - 128 }, { ...POSE.stand, x: 1010, y: G - 148, mouth: 'grin' }, E(t, 29.6, 30.2));
  } else if (t < 32.8) {
    p = t < 32.2 ? { ...walk(1010, 820, 30.2, 32.2), flip: true } : { ...POSE.stand, x: 820, y: G - 148, flip: true };
  } else {
    const u = E(t, 32.8, 33.6);
    p = blend({ ...POSE.stand, x: 820, y: G - 148, flip: true }, { ...POSE.sit, x: SIT_X, y: G - 88, flip: false }, u);
    p.x = lerp(820, SIT_X, u); p.flip = u < .5;
    if (t > 33.6) {
      const r = E(t, 33.8, 34.8);
      p.af = [lerp(-30, -72, r), lerp(-60, -16, r)];
      stick = r;
      if (t > 49.6) { const h = E(t, 49.6, 50.4); p.af = [lerp(-72, -20, h), lerp(-16, -70, h)]; p.ab = [lerp(-20, -10, h), lerp(-50, -90, h)]; stick = 1 - h; }
    }
  }
  p.mouth = p.mouth || 'smile'; p.brow = p.brow || 0;
  if (t > 37 && t < 50.4) p.head = lerp(p.head, -12, E(t, 37, 38));
  if (t > 43 && t < 53.4) { p.mouth = 'o'; p.brow = 1; }
  if (t > 50.4) p.head = lerp(-12, 8, E(t, 50.4, 51.2));
  if (t > 53.4) { p.brow = .3; p.mouth = t > 57.2 ? 'grin' : 'smile'; }
  applySina(p);
  op('packOnBack', packOn ? 1 : 0); op('strap', packOn ? 1 : 0);
  const pg = E(t, 16.6, 17.2); op('packGround', t >= 16.6 ? 1 : 0);
  set('packGround', `translate(${lerp(630, 570, pg)},${lerp(G - 220, G - 48, pg) - Math.sin(pg * Math.PI) * 40})`);

  // wood
  const hold = T < 20.2 ? 0 : T < 25.4 ? 1 : T < 28.0 ? 2 : T < 33.5 ? 3 : 0;
  op('fw0', T < 20.2 ? 1 : 0); op('fwBad', T < 23.0 ? 1 : 0); op('fw1', T < 25.4 ? 1 : 0); op('fw2', T < 28.0 ? 1 : 0);
  [0, 1, 2].forEach(i => op('wh' + i, hold > i ? 1 : 0));
  op('woodHand', hold ? 1 : 0);
  if (hold) { const c = rot([40, -62], p.lean); set('woodHand', `translate(${p.x + (p.flip ? -c[0] : c[0])},${p.y + c[1]}) rotate(${p.flip ? -p.lean * .5 : p.lean * .5})`); }
  op('badHand', T > 23.0 && T < 24.45 ? 1 : 0);
  const tu = seg(T, 24.45, 25.3); op('tossStick', T > 24.45 && T < 25.3 ? 1 : 0);
  set('tossStick', `translate(${lerp(250, -120, tu)},${G - 330 - Math.sin(tu * Math.PI) * 160 + tu * 300}) rotate(${tu * 720})`);
  // pile next to the pit and the build-up in the pit
  op('woodPile', T > 33.5 ? 1 : 0);
  PLACE.forEach((pt, i) => { const u = E(T, pt - .15, pt + .1); op('pw' + i, u); set('pw' + i, `translate(0,${-26 * (1 - u)})`); });
  op('wp0', T < PLACE[1] ? 1 : 0); op('wp1', T < PLACE[4] ? 1 : 0); op('wp2', T < PLACE[8] ? 1 : 0);
  op('matchbox', T > 40 && T < 42.8 ? 1 : 0); op('match', T > 40.5 && T < 43 ? 1 : 0);
  op('matchFlame', T > 40.9 && T < 42.75 ? 1 : 0); set('matchFlame', `scale(${1 + .15 * Math.sin(T * 30)})`);
  op('embers', E(T - D, 28.8, 29.4) * (0.7 + .3 * Math.sin(t * 9)));

  // fire
  const f = E(T - D, 29.0, 31.2);
  for (let i = 0; i < 5; i++) {
    const ph = t * (7 + i * 1.7) + i * 2.1, k = f * (i === 2 ? 1.25 : .7 + .1 * (i % 2));
    const sx = (1 + .08 * Math.sin(ph * 1.3)) * k * (i === 2 ? 1.2 : .9), sy = (1 + .16 * Math.sin(ph)) * k * (i === 2 ? 1.25 : 1);
    set('ft' + i, `translate(${(i - 2) * 26},-6) scale(${sx},${sy}) skewX(${Math.sin(ph * .7) * 6})`);
    op('ft' + i, f > 0 ? (i === 2 ? 1 : .9) : 0);
  }
  for (let i = 0; i < 14; i++) {
    const life = ((t * .7 + i * .137) % 1), x = Math.sin(i * 12.9 + t * 1.3) * 40 * life + (i - 7) * 4, y = -60 - life * 260;
    const sp = el('sp' + i); sp.setAttribute('cx', x); sp.setAttribute('cy', y); sp.setAttribute('opacity', f * (1 - life)); sp.setAttribute('r', 3 - 2 * life);
  }
  op('glow', hike ? 0 : f * (.18 + .3 * dusk) * (1 + .06 * Math.sin(t * 11)));

  // stick + cervelat
  op('stickG', stick > .02 ? 1 : 0);
  if (stick > .02) {
    const h = handWorld(p), tx = FIRE_X + 40, ty = G - 190;
    const ang = Math.atan2(ty - h[1], tx - h[0]) * 180 / Math.PI, len = Math.hypot(tx - h[0], ty - h[1]) * stick;
    set('stickG', `translate(${h[0]},${h[1]}) rotate(${ang})`);
    el('stick').setAttribute('x2', len); set('cervPos', `translate(${len - 70},0) rotate(${Math.sin(t * 2) * 3})`);
    const cook = E(t, 35, 46);
    el('cervBody').setAttribute('fill', mix('#d0604a', '#9a3a26', cook));
    const o = cook * 26; // ends opening (the classic cut cervelat)
    el('cpL1').setAttribute('d', `M-4,-16 Q${-14 - o * .4},${-16 - o} ${-20 - o * .3},${-10 - o * .8} Q-14,-4 -4,0Z`);
    el('cpL2').setAttribute('d', `M-4,16 Q${-14 - o * .4},${16 + o} ${-20 - o * .3},${10 + o * .8} Q-14,4 -4,0Z`);
    el('cpR1').setAttribute('d', `M88,-16 Q${98 + o * .4},${-16 - o} ${104 + o * .3},${-10 - o * .8} Q98,-4 88,0Z`);
    el('cpR2').setAttribute('d', `M88,16 Q${98 + o * .4},${16 + o} ${104 + o * .3},${10 + o * .8} Q98,4 88,0Z`);
    ['cpL1', 'cpL2', 'cpR1', 'cpR2'].forEach(id => el(id).setAttribute('fill', mix('#e08a70', '#b2523a', cook)));
  }

  // ---- stork
  const sIn = E(t, 36, 41), sOut = E(t, 50, 54.5);
  const sx = lerp(lerp(2250, 1330, sIn), 2400, sOut), sy = lerp(lerp(120, 330, sIn), -260, sOut) + Math.sin(t * 2.2) * 10;
  const SS = .85, flapSpeed = sIn < 1 || sOut > 0 ? 9 : 5;
  set('stork', `translate(${sx},${sy}) scale(${-SS},${SS})`);
  op('stork', t > 35.5 && t < 55 ? 1 : 0);
  const fl = Math.sin(t * flapSpeed);
  set('wingNear', `translate(10,-12) scale(1,${fl}) translate(-10,12)`);
  set('wingFar', `translate(0,-10) scale(1,${.85 * fl}) translate(0,10)`);
  const jawOpen = pulse(t, 48.6, 50, .2) * 18;
  set('jaw', `rotate(${-jawOpen} 182 -66)`);
  const tip = [sx - 296 * SS, sy - 56 * SS];

  // ---- baby bundle
  const BS = 1.05; let bx = tip[0], by = tip[1], br = Math.sin(t * 2.6) * 6;
  const lap = [SIT_X + 70, G - 88 - 4 - 120 * BS];
  if (t > 49.2) {
    const u = seg(t, 49.2, 50.4), start = [1330 - 296 * SS, 330 - 56 * SS];
    bx = lerp(start[0], lap[0], u); by = lerp(start[1], lap[1], u) - Math.sin(u * Math.PI) * 140; br = 360 * ease(u) * -1;
    if (t > 50.4) { const k = seg(t, 50.4, 51); br = Math.sin(k * Math.PI * 3) * 8 * (1 - k); by = lap[1] - Math.abs(Math.sin(k * Math.PI * 2)) * 18 * (1 - k); }
  }
  set('bundle', `translate(${bx},${by}) rotate(${br}) scale(${BS})`);
  op('bundle', t > 35.5 ? 1 : 0); op('strings', t < 50.4 ? 1 : 0);
  const peek = E(t, 41, 42) * 1;
  set('babyHead', `translate(0,${lerp(78, 30, peek) + (t > 41.4 && t < 42.8 ? 0 : 0)}) rotate(${t > 41.4 && t < 42.6 ? Math.sin((t - 41.4) * 8) * 12 : 0})`);
  const pointA = E(t, 42.6, 43.2) * (1 - E(t, 48.4, 48.8));
  op('babyArm', pointA > 0.01 ? 1 : 0);
  set('babyArm', `translate(-22,58) rotate(${lerp(0, 52, pointA)})`);
  const talking1 = t > 43.3 && t < 47.6, talking2 = t > 53.4 && t < 56.5;
  const talk = (talking1 || talking2) && Math.sin(t * 22) > 0;
  op('bMouthO', talk ? 1 : 0); op('bMouthS', talk ? 0 : 1);
  const sparkle = E(t, 52.2, 53);
  const eyeS = 1 + .25 * sparkle;
  set('bEyes', `scale(${eyeS})`);
  op('bStars', sparkle);
  set('star1', `translate(${-8 * eyeS},${-6 * eyeS}) scale(${.8 + .5 * Math.abs(Math.sin(t * 4))}) rotate(${t * 60})`);
  set('star2', `translate(${14 * eyeS},${-6 * eyeS}) scale(${.8 + .5 * Math.abs(Math.sin(t * 4 + 1))}) rotate(${-t * 60})`);

  // heart
  const hp = E(t, 57.4, 58.1);
  op('heart', hp * (1 - E(t, 59.6, 60.2)));
  set('heart', `translate(${(SIT_X + 30)},${G - 330 - hp * 30}) scale(${hp * (1 + .08 * Math.sin(t * 8))})`);

  // ---- speech bubbles (screen space)
  const b1 = pulse(t, 43.2, 48.2, .3); op('b1', b1);
  placeBubble('b1', 1450, 130, -200, 150, 760, 170, .8 + .2 * E(t, 43.2, 43.5));
  const b2 = pulse(t, 48.5, 50.6, .2); op('b2', b2);
  placeBubble('b2', 1500, 420, -10, -120, 330, 110, b2);
  el('b2T').setAttribute('d', 'M-20,-54 L-30,-110 L20,-54Z');
  const b4 = pulse(t, 50.4, 52.4, .2); op('b4', b4); placeBubble('b4', 600, 260, 60, 110, 200, 120, b4);
  const b3 = pulse(t, 53.3, 57.6, .3); op('b3', b3);
  placeBubble('b3', 1360, 210, -160, 160, 640, 170, .85 + .15 * E(t, 53.3, 53.6));

  // end card
  op('endCard', E(t, 61.4, 62.2));
  [0, 1, 2].forEach(i => op('tick' + i, E(t, 62.6 + i * .6, 62.9 + i * .6)));
}

// ---------- player ----------
window.FILM = { renderAt, DUR };
renderAt(0);
})();
