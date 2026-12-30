/* Night shift dash: walk a floor plan and see patients sickest first; supply carts send you back.
   Tap anywhere: the token steps one square toward the tap. task: {floor: [rows], levels: [{pts: {room: chart}, order, carts: [[from, to]], why, tick}]} */
ML.tasks.dash = {
  run(ctx) {
    const t = ctx.task, MAP = t.floor, R = MAP.length, C = MAP[0].length;
    ML.kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area, seen = [];
      let pos;
      area.innerHTML = `<div class="rg-scroll rg-dash"><div class="rg-pcards" id="rg-pcs"></div><div class="rg-grid" id="rg-gr"></div></div>`;
      const pcs = api.$('#rg-pcs'), gr = api.$('#rg-gr');
      const cards = () => { pcs.innerHTML = Object.keys(L.pts).map(k => ML.kit.chart({...L.pts[k], who: `Room ${k} · ${L.pts[k].who}`}, seen.includes(+k) ? 'done' : '')).join(''); };
      cards();
      const cw = Math.min(34, Math.floor((area.clientWidth - 28) / C) - 2);
      gr.style.gridTemplateColumns = `repeat(${C},${cw}px)`;
      const cells = [];
      MAP.forEach((row, r) => [...row].forEach((ch, c) => {
        const e = ML.kit.h('div', 'rg-cell');
        if (ch === '#') e.classList.add('w');
        if (/\d/.test(ch) && L.pts[ch]) { e.classList.add('room'); e.textContent = ch; }
        if (ch === 'S') { pos = [r, c]; e.textContent = 'S'; e.classList.add('start'); }
        gr.appendChild(e); cells.push(e);
      }));
      const start = pos.slice();
      const tok = ML.kit.h('div', 'rg-tok');
      tok.style.width = tok.style.height = (cw - 6) + 'px';
      gr.appendChild(tok);
      const put = (el, [r, c]) => { el.style.left = (c * (cw + 2) + 3) + 'px'; el.style.top = (r * (cw + 2) + 3) + 'px'; };
      put(tok, pos);
      const carts = L.carts.map(([a, b]) => { const e = ML.kit.h('div', 'rg-tok cart'); e.style.width = e.style.height = (cw - 6) + 'px'; gr.appendChild(e); return {e, a, b, p: a.slice(), d: 1}; });
      carts.forEach(k => put(k.e, k.p));
      const st = () => api.status(`seen ${seen.length}/${L.order.length}`);
      st();
      const bump = () => {
        if (carts.some(k => k.p[0] === pos[0] && k.p[1] === pos[1])) { pos = start.slice(); put(tok, pos); ML.fx.play('bump'); ML.fx.buzz(30); api.toast('Bumped by a supply cart. Back to the reading room.'); }
      };
      const iv = setInterval(() => {
        carts.forEach(k => { const i = k.a[0] === k.b[0] ? 1 : 0; k.p[i] += k.d; if (k.p[i] >= Math.max(k.a[i], k.b[i]) || k.p[i] <= Math.min(k.a[i], k.b[i])) k.d *= -1; put(k.e, k.p); });
        bump();
      }, L.tick || 450);
      api.on(() => clearInterval(iv));
      const tap = e => {
        const r = gr.getBoundingClientRect(), tx = e.clientX - r.left - (pos[1] * (cw + 2) + cw / 2), ty = e.clientY - r.top - (pos[0] * (cw + 2) + cw / 2);
        if (Math.abs(tx) < 4 && Math.abs(ty) < 4) return;
        const d = Math.abs(tx) > Math.abs(ty) ? [0, Math.sign(tx)] : [Math.sign(ty), 0], np = [pos[0] + d[0], pos[1] + d[1]];
        const ch = MAP[np[0]] && MAP[np[0]][np[1]];
        if (!ch || ch === '#' || (/\d/.test(ch) && !L.pts[ch])) return;
        pos = np; put(tok, pos); ML.fx.play('tap'); bump();
        if (L.pts[ch] && !seen.includes(+ch)) {
          const want = L.order[seen.length];
          if (+ch !== want) return api.end(false, `<p>You saw Room ${ch} before Room ${want}.</p><p>${L.why}</p>`, L.why);
          seen.push(+ch); cells[np[0] * C + np[1]].classList.add('seen'); cards(); st(); ML.fx.play('coin');
          if (seen.length === L.order.length) api.end(true, `<p>Right order: ${L.order.map(x => 'Room ' + x).join(', ')}.</p><p>${L.why}</p>`);
        }
      };
      area.addEventListener('pointerdown', tap);
      api.on(() => area.removeEventListener('pointerdown', tap));
      api.timer(L.secs || 50, () => api.end(false, `<p>Time ran out.</p><p>${L.why}</p>`, L.why));
    });
  }
};
