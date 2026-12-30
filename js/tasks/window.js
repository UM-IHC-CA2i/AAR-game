/* Window: drag on the film to change brightness (up/down) and contrast (left/right) until a hidden
   lung edge shows. Hold it in the sweet spot for a moment to lock it. 3 films, each with its own target.
   task: {rounds} */
ML.tasks.window = {
  run(ctx) {
    const N = ctx.task.rounds || 3;
    let round = 0, right = 0, b = .5, c = .5, tgt = [0, 0], held = 0, last = 0, locked = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="wn-film" id="wn-film"><div class="wn-img" id="wn-img">
        <svg viewBox="0 0 200 220" aria-hidden="true"><path class="wn-ribs" d="M30 60q70-30 140 0M26 90q74-30 148 0M24 120q76-30 152 0M26 150q74-30 148 0M32 180q68-26 136 0"/>
        <ellipse class="wn-lung" cx="58" cy="120" rx="36" ry="80"/><ellipse class="wn-lung" cx="142" cy="120" rx="36" ry="80"/>
        <path class="wn-edge" id="wn-edge" d="M118 52q-12 40-6 90q4 26 18 46"/><rect class="wn-heart" x="82" y="110" width="44" height="70" rx="22"/></svg></div>
        <span class="wn-axis y">brighter</span><span class="wn-axis x">more contrast</span><span class="wn-axis s">Stand-in drawing</span></div>
      <div class="wn-meter"><i id="wn-lock"></i></div>
      <p class="sw-why" id="wn-msg" aria-live="polite">Drag on the film. Find the hidden edge.</p>`);
    const film = ML.$('wn-film'), img = ML.$('wn-img'), edge = ML.$('wn-edge'), lock = ML.$('wn-lock'), msg = ML.$('wn-msg');
    const near = () => Math.hypot(b - tgt[0], c - tgt[1]);
    const paint = () => {
      img.style.filter = `brightness(${.35 + b * 1.3}) contrast(${.4 + c * 2})`;
      edge.style.opacity = Math.max(0, 1 - near() / .16);
    };
    const setup = () => {
      tgt = [.2 + Math.random() * .6, .2 + Math.random() * .6];
      do { b = Math.random(); c = Math.random(); } while (near() < .35);
      held = 0; locked = false; lock.style.transform = 'scaleX(0)'; paint();
      ML.kit.info(`Film ${round + 1} / ${N}`);
    };
    let sb = 0, sc = 0;
    ML.kit.drag(film, {
      start: () => { sb = b; sc = c; },
      move: (dx, dy) => { if (locked) return; c = Math.max(0, Math.min(1, sc + dx / film.clientWidth)); b = Math.max(0, Math.min(1, sb - dy / film.clientHeight)); paint(); }
    });
    // Holding inside the sweet spot fills the lock bar (about 0.8 s).
    const tick = now => {
      if (!ML.kit.alive(root) || round >= N) return;
      const dt = last ? (now - last) / 1000 : 0; last = now;
      if (!locked) {
        held = near() < .08 ? held + dt : Math.max(0, held - dt * 2);
        lock.style.transform = `scaleX(${Math.min(1, held / .8)})`;
        if (held >= .8) win();
      }
      requestAnimationFrame(tick);
    };
    const win = () => {
      locked = true; right++; ML.fx.play('coin'); ML.kit.pop(root, 'Edge found', 'g');
      msg.textContent = 'The right window shows the thin edge that the default view hid.';
      setTimeout(next, 900);
    };
    const next = () => { if (!ML.kit.alive(root)) return; if (++round >= N) return end(); setup(); };
    const end = () => { stop(); ML.kit.result(ctx, {right, total: N, misses}); };
    const stop = ML.kit.timer(root, ctx.task.secs || 30, () => {
      if (round >= N) return;
      round = N; misses.push('Out of time. A small edge hides in the wrong brightness and contrast.');
      ML.kit.result(ctx, {right, total: N, misses});
    });
    setup(); requestAnimationFrame(tick);
  }
};
