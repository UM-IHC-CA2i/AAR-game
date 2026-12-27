/* Track the band: keep the cutoff slider inside a green band that drifts for the task's seconds. */
ML.tasks.slider = {
  run(ctx) {
    const t = ctx.task, secs = t.secs || 12;
    let v = .5, inside = 0, total = 0, last = 0, started = false;
    const root = ML.kit.stage(ctx, `<p class="stg-ask">Target: <b>${ML.esc(ML.job() ? ML.job().goal : 'stay in the band')}</b></p>
      <div class="sl big" id="tc-sl"><div class="sl-track"><span class="tc-band" id="tc-band"></span></div><span class="sl-thumb" id="tc-th"></span></div>
      <div class="sl-ends"><span>Cutoff 0</span><b id="tc-pct">0% on target</b><span>1</span></div>
      <p class="sw-why">Grab the knob. The band starts moving in a moment.</p>`);
    const sl = ML.$('tc-sl'), band = ML.$('tc-band'), th = ML.$('tc-th');
    const set = e => { if (!ML.kit.alive(root)) return; const r = sl.getBoundingClientRect(); v = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); th.style.left = v * 100 + '%'; if (!started) start(); };
    sl.addEventListener('pointerdown', set);
    ML.kit.drag(sl, {move: (dx, dy, e) => set(e)});
    th.style.left = '50%'; band.style.left = '41%'; band.style.width = '18%';
    const start = () => {
      started = true; const t0 = performance.now(); last = t0;
      ML.kit.timer(root, secs, () => {
        const f = total ? inside / total : 0;
        ML.kit.result(ctx, {right: Math.round(f * 10), total: 10, label: `${Math.round(f * 100)}% of the time on target`, misses: f < .6 ? ['The band moves: follow it with small adjustments.'] : []});
      });
      const tick = now => {
        if (!ML.kit.alive(root)) return;
        const s = (now - t0) / 1000; if (s > secs) return;
        const c = .5 + .28 * Math.sin(s * .9) + .1 * Math.sin(s * 2.3 + 1), w = .18;
        band.style.left = (c - w / 2) * 100 + '%'; band.style.width = w * 100 + '%';
        const dt = now - last; last = now; total += dt;
        const ok = Math.abs(v - c) <= w / 2; if (ok) inside += dt;
        th.classList.toggle('ok', ok); ML.$('tc-pct').textContent = Math.round(inside / total * 100) + '% on target';
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    setTimeout(() => { if (!started && ML.kit.alive(root)) start(); }, 2500);
    ML.kit.info(secs + ' s');
  }
};
