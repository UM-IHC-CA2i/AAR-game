/* Draw the line: drag along the dashed line from the chest wall to the lung edge to measure the gap; or call "No pneumothorax".
   task: {cmPer: cm per film unit, levels: [{c, film, y (guide row), why}]}. A film without ptx means "No pneumothorax" is right. */
ML.tasks.measure = {
  run(ctx) {
    const t = ctx.task, kit = ML.kit, CM = t.cmPer || .35, TOL = 3.2;
    kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area;
      let a = null, b = null, done = false;
      // Expert gap on the guide row: the run of collapsed area from the wall to the lung edge.
      let gap = null;
      if (L.film.ptx) { const fn = kit.ptxFn(L.film.ptx); let lo = null, hi = null; for (let x = 0; x <= 100; x += .25) if (fn(x, L.y)) { if (lo == null) lo = x; hi = x; } gap = [lo, hi]; }
      area.innerHTML = `<div class="rg-scroll">${kit.chart(L.c)}<div class="rg-film measure" id="rg-fm" style="width:74%">${kit.cxr(L.film)}
        <svg viewBox="0 0 100 120" preserveAspectRatio="none" class="rg-mk" id="rg-ln"></svg></div><div class="rg-cap">Stand-in drawing. Drag along the dashed line.</div><p class="small" id="rg-msg" aria-live="polite"></p></div>`;
      const fm = api.$('#rg-fm'), ln = api.$('#rg-ln'), msg = api.$('#rg-msg');
      fm.style.touchAction = 'none';
      const cm = (p, q) => (Math.abs(q - p) * CM).toFixed(1);
      const draw = (extra = '') => {
        ln.innerHTML = `<path d="M8 ${L.y}H92" stroke="#ffd34d" stroke-width=".6" stroke-dasharray="2 1.5"/><text x="92" y="${L.y - 2}" font-size="4" fill="#ffd34d" text-anchor="end" font-family="monospace">measure here</text>` +
          (a != null && b != null ? `<path d="M${a} ${L.y}H${b}" stroke="#5fc8ff" stroke-width="1.4"/><circle cx="${a}" cy="${L.y}" r="1.4" fill="#5fc8ff"/><circle cx="${b}" cy="${L.y}" r="1.4" fill="#5fc8ff"/>
            <text x="${(a + b) / 2}" y="${L.y + 7}" font-size="4.6" fill="#5fc8ff" text-anchor="middle" font-family="monospace">${cm(a, b)} cm</text>` : '') + extra;
      };
      draw();
      fm.addEventListener('pointerdown', e => { if (done) return; try { fm.setPointerCapture(e.pointerId); } catch (er) {} a = b = kit.unitsAt(fm, e)[0]; draw(); });
      fm.addEventListener('pointermove', e => { if (done || a == null || !e.buttons) return; b = kit.unitsAt(fm, e)[0]; draw(); });
      const expert = () => gap ? `<path d="M${gap[0]} ${L.y + 2.5}H${gap[1]}" stroke="#4fe08f" stroke-width="1.2"/>` : '';
      const size = g => g >= 2 ? 'large (2 cm or more at this level)' : 'small (under 2 cm)';
      const finish = (win, html, why) => { done = true; api.foot([]); draw(expert()); setTimeout(() => api.end(win, html, why), 1100); };
      const check = () => {
        if (done) return;
        if (a == null || Math.abs(b - a) < 1) { msg.textContent = 'Drag a line first, or call it if there is no collapse.'; return; }
        if (!gap) return finish(false, `<p>There is no pneumothorax here, so there is nothing to measure.</p><p>${L.why}</p>`, L.why);
        const [p, q] = [Math.min(a, b), Math.max(a, b)], err = Math.max(Math.abs(p - gap[0]), Math.abs(q - gap[1]));
        const real = (gap[1] - gap[0]) * CM;
        finish(err <= TOL, `<p>You measured <b>${cm(p, q)} cm</b>. The expert line (green) is <b>${real.toFixed(1)} cm</b>: ${size(real)}.</p><p class="small">${L.why}</p>`,
          'Measure from the inner chest wall to the white lung edge, on the agreed level.');
      };
      const none = () => {
        if (done) return;
        if (gap) return finish(false, `<p>There is a collapse here. The green line shows the gap.</p><p class="small">${L.why}</p>`, 'Look for a thin white edge with no lung lines beyond it.');
        finish(true, `<p>Right: no pneumothorax.</p><p class="small">${L.why}</p>`);
      };
      api.foot([['No pneumothorax', none, true], ['Check', check]]);
      api.timer(L.secs || 40, check);
    });
  }
};
