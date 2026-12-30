/* Hallway run: films slide down three lanes; tap the left or right half to move the cart.
   task: {good, bad, good3, bad3: [[name, detail, why]], levels: [{target, speed, gap, secs}]}. Round 3 mixes in look-alikes. */
ML.tasks.hall = {
  run(ctx) {
    const t = ctx.task;
    ML.kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area, hits = [];
      let lane = 1, caught = 0, lives = 3, items = [], last = 0, raf, prev = 0;
      area.innerHTML = `<div class="rg-lanes"></div><div class="rg-cart" id="rg-cart"><svg viewBox="0 0 40 24"><path d="M4 4h30l-3 12H8z"/><circle cx="11" cy="20" r="3"/><circle cx="28" cy="20" r="3"/></svg></div>
        <div class="rg-zones"><div>&lsaquo; tap left</div><div>tap right &rsaquo;</div></div>`;
      const cart = api.$('#rg-cart'), H = area.clientHeight, cy = H - 52 - 48;
      const place = () => { cart.style.left = (1.66 + lane * 33.33) + '%'; };
      place();
      const st = () => api.status(`${caught}/${L.target} · lives ${lives}`);
      st();
      const tap = e => { const r = area.getBoundingClientRect(); lane = Math.max(0, Math.min(2, lane + ((e.clientX - r.left) < r.width / 2 ? -1 : 1))); place(); ML.fx.play('tap'); };
      area.addEventListener('pointerdown', tap);
      api.on(() => area.removeEventListener('pointerdown', tap));
      const spawn = () => {
        const good = Math.random() < .55, pool = n === 3 && Math.random() < .4 ? (good ? t.good3 : t.bad3) : (good ? t.good : t.bad);
        const it = pool[Math.floor(Math.random() * pool.length)], ln = Math.floor(Math.random() * 3);
        const e = ML.kit.h('div', 'rg-fall', `<b>${it[0]}</b>${it[1]}`);
        e.style.left = (1.66 + ln * 33.33) + '%';
        area.insertBefore(e, cart);
        items.push({e, ln, y: -60, good, it});
      };
      const loop = now => {
        if (!api.alive()) return;
        const dt = Math.min(50, now - (prev || now)) / 1000; prev = now;
        if (now - last > L.gap) { spawn(); last = now; }
        for (const o of items) {
          o.y += L.speed * dt; o.e.style.transform = `translateY(${o.y}px)`;
          if (!o.done && o.y + 40 > cy && o.y < cy + 30 && o.ln === lane) {
            o.done = true; o.e.remove();
            if (o.good) { caught++; ML.fx.play('coin'); ML.kit.pop(area, '+1', 'g'); if (o.it[2]) api.toast(o.it[2]); }
            else { lives--; hits.push(o.it); ML.fx.play('bump'); ML.fx.buzz(25); api.toast('Bad film: ' + o.it[2]); }
            st();
          }
          if (o.y > H) { o.done = true; o.e.remove(); }
        }
        items = items.filter(o => !o.done);
        if (caught >= L.target) return api.end(true, '<p>Cart full of usable films.</p>' + (hits.length ? '<p class="small">You also hit: ' + hits.map(x => x[0] + ' (' + x[1] + ')').join(', ') + '</p>' : ''));
        if (lives <= 0) return api.end(false, '<p>Three bad films went into the cart:</p>' + hits.map(x => `<p class="small"><b>${x[0]} ${x[1]}</b>: ${x[2]}</p>`).join(''), hits[0][2]);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      api.on(() => cancelAnimationFrame(raf));
      api.timer(L.secs || 40, () => api.end(false, `<p>Time ran out with ${caught} of ${L.target} good films.</p>`, 'Catch good films faster: tap early to line up the cart.'));
    });
  }
};
