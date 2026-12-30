/* Alerts: alerts pop up in a 2x3 grid, each with the model score and one clue.
   Tap the real ones before they fade; let the false alarms go. Tapping a false alarm costs a point.
   task: {secs, items: [{text, score, real, why}]} */
ML.tasks.alerts = {
  run(ctx) {
    const t = ctx.task, secs = t.secs || 20;
    let over = false, next = .3, hits = 0, realN = 0, falseTaps = 0, falseN = 0;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="al-grid" id="al-grid">${'<div class="al-bay"></div>'.repeat(t.bays || 8)}</div>
      <div class="ct-score"><span class="g">Caught <b id="al-h">0</b></span><span class="r">False pages <b id="al-f">0</b></span></div>`);
    const bays = [...ML.$('al-grid').children];
    const spawn = s => {
      const free = bays.filter(b => !b.firstChild); if (!free.length) return;
      const bay = free[Math.floor(Math.random() * free.length)], it = t.items[Math.floor(Math.random() * t.items.length)];
      const el = document.createElement('button'); el.className = 'al-card';
      el.innerHTML = `<b>${it.score.toFixed(2)}</b><span>${ML.esc(it.text)}</span><i class="al-life"></i>`;
      const life = 2.4 - s / secs * .8; el.style.setProperty('--life', life + 's');
      bay.appendChild(el);
      let gone = false;
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); if (gone || over) return; gone = true;
        if (it.real) { hits++; ML.fx.play('coin'); el.classList.add('ok'); }
        else { falseTaps++; ML.fx.play('bump'); ML.fx.buzz(30); el.classList.add('no'); misses.push(it.why); }
        setTimeout(() => el.remove(), 220);
      });
      setTimeout(() => {
        if (gone) return; gone = true;
        if (it.real) { realN++; misses.push('Missed: ' + it.why); el.classList.add('miss'); ML.kit.pop(root, 'Missed', 'r'); } else falseN++;
        setTimeout(() => el.remove(), 220);
      }, life * 1000);
    };
    const t0 = performance.now();
    const tick = now => {
      if (over || !ML.kit.alive(root)) return;
      const s = (now - t0) / 1000;
      if (s > next) { spawn(s); next = s + .9 - s / secs * .35; }
      ML.$('al-h').textContent = hits; ML.$('al-f').textContent = falseTaps;
      requestAnimationFrame(tick);
    };
    ML.kit.timer(root, secs, () => {
      over = true;
      const realSeen = hits + realN, falseSeen = falseTaps + falseN;
      const right = hits + falseN, total = realSeen + falseSeen;
      ML.kit.result(ctx, {right, total: Math.max(total, 1), label: `${hits} of ${realSeen} real alerts caught, ${falseTaps} false pages`, misses});
    });
    requestAnimationFrame(tick);
  }
};
