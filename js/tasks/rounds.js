/* Three-round games: shared engine, patient chart and the newer stand-in film.
   A mechanic calls ML.kit.rounds(ctx, (n, api) => {...}) and plays round n (1-3) inside api.area.
   api: area, $(sel), on(cleanup), timer(secs, onEnd), toast(text), status(text), foot([[label, fn, ghost]]), end(won, html, missText).
   Round banner -> play -> round result -> next round. Losing a round ends the game; stars = rounds cleared.
   Round data lives in the task's `levels` (js/content/tasks.js); round titles in `steps`. */
(() => {
  const kit = ML.kit;
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  kit.h = h;

  /* ---------- patient chart: {who, where, hx, v: [[label, value, abnormal]], ai} ---------- */
  kit.chart = (c, cls = '') => `<div class="rg-chart ${cls}"><div class="who">${c.who} <span>${c.where || ''}</span></div>${c.hx ? `<div class="hx">${c.hx}</div>` : ''}` +
    (c.v || []).map(([k, v, ab]) => `<span class="v ${ab ? 'ab' : ''}">${k} ${v}</span>`).join('') +
    (c.ai != null ? `<div><span class="ai">AI: pneumothorax ${c.ai}</span></div>` : '') + `</div>`;
  const TERMS = {
    spo2: 'SpO2 = oxygen level in the blood (normal 95-100%).', hr: 'HR = heart rate (normal 60-100 per minute).', rr: 'RR = breaths per minute (normal 12-20).',
    bp: 'BP = blood pressure (low if the top number is under 90).', wbc: 'WBC = white blood cell count, rises with infection (normal 4-11).',
    bnp: 'BNP = a blood marker of heart strain (normal under 100).', ai: 'AI score = how sure the model is, from 0 to 1.',
    ptx: 'Pneumothorax = air between the lung and the chest wall, so the lung partly collapses.',
    carina: 'Carina = where the windpipe splits into the two main airways.'};
  kit.terms = ks => `<div class="rg-terms">${ks.map(k => TERMS[k]).join('<br>')}</div>`;

  /* ---------- stand-in film (SVG, 100 x 120 units; the patient's right is on the image left) ----------
     o: {ptx: {lung: 'R'|'L', kind: 'large'|'med'|'apex'}, tube, pace, leads, marker, logo, name, ap, cut, fluid, patch, fold,
         ett: tip y (breathing tube), ng: 'stomach'|'lung' (feeding tube), cvc: tip y (central line), flipX, invert} */
  const LUNG = {R: {cx: 32, cy: 60, rx: 14, ry: 33}, L: {cx: 68, cy: 62, rx: 13, ry: 31}};
  const inE = (g, x, y) => ((x - g.cx) / g.rx) ** 2 + ((y - g.cy) / g.ry) ** 2 < 1;
  kit.ptxFn = p => {
    const g = LUNG[p.lung], half = y => g.rx * Math.sqrt(Math.max(0, 1 - ((y - g.cy) / g.ry) ** 2));
    if (p.kind === 'apex') { const cut = g.cy - g.ry + 13; return (x, y) => inE(g, x, y) && y < cut + 3 * ((x - g.cx) / g.rx) ** 2; }
    const d = p.kind === 'large' ? g.rx * .95 : g.rx * .45;
    return p.lung === 'R' ? (x, y) => inE(g, x, y) && x < g.cx - half(y) + d : (x, y) => inE(g, x, y) && x > g.cx + half(y) - d;
  };
  const polyCache = {};
  const polyOf = p => {
    const key = p.lung + p.kind; if (polyCache[key]) return polyCache[key];
    const fn = kit.ptxFn(p), L = [], R = [];
    for (let y = 0; y <= 120; y += .5) { let a = null, b = null; for (let x = 0; x <= 100; x += .25) if (fn(x, y)) { if (a == null) a = x; b = x; } if (a != null) { L.push([a, y]); R.push([b, y]); } }
    return (polyCache[key] = L.concat(R.reverse()).map(q => q.map(n => n.toFixed(2)).join(',')).join(' '));
  };
  // Devices: tips sit where the games score them (js/tasks/lines.js).
  kit.DEV = {
    // Past the carina (y 40) the breathing tube slips into the right main airway (image left).
    ett: y => `<path d="M50 0 V${Math.min(y, 40)}${y > 40 ? ` L${50 - (y - 40) * .75} ${y}` : ''}" stroke="#f2f2f2" stroke-width="1.6" fill="none"/>`,
    ng: w => w === 'lung' ? `<path d="M52 0 V30 Q52 40 56 46 Q64 58 70 74" stroke="#f2f2f2" stroke-width="1" fill="none"/>`
      : `<path d="M52 0 V30 Q52 60 54 86 Q58 98 66 100" stroke="#f2f2f2" stroke-width="1" fill="none"/>`,
    cvc: y => `<path d="M14 18 Q34 22 44 26 Q47 28 47 ${y}" stroke="#f2f2f2" stroke-width="1.1" fill="none"/>`
  };
  kit.TIP = {ett: o => [o.ett > 40 ? 50 - (o.ett - 40) * .75 : 50, o.ett], ng: o => o.ng === 'lung' ? [70, 74] : [66, 100], cvc: o => [47, o.cvc]};
  let fid = 0;
  kit.cxr = (o = {}) => {
    const id = 'rf' + (fid++);
    let s = `<svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true"${o.invert ? ' style="filter:invert(1)"' : ''}>`;
    s += `<defs><clipPath id="${id}"><ellipse cx="32" cy="60" rx="14" ry="33"/><ellipse cx="68" cy="62" rx="13" ry="31"/></clipPath></defs>`;
    s += `<g${o.flipX ? ' transform="translate(100 0) scale(-1 1)"' : ''}>`;
    s += `<rect width="100" height="120" fill="#060606"/><path d="M2 120 L4 40 Q8 18 34 14 L42 6 L58 6 L66 14 Q92 18 96 40 L98 120Z" fill="#5d5d5d"/>`;
    s += `<ellipse cx="32" cy="60" rx="14" ry="33" fill="#252525"/><ellipse cx="68" cy="62" rx="13" ry="31" fill="#252525"/>`;
    s += `<g clip-path="url(#${id})" stroke="#575757" stroke-width=".7" fill="none">`;
    for (let i = 0; i < 9; i++) { const a = -1.3 + i * .33; s += `<path d="M40 64 q${(-12 * Math.cos(a)).toFixed(1)} ${(-14 * Math.sin(a)).toFixed(1)} ${(-24 * Math.cos(a)).toFixed(1)} ${(-30 * Math.sin(a)).toFixed(1)}"/><path d="M60 66 q${(12 * Math.cos(a)).toFixed(1)} ${(-14 * Math.sin(a)).toFixed(1)} ${(24 * Math.cos(a)).toFixed(1)} ${(-30 * Math.sin(a)).toFixed(1)}"/>`; }
    s += `</g><g stroke="#7a7a7a" stroke-width="1" fill="none" opacity=".55">`;
    for (let y = 30; y <= 92; y += 9) s += `<path d="M48 ${y} Q30 ${y - 8} 16 ${y + 6}"/><path d="M52 ${y} Q70 ${y - 8} 84 ${y + 6}"/>`;
    s += `</g><rect x="47" y="10" width="6" height="110" fill="#777" opacity=".55"/><path d="M48 24 L20 20 M52 24 L80 20" stroke="#8a8a8a" stroke-width="2"/>`;
    // windpipe and the carina (split) at y 40
    s += `<path d="M48.5 4 V40 L42 50 M51.5 4 V40 L58 50" stroke="#1c1c1c" stroke-width="2" fill="none" opacity=".8"/>`;
    s += `<ellipse cx="57" cy="82" rx="15" ry="15" fill="#8d8d8d"/><path d="M14 96 Q32 90 48 98 M52 98 Q70 90 86 96" stroke="#9a9a9a" stroke-width="1" fill="none"/>`;
    if (o.ptx) s += `<polygon points="${polyOf(o.ptx)}" fill="#050505" stroke="#d8d8d8" stroke-width=".45"/>`;
    if (o.tube) s += `<path d="M6 104 Q16 90 18 70 T24 36" stroke="#f0f0f0" stroke-width="1.5" fill="none"/>`;
    if (o.pace) s += `<rect x="70" y="22" width="9" height="6" rx="2" fill="#eee"/><path d="M72 28 Q64 50 60 76" stroke="#eee" stroke-width=".8" fill="none"/>`;
    if (o.leads) s += `<g fill="#e5e5e5"><circle cx="26" cy="24" r="2.2"/><circle cx="74" cy="24" r="2.2"/><circle cx="72" cy="104" r="2.2"/></g>`;
    if (o.ett != null) s += kit.DEV.ett(o.ett);
    if (o.ng) s += kit.DEV.ng(o.ng);
    if (o.cvc != null) s += kit.DEV.cvc(o.cvc);
    if (o.fluid) s += `<path d="M18 80 Q32 72 46 82 L46 92 Q32 96 18 90Z" fill="#9a9a9a"/>`;
    if (o.patch) s += `<g fill="#8a8a8a" opacity=".7"><circle cx="28" cy="74" r="5"/><circle cx="34" cy="80" r="4"/><circle cx="24" cy="82" r="4"/></g>`;
    if (o.fold) s += `<path d="M14 28 Q30 56 22 98" stroke="#bdbdbd" stroke-width=".7" fill="none"/>`;
    s += `</g>`;
    if (o.marker) s += `<text x="58" y="12" font-size="5.5" font-family="monospace" fill="#fff">PORTABLE</text>`;
    if (o.logo) s += `<text x="5" y="116" font-size="4.2" font-family="monospace" fill="#fff">NORTHBAY ICU</text>`;
    if (o.name) s += `<text x="5" y="7" font-size="4.2" font-family="monospace" fill="#fff">${o.name === true ? 'DOE, JANE 04/12/1961' : o.name}</text>`;
    if (o.ap) s += `<text x="84" y="116" font-size="6" font-family="monospace" fill="#fff">AP</text>`;
    if (o.cut) s += `<rect width="100" height="38" fill="#000"/>`;
    s += `<text x="6" y="${o.name ? 17 : 16}" font-size="8" font-family="monospace" font-weight="bold" fill="#fff">${o.flipX ? '' : 'R'}</text>`;
    return s + `</svg>`;
  };
  kit.filmBox = (o, w, extra = '') => `<div class="rg-film" style="width:${w || '100%'}" ${extra}>${kit.cxr(o)}</div>`;
  // Pointer position in film units (100 x 120).
  kit.unitsAt = (el, e) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 120]; };

  /* ---------- the round engine ---------- */
  kit.rounds = (ctx, play) => {
    const t = ctx.task, steps = t.steps || ['Round 1', 'Round 2', 'Round 3'];
    const root = kit.stage(ctx, `<div class="rg-area" id="rg-area"></div><div class="rg-foot" id="rg-foot"></div>`);
    const area = ML.$('rg-area'), foot = ML.$('rg-foot');
    let offs = [], won = 0, over = 0, n = 0, stopT = null;
    const misses = [];
    const clean = () => { offs.forEach(f => { try { f(); } catch (e) {} }); offs = []; if (stopT) { stopT(); stopT = null; } };
    kit.onEnd(clean);
    const api = {
      area,
      $: sel => area.querySelector(sel),
      on: f => offs.push(f),
      alive: () => kit.alive(area),
      status: text => kit.info(`R${n}/3${text ? ' · ' + text : ''}`),
      timer: (secs, onEnd) => { if (stopT) stopT(); stopT = kit.timer(root, secs, () => { stopT = null; onEnd(); }); },
      toast: (text, ms = 1600) => { const e = h('div', 'rg-toast', text); area.appendChild(e); const k = setTimeout(() => e.remove(), ms); offs.push(() => clearTimeout(k)); },
      foot: btns => {
        foot.innerHTML = '';
        btns.forEach(([label, fn, ghost]) => { const b = h('button', 'btn ' + (ghost ? 'alt' : 'go'), label); b.onclick = fn; foot.appendChild(b); });
      },
      end: (win, html, missText) => {
        if (over === n || !kit.alive(area)) return;
        over = n; clean();
        if (win) { won = n; ML.fx.play('coin'); kit.burst(area, 16); } else { ML.fx.play('bump'); ML.fx.buzz(30); if (missText) misses.push(missText); }
        const bar = ML.$('stg-time'); if (bar) bar.style.transform = 'scaleX(1)';
        area.innerHTML = `<div class="rg-scroll rg-res"><div class="eb">Round ${n} of 3</div><h2 class="${win ? 'ok' : 'no'}">${win ? 'Round cleared' : 'Round missed'}</h2><div>${html || ''}</div></div>`;
        if (win && n < 3) api.foot([['Round ' + (n + 1), () => round(n + 1)]]);
        else api.foot([['See results', finish]]);
      }
    };
    const round = k => {
      clean(); n = k; api.foot([]); api.status('');
      area.innerHTML = `<div class="rg-banner"><div class="eb">Round ${k} of 3</div><b>${ML.esc(steps[k - 1])}</b></div>`;
      const tm = setTimeout(() => { if (!kit.alive(area)) return; area.innerHTML = ''; play(k, api); }, 1100);
      offs.push(() => clearTimeout(tm));
    };
    const finish = () => { clean(); kit.result(ctx, {right: won, total: 3, stars: won, label: `${won} of 3 rounds cleared`, misses}); };
    round(1);
    return api;
  };
})();
