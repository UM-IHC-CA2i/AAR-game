/* Drag to bins: drag each card into the right box (or tap a box to send the card there).
   task: {bins: [...], items: [{text, sub, bin, why}], n} */
ML.tasks.drag = {
  run(ctx) {
    const t = ctx.task, items = ML.pickN(t.items, Math.min(t.n || t.items.length, t.items.length));
    let i = 0, right = 0, busy = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="dg-slot" id="dg-slot"></div><p class="sw-why" id="dg-why" aria-live="polite"></p>
      <div class="dg-bins n${t.bins.length}">${t.bins.map((b, k) => `<button class="dg-bin" data-act="dgBin" data-arg="${k}"><b>${ML.esc(b)}</b><small id="dg-c${k}">0</small></button>`).join('')}</div>`);
    const slot = ML.$('dg-slot'), bins = [...root.querySelectorAll('.dg-bin')];
    const binAt = (x, y) => bins.findIndex(b => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    const draw = () => {
      const it = items[i];
      slot.innerHTML = `<div class="dg-card"><b>${ML.esc(it.text)}</b>${it.sub ? `<small>${ML.esc(it.sub)}</small>` : ''}<span class="dg-grip" aria-hidden="true"></span></div>`;
      ML.kit.info(`${i + 1} / ${items.length}`);
      const c = slot.firstElementChild;
      ML.kit.drag(c, {
        start: () => c.classList.add('lift'),
        move: (dx, dy, e) => { c.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 30}deg)`; const k = binAt(e.clientX, e.clientY); bins.forEach((b, j) => b.classList.toggle('hover', j === k)); },
        end: (dx, dy, e) => { c.classList.remove('lift'); bins.forEach(b => b.classList.remove('hover')); const k = binAt(e.clientX, e.clientY); if (k >= 0) drop(k); else { c.style.transition = 'transform .25s'; c.style.transform = ''; } }
      });
    };
    const drop = k => {
      if (busy) return; busy = true;
      const it = items[i], ok = k === it.bin, b = bins[k], c = slot.firstElementChild;
      if (c) { c.style.transition = 'transform .2s, opacity .2s'; c.style.opacity = 0; c.style.transform += ' scale(.6)'; }
      b.classList.add(ok ? 'yes' : 'no'); setTimeout(() => b.classList.remove('yes', 'no'), 500);
      if (ok) { right++; ML.$('dg-c' + k).textContent = +ML.$('dg-c' + k).textContent + 1; ML.fx.play('coin'); ML.kit.pop(root, 'Nice', 'g'); ML.$('dg-why').textContent = ''; }
      else { misses.push(it.why); ML.fx.play('bump'); ML.fx.buzz(30); ML.kit.pop(root, 'That goes in ' + t.bins[it.bin], 'r'); ML.$('dg-why').textContent = it.why; }
      setTimeout(() => { if (!ML.kit.alive(root)) return; busy = false; if (++i >= items.length) return ML.kit.result(ctx, {right, total: items.length, misses}); draw(); }, ok ? 300 : 1000);
    };
    ML.act.dgBin = k => drop(+k);
    draw();
  }
};
