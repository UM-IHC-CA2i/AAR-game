/* Data conveyor: films ride two belts across the screen. Tap the bad ones off (cut off, name burned in,
   upside down, not a chest). Let the good ones through, collapsed lungs included. The belt speeds up.
   task: {secs, bad: share of bad films} */
ML.tasks.belt = {
  KINDS: [
    {o: {crop: true}, why: 'Cut off at the top: collapses often start there.'},
    {o: {phi: true}, why: 'A name was burned into the film. That is PHI and must come off.'},
    {o: {flip: true}, why: 'Upside down: fix the orientation before training.'},
    {o: {knee: true}, why: 'A knee film in a chest set teaches noise.'}
  ],
  GOOD: [{}, {air: 'r'}, {air: 'l', big: true}, {tube: 'l'}, {air: 'r', big: true}, {}],
  run(ctx) {
    const t = ctx.task, secs = t.secs || 40, badShare = t.bad || .45;
    let over = false, last = 0, next = .2, caught = 0, badN = 0, goodN = 0, goodOk = 0;
    const misses = [], live = [], laneX = [0, 0];
    const root = ML.kit.stage(ctx, `<div class="bt-field" id="bt-field"><i class="bt-lane a"></i><i class="bt-lane b"></i></div>
      <div class="ct-score"><span class="g">Pulled <b id="bt-c">0</b></span><span class="r">Slipped by <b id="bt-m">0</b></span></div>
      <p class="sw-why" id="bt-why" aria-live="polite">Tap films that should not be trained on. Collapsed lungs stay: they are what we need.</p>`);
    const field = ML.$('bt-field'), why = ML.$('bt-why');
    let slipped = 0;
    const spawn = s => {
      const bad = Math.random() < badShare, k = bad ? this.KINDS[Math.floor(Math.random() * this.KINDS.length)] : null;
      const el = document.createElement('button');
      el.className = 'bt-film'; el.innerHTML = ML.kit.film(bad ? k.o : this.GOOD[Math.floor(Math.random() * this.GOOD.length)]);
      // Use the lane with the most room behind its last film.
      const lane = laneX[0] === laneX[1] ? (Math.random() < .5 ? 0 : 1) : laneX[0] < laneX[1] ? 0 : 1;
      el.style.top = `calc(${lane ? 71 : 25}% - min(18%, 65px))`;
      field.appendChild(el);
      const f = {el, bad, k, lane, x: -0.3, v: .16 + s / secs * .2 + Math.random() * .03, gone: false};
      live.push(f);
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); if (f.gone || over) return; f.gone = true;
        if (bad) { caught++; ML.fx.play('coin'); el.classList.add('ok'); why.textContent = k.why; ML.$('bt-c').textContent = caught; }
        else { ML.fx.play('bump'); ML.fx.buzz(30); el.classList.add('no'); ML.kit.pop(root, 'That one was fine', 'r'); misses.push('A usable film was thrown out. Collapsed lungs and tubes are real cases, not errors.'); goodN++; }
        setTimeout(() => el.remove(), 250);
      });
    };
    const tick = now => {
      if (over || !ML.kit.alive(root)) return;
      const dt = last ? (now - last) / 1000 : 0, s = (now - t0) / 1000; last = now;
      // Wait while both lanes still have a film entering.
      if (s > next && Math.min(...laneX) < .95) { spawn(s); next = s + 1.15 - s / secs * .5; }
      laneX[0] = laneX[1] = 0;
      live.forEach(f => {
        if (f.gone) return;
        laneX[f.lane] = Math.max(laneX[f.lane], 1 - f.x);
        f.x += f.v * dt; f.el.style.transform = `translateX(${f.x * field.clientWidth}px)`;
        if (f.x > 1.05) {
          f.gone = true; f.el.remove();
          if (f.bad) { badN++; slipped++; ML.$('bt-m').textContent = slipped; misses.push('Slipped by: ' + f.k.why); ML.kit.pop(root, 'Slipped by', 'r'); }
          else { goodN++; goodOk++; }
        }
      });
      requestAnimationFrame(tick);
    };
    const t0 = performance.now();
    ML.kit.timer(root, secs, () => {
      over = true;
      live.forEach(f => { if (!f.gone && f.bad) badN++; });
      const total = caught + badN + goodN, right = caught + goodOk;
      ML.kit.result(ctx, {right, total: Math.max(total, 1), label: `${caught} bad films pulled, ${slipped} slipped by`, misses: ML.shuffle(misses)});
    });
    requestAnimationFrame(tick);
  }
};
