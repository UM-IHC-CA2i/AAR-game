/* Loss valley ski: step downhill on the loss curve; left half = small step, right half = big step.
   task: {levels: [{min, width, start, zone, taps, dip}]}. dip: x of a false bottom (round 3). */
ML.tasks.ski = {
  run(ctx) {
    const t = ctx.task;
    ML.kit.rounds(ctx, (n, api) => {
      const L = t.levels[n - 1], area = api.area, trail = [L.start];
      const f = x => .08 + .8 * ((x - L.min) / L.width) ** 2 - (L.dip ? .15 * Math.exp(-(((x - L.dip) / 4) ** 2)) : 0);
      let x = L.start, left = L.taps;
      const ys = []; for (let i = 0; i <= 100; i++) ys.push(f(i));
      const mx = Math.max(...ys), mn = Math.min(...ys), Y = v => 6 + (mx - v) / (mx - mn) * 46;
      area.innerHTML = `<div class="rg-scroll rg-ski"><p class="small">Up-down: the loss (error). Left-right: the model's settings. Your skier starts high.</p>
        <svg viewBox="0 0 100 60" id="rg-sk"></svg>
        <div class="rg-tapz"><div><b>Small step</b><span>tap left half</span></div><div><b>Big step</b><span>tap right half</span></div></div><p class="small" id="rg-msg" aria-live="polite"></p></div>`;
      const sk = api.$('#rg-sk'), msg = api.$('#rg-msg');
      let path = 'M0 ' + Y(ys[0]); for (let i = 1; i <= 100; i++) path += ` L${i} ${Y(ys[i]).toFixed(2)}`;
      const draw = () => {
        sk.innerHTML = `<rect x="${L.min - L.zone}" y="0" width="${L.zone * 2}" height="60" fill="var(--good)" opacity=".18"/><path d="${path}" fill="none" stroke="var(--ink)" stroke-width=".8"/>
          <path d="M${L.min} ${Y(f(L.min)) - 1} v-8 l5 2 l-5 2" fill="var(--good)" stroke="var(--good)" stroke-width=".5"/>` +
          trail.map((p, i) => `<circle cx="${p}" cy="${Y(f(p))}" r=".9" fill="var(--ink-2)" opacity="${.3 + .7 * i / trail.length}"/>`).join('') +
          `<circle cx="${x}" cy="${Y(f(x)) - 2.2}" r="2.2" fill="var(--z)"/>`;
        api.status(`steps left ${left}`);
      };
      draw();
      const tap = e => {
        const r = area.getBoundingClientRect(), big = (e.clientX - r.left) > r.width / 2, sl = f(x + .2) - f(x - .2);
        x = Math.max(0, Math.min(100, x + (sl > 0 ? -1 : 1) * (big ? 16 : 3))); left--; trail.push(x); draw(); ML.fx.play('tap');
        if (Math.abs(x - L.min) <= L.zone) return api.end(true, `<p>Bottom reached with ${left} steps to spare.</p>`);
        const bounced = trail.length > 2 && Math.sign(trail.at(-1) - trail.at(-2)) !== Math.sign(trail.at(-2) - trail.at(-3));
        const inDip = L.dip && Math.abs(x - L.dip) < 5;
        msg.textContent = bounced ? 'Overshot: you went past the bottom and bounced back.' : inDip ? 'This dip is not the real bottom. Small steps keep you here.' : '';
        if (left <= 0) api.end(false, inDip ? '<p>Stuck in the false bottom. A big step would have jumped out of it.</p>' : '<p>Out of steps before the bottom. Try big steps first, then small ones to land.</p>',
          inDip ? 'Small steps can get stuck in a false bottom.' : 'Big steps first, small steps to land.');
      };
      area.addEventListener('pointerdown', tap);
      api.on(() => area.removeEventListener('pointerdown', tap));
    });
  }
};
