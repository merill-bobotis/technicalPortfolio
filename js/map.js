// Draws the network map on the home page.
// The four branches come from the links in index.html, so page names and addresses live in one place.

// Milliseconds per letter of the name, per piece of the map, and per letter of a label
const SPEED = { name: 60, piece: 38, label: 30 };
const TEXT = .92; // size of all the words on the map

// The map, in two shapes: wide screens and phones.
// nodes: small squares. links: dashed lines between nodes ('hub' is the main node, 'name' the top of the name).
// stubs: short dashed lines from the hub to a small circle. ends: where each page's branch finishes.
// lift: the most the main part may rise above its normal place in a tall window.
// corner: the cluster around the name, pinned to the bottom-left of the window. Its numbers are
// [distance from the left, distance up from the bottom]. Everything else stays centred.
const WIDE = {
  box: [1000, 740], lift: 168, hub: [470, 430], size: 26,
  corner: { text: [28, 28], textSize: 42, name: [146, 80], a: [78, 124], b: [46, 206], c: [184, 186], d: [104, 262], j: [262, 116] },
  nodes: { e: [376, 240], f: [486, 176], g: [664, 236], h: [600, 596], i: [772, 640] },
  links: ['name-a', 'name-j', 'a-b', 'a-c', 'b-d', 'd-c', 'c-hub', 'c-e', 'e-f', 'f-g', 'g-hub', 'j-hub', 'j-h', 'h-hub', 'h-i'],
  stubs: [[772, 345], [410, 88], [626, 492]],
  ends: { 'game-dev': [246, 136], 'hardware': [600, 84], 'web-dev': [820, 200], 'about': [856, 462] },
};
// The same composition, redrawn narrower with larger labels
const TALL = {
  box: [360, 664], lift: 75, hub: [165, 330], size: 19,
  corner: { text: [14, 24], textSize: 34, name: [98, 66], a: [48, 100], b: [24, 162], c: [126, 146], d: [70, 206], j: [186, 94] },
  nodes: { e: [136, 246], f: [146, 198], g: [218, 218], h: [214, 440], i: [288, 466] },
  links: WIDE.links,
  stubs: [[260, 288], [172, 98], [228, 374]],
  ends: { 'game-dev': [58, 166], 'hardware': [206, 108], 'web-dev': [264, 212], 'about': [282, 346] },
};

const links = document.querySelector('.links');
const pages = [...links.querySelectorAll('a')].map(a => ({
  href: a.getAttribute('href'),
  key: a.getAttribute('href').replace('.html', ''), // matches the names in "ends"
  title: a.textContent,
}));
const name = document.querySelector('h1').textContent;
const map = document.getElementById('map');
const tall = matchMedia('(max-aspect-ratio: 4/5)');

function draw() {
  const m = tall.matches ? TALL : WIDE;

  // Show the whole window: work out how much room there is around the centred part of the map
  const vw = document.documentElement.clientWidth, vh = innerHeight;
  const zoom = Math.min(vw / m.box[0], vh / m.box[1], 1.15), W = vw / zoom, H = vh / zoom;
  const x0 = (m.box[0] - W) / 2, below = Math.min((H - m.box[1]) / 2, m.lift);
  const y0 = m.box[1] + below - H; // any height beyond the limit becomes empty space at the top

  // Pin the cluster around the name to the bottom-left corner
  const { textSize, ...pinned } = m.corner;
  for (const k in pinned) pinned[k] = [x0 + pinned[k][0], y0 + H - pinned[k][1]];
  const { text, ...cluster } = pinned;
  const nodes = { ...m.nodes, ...cluster };
  const at = { ...nodes, hub: m.hub };

  // The lower-left circle sits between the lines to nodes c and j, wherever they end up
  const between = i => m.hub[i] + ((at.c[i] + at.j[i]) / 2 - m.hub[i]) * .5;
  const stubs = [...m.stubs, [between(0), between(1)]];

  // Shapes
  const s = m.size / 26;
  const line = (a, b, cls = '') => `<path class="k ${cls}" d="M${a}L${b}"/>`;
  const square = ([x, y], w = 11 * s + 2) =>
    `<rect class="k dot" x="${x - w}" y="${y - w * .75}" width="${w * 2}" height="${w * 1.5}" rx="2"/>`;
  const ring = ([x, y], r = 8 * s) => `<circle class="k dot" cx="${x}" cy="${y}" r="${r}"/>`;
  const branch = ({ href, key, title }) => {
    const [x, y] = m.ends[key], tx = x + 20 * s;
    return `<a href="${href}" aria-label="${title}">
      ${line(m.hub, [x, y])}${ring([x, y], 10 * s)}
      <text x="${tx}" y="${y + m.size * .33}" font-size="${m.size * TEXT}">${title}</text>
      <rect class="hit" x="${x - 24}" y="${y - 26}" width="${tx - x + 24 + title.length * m.size * .56}" height="52"/>
    </a>`;
  };

  map.setAttribute('viewBox', `${x0} ${y0} ${W} ${H}`);
  map.innerHTML = `
    <defs>
      <linearGradient id="ice" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0 + H}" x2="${x0 + W}" y2="${y0}">
        <stop offset="0" stop-color="#9cc3d0"/><stop offset=".3" stop-color="#eaf5f0"/>
        <stop offset=".65" stop-color="#d3e8e8"/><stop offset="1" stop-color="#8db7cb"/>
      </linearGradient>
      <!-- A tight pale halo and a wide teal one behind crisp shapes -->
      <filter id="glow" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="a"/>
        <feColorMatrix in="a" values="0 0 0 0 .66  0 0 0 0 .87  0 0 0 0 .9  0 0 0 .5 0" result="near"/>
        <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b"/>
        <feColorMatrix in="b" values="0 0 0 0 .37  0 0 0 0 .66  0 0 0 0 .78  0 0 0 .75 0" result="far"/>
        <feMerge><feMergeNode in="far"/><feMergeNode in="near"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <g filter="url(#glow)">
      <g class="net">
        <text class="name" x="${text[0]}" y="${text[1]}" font-size="${textSize * TEXT}" aria-hidden="true">${name}</text>
        ${m.links.map(l => line(...l.split('-').map(n => at[n]), 'dash')).join('')}
        ${stubs.map(p => line(m.hub, p, 'dash') + ring(p)).join('')}
        ${Object.entries(nodes).filter(([n]) => n !== 'name').map(([, p]) => square(p)).join('')}
      </g>
      ${pages.map(branch).join('')}
      ${square(m.hub, 23 * s)}
    </g>`;
}

links.hidden = true; // the map replaces the plain links
draw();
addEventListener('resize', () => { finishTyping(); draw(); });

// Play the intro once per visit, not every time someone comes back to the map
let seen = false;
try { seen = sessionStorage.getItem('intro'); sessionStorage.setItem('intro', '1'); } catch {}
if (!seen) {
  typeOut(map, [...map.querySelectorAll('.k, text')].map(e =>
    [e, e.matches('.k') ? SPEED.piece : e.matches('.name') ? SPEED.name : SPEED.label]));
}
