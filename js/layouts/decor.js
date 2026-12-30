/* Map decor: small cartoons in the empty space of the map, one set per theme (Slope Trail: pines, skiers,
   snowmen; Night Shift: moon, stars, ambulance; and so on). Placement keeps clear of rooms, their labels,
   the trails and the world banners, so nothing covers a path. Purely visual (pointer-events: none). */
(() => {
  // Each drawing is a 48x48 SVG body. Sets are keyed by theme id; arcade is the fallback.
  const ART = {
    edu: {
      pine: '<path d="M22 37h4v9h-4z" fill="#7a5233"/><path d="M24 3l10 13h-5l9 11h-5l9 11H6l9-11h-5l9-11h-5z" fill="#2f7a52"/><path d="M24 3l4.5 6-2.5-1-2 2-2-2-2.5 1zM15 16l3 2 3-2 3 2 3-2 3 2 3-2zM10 27l3.5 2 3.5-2 3.5 2 3.5-2 3.5 2 3.5-2 3.5 2 3.5-2" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>',
      pines: '<ellipse cx="24" cy="44" rx="22" ry="3.5" fill="#fff"/><path d="M13 36h3v7h-3zM32 32h3v11h-3z" fill="#7a5233"/><path d="M14.5 14l8 11h-4l6 10H4l6-10H6z" fill="#3a8a5e"/><path d="M33.5 6l9 12h-4l7 12h-4.5l5 8H21l5-8h-4.5l7-12h-4z" fill="#2f7a52"/><path d="M14.5 14l3 4-1.5-.5-1.5 1.5-1.5-1.5-1.5.5zM33.5 6l3.5 4.5-1.8-.6-1.7 1.6-1.7-1.6-1.8.6z" fill="#fff"/>',
      skier: '<path d="M3 37l38 8M7 33l36 7" stroke="#1f5fbf" stroke-width="2.6" stroke-linecap="round"/><path d="M21 13l-12 25M33 19l-4 20" stroke="#4a5b72" stroke-width="1.5" stroke-linecap="round"/><path d="M25 25l7 6-5 6M23 26l-1 7-6 3" stroke="#14233a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M28 14l-4 12" stroke="#d7262e" stroke-width="8" stroke-linecap="round"/><path d="M27 16l-6 -3M27 18l6 1" stroke="#d7262e" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="8" r="4.2" fill="#f1c9a5"/><path d="M25.6 7.6a4.4 4.4 0 0 1 8.8 0z" fill="#1f5fbf"/><circle cx="30" cy="3" r="1.6" fill="#fff"/><circle cx="6" cy="31" r="2" fill="#fff"/><circle cx="3" cy="27" r="1.4" fill="#fff"/><circle cx="9" cy="27" r="1.2" fill="#fff"/>',
      snowman: '<circle cx="24" cy="35" r="10" fill="#fff" stroke="#c9d6e3" stroke-width="1.5"/><circle cx="24" cy="18" r="7" fill="#fff" stroke="#c9d6e3" stroke-width="1.5"/><path d="M18 24.5h12l-1 3h-2v5h-3v-5h-7z" fill="#d7262e"/><path d="M18 12h12M20 12V5h8v7" fill="#14233a" stroke="#14233a" stroke-width="2" stroke-linejoin="round"/><circle cx="21.5" cy="17" r="1" fill="#14233a"/><circle cx="26.5" cy="17" r="1" fill="#14233a"/><path d="M24 19l6 1.5-6 1z" fill="#ef8a2a"/><circle cx="24" cy="32" r="1" fill="#14233a"/><circle cx="24" cy="37" r="1" fill="#14233a"/><path d="M14 30l-8-6M34 30l8-6" stroke="#7a5233" stroke-width="1.8" stroke-linecap="round"/>',
      gate: '<ellipse cx="22" cy="44" rx="18" ry="3.5" fill="#fff"/><path d="M14 44V6M32 44V10" stroke="#4a5b72" stroke-width="2" stroke-linecap="round"/><path d="M14 7l14 5-14 5z" fill="#d7262e"/><path d="M32 11l12 4.5-12 4.5z" fill="#1f5fbf"/>',
      lift: '<path d="M0 6l48 12" stroke="#4a5b72" stroke-width="1.6"/><path d="M24 12v14" stroke="#4a5b72" stroke-width="2"/><path d="M14 26h20v4H14zM14 30v10M34 30v6M12 40h10" stroke="#14233a" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="20" cy="22" r="3.2" fill="#f1c9a5"/><path d="M17 21.6a3 3 0 0 1 6 0z" fill="#d7262e"/><path d="M19 25v4h6" stroke="#d7262e" stroke-width="4" stroke-linecap="round" fill="none"/>'
    },
    att: {
      moon: '<path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" fill="#f4d77a"/><circle cx="22" cy="24" r="2.5" fill="#e3bf55"/><circle cx="17" cy="33" r="1.6" fill="#e3bf55"/>',
      stars: '<path d="M14 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM36 22l1.4 4 4 1.4-4 1.4-1.4 4-1.4-4-4-1.4 4-1.4zM22 34l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#f4d77a"/>',
      ambulance: '<path d="M4 16h24v20H4zM28 22h8l8 7v7H28z" fill="#f2f4f7"/><path d="M4 27h40" stroke="#d64545" stroke-width="3"/><path d="M14 19v8M10 23h8" stroke="#d64545" stroke-width="3"/><path d="M31 24h5l5 5H31z" fill="#7fb3e6"/><path d="M10 12h6v4h-6z" fill="#5aa0ff"/><circle cx="12" cy="37" r="4" fill="#1b2433" stroke="#8b96a8" stroke-width="2"/><circle cx="36" cy="37" r="4" fill="#1b2433" stroke="#8b96a8" stroke-width="2"/>',
      lamp: '<path d="M18 46V10h10" stroke="#8b96a8" stroke-width="2.5" fill="none"/><path d="M24 10h10l-2 4h-6z" fill="#8b96a8"/><path d="M26 14h6l8 26H18z" fill="#f4d77a" opacity=".22"/><circle cx="29" cy="15" r="2" fill="#f4d77a"/><path d="M12 46h12" stroke="#8b96a8" stroke-width="3" stroke-linecap="round"/>',
      coffee: '<path d="M12 20h20v16a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" fill="#f2f4f7"/><path d="M32 24h3a4 4 0 0 1 0 8h-3" stroke="#f2f4f7" stroke-width="3" fill="none"/><path d="M12 26h20" stroke="#5aa0ff" stroke-width="3"/><path d="M18 15c-2-3 2-5 0-8M24 15c-2-3 2-5 0-8M30 15c-2-3 2-5 0-8" stroke="#8b96a8" stroke-width="1.8" stroke-linecap="round" fill="none"/>'
    },
    res: { // ink doodles in the margin of a notebook
      flask: '<g fill="none" stroke="#2b4a8b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5h10M21 5v12L10 38a4 4 0 0 0 3.5 6h21a4 4 0 0 0 3.5-6L27 17V5"/><path d="M14 31h20"/><circle cx="21" cy="37" r="1.5"/><circle cx="27" cy="35" r="1"/></g>',
      scope: '<g fill="none" stroke="#2b4a8b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 44h28M16 44v-5h16M24 39a12 12 0 0 0 8-20"/><path d="M18 6l8 3-5 13-8-3z"/><path d="M20 21l-2 6"/><path d="M28 30h6"/></g>',
      pencil: '<g fill="none" stroke="#2b4a8b" stroke-width="2" stroke-linejoin="round"><path d="M8 40l4-11 22-22 7 7-22 22z"/><path d="M12 29l7 7M30 11l7 7"/><path d="M8 40l3.5-1-2.5-2.5z" fill="#2b4a8b"/></g>',
      note: '<path d="M8 8h30v24l-8 8H8z" fill="#f6e27a"/><path d="M30 40v-8h8" fill="#e6cd55"/><path d="M13 16h20M13 22h20M13 28h12" stroke="#a08a2a" stroke-width="1.6" stroke-linecap="round"/>',
      ring: '<circle cx="24" cy="24" r="15" fill="none" stroke="#8a5a3c" stroke-width="3" opacity=".35"/><circle cx="25" cy="23" r="13" fill="none" stroke="#8a5a3c" stroke-width="1" opacity=".3"/>',
      plane: '<g fill="none" stroke="#2b4a8b" stroke-width="2" stroke-linejoin="round"><path d="M4 22l40-14-12 32-8-12z"/><path d="M24 28l20-20M24 28v10l5-6"/></g><path d="M2 36c6-2 8 4 14 2" stroke="#2b4a8b" stroke-width="1.4" stroke-dasharray="2 3" fill="none"/>'
    },
    mgr: {
      dish: '<path d="M8 14a20 20 0 0 0 26 26z" fill="#5b6b7a"/><path d="M21 27l9-9" stroke="#9aa7b4" stroke-width="2"/><circle cx="31" cy="17" r="2.5" fill="#e8a33a"/><path d="M20 38l-4 8h16l-4-8" fill="#3d4853"/><path d="M36 8a8 8 0 0 1 4 4M37 3a14 14 0 0 1 8 8" stroke="#3fd68a" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
      gauge: '<path d="M6 34a18 18 0 0 1 36 0" fill="none" stroke="#3d4853" stroke-width="6"/><path d="M6 34a18 18 0 0 1 22-17.5" fill="none" stroke="#3fd68a" stroke-width="6"/><path d="M24 34l9-11" stroke="#e8a33a" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="34" r="3" fill="#e8a33a"/>',
      radar: '<circle cx="24" cy="24" r="19" fill="none" stroke="#3fd68a" stroke-width="1.6" opacity=".6"/><circle cx="24" cy="24" r="11" fill="none" stroke="#3fd68a" stroke-width="1.2" opacity=".5"/><path d="M24 24V5a19 19 0 0 1 16 9z" fill="#3fd68a" opacity=".3"/><circle cx="31" cy="16" r="2" fill="#e8a33a"/><circle cx="16" cy="30" r="1.5" fill="#3fd68a"/>',
      rack: '<rect x="12" y="4" width="24" height="40" rx="2" fill="#3d4853"/><path d="M15 12h18M15 22h18M15 32h18" stroke="#2a323b" stroke-width="5"/><circle cx="30" cy="12" r="1.3" fill="#3fd68a"/><circle cx="30" cy="22" r="1.3" fill="#e8a33a"/><circle cx="30" cy="32" r="1.3" fill="#3fd68a"/>',
      tower: '<path d="M24 6L14 46M24 6l10 40M17 34h14M19 24h10M21 15h6" stroke="#5b6b7a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="24" cy="6" r="2.5" fill="#d64545"/><path d="M16 4a10 10 0 0 0 0 6M32 4a10 10 0 0 1 0 6" stroke="#3fd68a" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
    },
    arcade: {
      coin: '<circle cx="24" cy="24" r="16" fill="#f2c94c"/><circle cx="24" cy="24" r="11" fill="none" stroke="#d9a520" stroke-width="2.5"/><path d="M24 17v14" stroke="#d9a520" stroke-width="4" stroke-linecap="round"/>',
      star: '<path d="M24 5l5.6 12 13 1.4-9.7 8.8 2.7 12.8L24 33.6 12.4 40l2.7-12.8L5.4 18.4l13-1.4z" fill="#f2c94c" stroke="#d9a520" stroke-width="1.5" stroke-linejoin="round"/>',
      heart: '<path d="M10 12h8v4h4v-4h8v4h4v12h-4v4h-4v4h-4v4h-4v-4h-4v-4h-4v-4H6V16h4z" transform="translate(4 0)" fill="#e5484d"/><path d="M14 16h4v4h-4z" transform="translate(4 0)" fill="#fff" opacity=".7"/>',
      stick: '<rect x="8" y="32" width="32" height="10" rx="4" fill="#3a3550"/><path d="M24 32V16" stroke="#8a86a0" stroke-width="3"/><circle cx="24" cy="13" r="7" fill="#e5484d"/><circle cx="34" cy="37" r="2.5" fill="#f2c94c"/>',
      gem: '<path d="M14 8h20l8 10-18 24L6 18z" fill="#4fc3f7"/><path d="M6 18h36M14 8l4 10 6 24 6-24 4-10" stroke="#fff" stroke-width="1.4" opacity=".6" fill="none" stroke-linejoin="round"/>'
    }
  };

  // Small seeded random so the decor stays put between redraws.
  const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  /* Free spots on the map. rooms: [{x, y}] in px; trails: arrays of [x, y] points; bands: [{top, end}].
     Returns HTML for one absolutely placed layer. */
  ML.decor = (theme, W, H, rooms, trails, bands) => {
    const set = ART[theme] || ART.arcade, keys = Object.keys(set), size = 46, half = size / 2;
    const pts = trails.flat();
    // Clear of a room (wider below for its label), a trail point, and each world banner.
    const free = (x, y) => rooms.every(r => Math.abs(r.x - x) > 76 || y < r.y - 52 || y > r.y + 66) &&
      pts.every(([a, b]) => (a - x) ** 2 + (b - y) ** 2 > 34 * 34) &&
      bands.every(b => y < b.top - half || y > b.top + 108);
    const out = [], R = rng(7);
    bands.forEach((b, bi) => {
      const spots = [];
      for (let y = b.top + 130; y < b.end - half; y += 14) for (let x = half + 4; x < W - half - 4; x += 14) if (free(x, y)) spots.push([x, y]);
      // Shuffle, then keep spots far from each other; about one per 230 px of world height.
      for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
      const want = Math.max(2, Math.round((b.end - b.top) / 230)), mine = [];
      for (const s of spots) {
        if (mine.length >= want) break;
        if (out.concat(mine).every(o => (o[0] - s[0]) ** 2 + (o[1] - s[1]) ** 2 > 110 * 110)) mine.push(s);
      }
      mine.forEach((s, k) => out.push([s[0], s[1], keys[(bi * 2 + k) % keys.length], R() < .5]));
    });
    return `<div class="ar-decor" aria-hidden="true">${out.map(([x, y, k, flip]) =>
      `<svg class="dc dc-${k}" viewBox="0 0 48 48" style="left:${x - half}px;top:${y - half}px${flip && k !== 'lift' ? ';transform:scaleX(-1)' : ''}">${set[k]}</svg>`).join('')}</div>`;
  };
})();
