/* Catch: films fall; drag the tray to catch the good ones and dodge the bad ones.
   task: {good: [...], bad: [...], secs} */
ML.tasks.catch = {
  run(ctx) {
    const t = ctx.task, secs = t.secs || 20, drops = [];
    let tray = .5, caught = 0, bad = 0, goodN = 0, dodged = 0, badN = 0, next = 0, over = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="ct-field" id="ct-f"><span class="ct-tray" id="ct-tray">Batch</span></div>
      <div class="ct-score"><span class="g">Good <b id="ct-g">0</b></span><span class="r">Bad <b id="ct-b">0</b></span></div>`);
    const f = ML.$('ct-f'), trayEl = ML.$('ct-tray');
    const move = e => { const r = f.getBoundingClientRect(); tray = Math.max(.1, Math.min(.9, (e.clientX - r.left) / r.width)); trayEl.style.left = tray * 100 + '%'; };
    f.addEventListener('pointerdown', move); ML.kit.drag(f, {move: (dx, dy, e) => move(e)});
    trayEl.style.left = '50%';
    const t0 = performance.now(); let last = t0;
    ML.kit.timer(root, secs, () => {
      over = true;
      if (goodN - caught > 2) misses.push('Several good films slipped past.');
      if (bad) misses.push('Bad films in a batch teach the model noise.');
      ML.kit.result(ctx, {right: caught + dodged, total: goodN + badN, label: `${caught} of ${goodN} good caught, ${bad} bad caught`, misses});
    });
    const tick = now => {
      if (over || !ML.kit.alive(root)) return;
      const s = (now - t0) / 1000, dt = (now - last) / 1000; last = now;
      if (s > next) {
        const isBad = Math.random() < .38, list = isBad ? t.bad : t.good, el = document.createElement('span');
        el.className = 'ct-drop ' + (isBad ? 'bad' : 'good'); el.textContent = list[Math.floor(Math.random() * list.length)];
        const d = {x: .12 + Math.random() * .76, y: -.08, v: .38 + s / secs * .3, bad: isBad, el};
        el.style.left = d.x * 100 + '%'; f.appendChild(el); drops.push(d);
        next = s + .75 - s / secs * .25;
      }
      for (let k = drops.length - 1; k >= 0; k--) {
        const d = drops[k]; d.y += d.v * dt;
        d.el.style.transform = `translate(-50%, ${d.y * f.clientHeight}px)`;
        if (d.y > .86 && !d.done) {
          d.done = true;
          const hit = Math.abs(d.x - tray) < .16;
          if (d.bad) { badN++; if (hit) { bad++; ML.fx.play('bump'); ML.fx.buzz(30); ML.kit.pop(root, 'Junk!', 'r'); d.el.remove(); drops.splice(k, 1); continue; } dodged++; }
          else { goodN++; if (hit) { caught++; ML.fx.play('coin'); d.el.remove(); drops.splice(k, 1); continue; } }
        }
        if (d.y > 1.05) { d.el.remove(); drops.splice(k, 1); }
      }
      ML.$('ct-g').textContent = caught; ML.$('ct-b').textContent = bad;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    ML.kit.info(secs + ' s');
  }
};
