/* Drawn character heads for the story chat, comic, project window, tour and the map token.
   A look is {skin, hair, style: short | crop | curly | bald | long | bun | ponytail | bob, face: beard | stubble | mustache (optional), glasses: true, top, trim}. Moods: n (neutral), w (worried), h (pleased).
   CSS (css/intro.css) makes them alive: idle bob, blink, and the mouth moves while .talk is set. */
(() => {
  const DEF = {skin: '#d9a77f', hair: '#3b2a20', style: 'short', top: '#7a8794'};
  ML.drawHead = (look, mood = 'n') => {
    const p = Object.assign({}, DEF, look), s = p.skin, h = p.hair;
    const back = p.style === 'ponytail' ? `<path d="M70 34 Q88 40 84 70 Q82 78 76 74 Q80 56 68 44Z" fill="${h}"/>` : p.style === 'bob' ? `<path d="M23 48 Q21 72 30 72 L70 72 Q79 72 77 48Z" fill="${h}"/>` : p.style === 'long' ? `<path d="M24 46 Q21 84 34 84 L66 84 Q79 84 76 46Z" fill="${h}"/>` : p.style === 'bun' ? `<circle cx="50" cy="17" r="11" fill="${h}"/>` : '';
    const top = {
      short: `<path d="M26 47 Q23 17 50 17 Q77 17 74 47 Q71 31 58 29 Q44 34 30 33 Q27 39 26 47Z" fill="${h}"/>`,
      long: `<path d="M25 52 Q21 17 50 17 Q79 17 75 52 Q73 29 50 27 Q30 29 25 52Z" fill="${h}"/>`,
      bun: `<path d="M26 45 Q26 21 50 21 Q74 21 74 45 Q66 29 50 29 Q34 29 26 45Z" fill="${h}"/>`,
      curly: [[30, 31, 9], [38, 24, 9], [47, 20, 9], [56, 20, 9], [64, 24, 9], [71, 31, 9], [27, 40, 7], [73, 40, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${h}"/>`).join(''),
      crop: `<path d="M27 44 Q25 22 50 21 Q75 22 73 44 Q70 33 50 31 Q30 33 27 44Z" fill="${h}"/>`,
      ponytail: `<path d="M26 47 Q24 18 50 18 Q76 18 74 47 Q70 30 50 28 Q30 30 26 47Z" fill="${h}"/>`,
      bob: `<path d="M24 54 Q20 17 50 17 Q80 17 76 54 Q74 34 62 30 Q50 37 34 31 Q26 36 24 54Z" fill="${h}"/>`,
      bald: `<path d="M27 42 Q28 33 33 30 M73 42 Q72 33 67 30" stroke="${h}" stroke-width="5" stroke-linecap="round" fill="none"/>`
    }[p.style] || '';
    const brow = {n: 'M36 42 L46 42 M54 42 L64 42', w: 'M36 44 L46 40 M54 40 L64 44', h: 'M36 41 Q41 37 46 41 M54 41 Q59 37 64 41'}[mood];
    const mouth = {n: 'M44 63 Q50 65.5 56 63', w: 'M44 66 Q50 61 56 66', h: 'M42 61 Q50 71 58 61'}[mood];
    return `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">${back}
      <path d="M12 100 Q15 77 50 75 Q85 77 88 100Z" fill="${p.top}"/>
      ${p.trim ? `<path d="M41 76 L50 93 L59 76" fill="none" stroke="${p.trim}" stroke-width="3"/>` : ''}
      <rect x="43" y="62" width="14" height="16" rx="5" fill="${s}"/>
      <circle cx="26" cy="50" r="5" fill="${s}"/><circle cx="74" cy="50" r="5" fill="${s}"/>
      <ellipse cx="50" cy="48" rx="24" ry="27" fill="${s}"/>${top}
      <g class="eye" style="animation-delay:-${(Math.random() * 4).toFixed(1)}s"><circle cx="41" cy="50" r="2.8" fill="#2a2220"/><circle cx="59" cy="50" r="2.8" fill="#2a2220"/></g>
      <path d="${brow}" stroke="${h}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      ${mood === 'h' ? '<circle cx="35" cy="58" r="4" fill="#e77" opacity=".3"/><circle cx="65" cy="58" r="4" fill="#e77" opacity=".3"/>' : ''}
      ${p.face === 'beard' ? `<path d="M27 52 Q28 76 50 78 Q72 76 73 52 Q70 66 60 68 Q50 64 40 68 Q30 66 27 52Z" fill="${h}"/>` : p.face === 'stubble' ? `<path d="M29 56 Q32 75 50 76 Q68 75 71 56 Q66 68 50 70 Q34 68 29 56Z" fill="${h}" opacity=".28"/>` : ''}
      ${p.face === 'beard' || p.face === 'mustache' ? `<path d="M41 60 Q50 55 59 60 Q50 59 41 60Z" fill="${h}" stroke="${h}" stroke-width="2.4" stroke-linejoin="round"/>` : ''}
      ${p.glasses ? '<g fill="none" stroke="#2a2220" stroke-width="2"><circle cx="41" cy="50" r="6.5"/><circle cx="59" cy="50" r="6.5"/><path d="M47.5 50h5M34.5 49l-8-2M65.5 49l8-2"/></g>' : ''}
      <path class="mouth" d="${mouth}" stroke="#6b3a2e" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>`;
  };
  // Round head in a circle. cls adds classes (e.g. 'talk').
  ML.face = (look, mood, px, cls = '') => `<span class="hd ${cls}" style="width:${px}px;height:${px}px">${ML.drawHead(look, mood)}</span>`;
})();
