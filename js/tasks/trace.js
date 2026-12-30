/* Trace: draw along the lung edge with one finger to make a label mask (an outline the model learns from).
   Score = how much of the edge you covered, minus ink that strays off it. 3 films.
   task: {rounds} */
ML.tasks.trace = {
  paths: ['M70 30q-30 60-14 130q8 30 30 44', 'M140 26q34 40 26 100q-6 44-40 70', 'M60 40q50-20 90 10q20 30 4 60'],
  run(ctx) {
    const N = ctx.task.rounds || 3, P = ML.pickN(this.paths, N);
    let round = 0, right = 0, pts = [], ink = [], drawing = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="tr-film" id="tr-film"><svg viewBox="0 0 200 220" id="tr-svg">
        <rect width="200" height="220" class="tr-bg"/><path class="tr-guide" id="tr-guide"/><polyline class="tr-ink" id="tr-ink"/></svg><span class="wn-axis s">Stand-in drawing</span></div>
      <div class="tr-bar"><span>Covered <b id="tr-cov">0%</b></span><span>Off the edge <b id="tr-off">0%</b></span></div>
      <p class="sw-why" id="tr-msg" aria-live="polite">Trace the faint line in one stroke.</p>`);
    const svg = ML.$('tr-svg'), guide = ML.$('tr-guide'), inkEl = ML.$('tr-ink'), msg = ML.$('tr-msg');
    // Screen point to drawing units; the matrix handles the letterboxing when the film is scaled to fit.
    const toSvg = e => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
    const setup = () => {
      guide.setAttribute('d', P[round]); inkEl.setAttribute('points', ''); ink = [];
      const L = guide.getTotalLength(); pts = [];
      for (let k = 0; k <= 40; k++) { const p = guide.getPointAtLength(L * k / 40); pts.push([p.x, p.y]); }
      ML.$('tr-cov').textContent = '0%'; ML.$('tr-off').textContent = '0%';
      ML.kit.info(`Film ${round + 1} / ${N}`);
    };
    const score = () => {
      const hit = pts.filter(p => ink.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 12)).length / pts.length;
      const off = ink.length ? ink.filter(q => !pts.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 14)).length / ink.length : 0;
      return [hit, off];
    };
    svg.style.touchAction = 'none';
    svg.addEventListener('pointerdown', e => { if (drawing || round >= N) return; drawing = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} ink = [toSvg(e)]; });
    svg.addEventListener('pointermove', e => {
      if (!drawing) return; ink.push(toSvg(e));
      inkEl.setAttribute('points', ink.map(p => p.join(',')).join(' '));
      const [h, o] = score(); ML.$('tr-cov').textContent = Math.round(h * 100) + '%'; ML.$('tr-off').textContent = Math.round(o * 100) + '%';
    });
    const up = () => {
      if (!drawing) return; drawing = false;
      const [h, o] = score(), ok = h >= .7 && o <= .3;
      if (ok) { right++; ML.fx.play('coin'); ML.kit.pop(root, h > .9 ? 'Clean mask' : 'Good mask', 'g'); msg.textContent = 'A tight outline tells the model exactly where the finding is.'; }
      else { const m = h < .7 ? 'Part of the edge was left out of the mask.' : 'The mask spilled onto normal lung.'; misses.push(m); msg.textContent = m; ML.fx.play('bump'); ML.kit.pop(root, 'Sloppy', 'r'); }
      round++;
      setTimeout(() => { if (!ML.kit.alive(root)) return; round < N ? setup() : (stop(), ML.kit.result(ctx, {right, total: N, misses})); }, 1000);
    };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    const stop = ML.kit.timer(root, ctx.task.secs || 30, () => { if (round < N) { round = N; misses.push('Out of time.'); ML.kit.result(ctx, {right, total: N, misses}); } });
    setup();
  }
};
