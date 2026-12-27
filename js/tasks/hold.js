/* Hold: press and hold to run training passes; let go inside the green zone. 3 rounds. */
ML.tasks.hold = {
  rounds: 3,
  run(ctx) {
    let round = 0, right = 0, t0 = 0, f = 0, holding = false, zone = [0, 0];
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="hd-gauge"><div class="hd-zone" id="hd-zone"><span>just right</span></div><i class="hd-fill" id="hd-fill"></i>
      <span class="hd-l">few passes</span><span class="hd-r">many passes</span></div>
      <p class="hd-n"><b id="hd-n">0</b> passes</p><p class="sw-why" id="hd-msg" aria-live="polite"></p>
      <button class="hd-btn" id="hd-btn"><span>Hold</span></button>`);
    const fill = ML.$('hd-fill'), btn = ML.$('hd-btn'), msg = ML.$('hd-msg'), num = ML.$('hd-n');
    const setup = () => {
      const a = .42 + Math.random() * .3; zone = [a, a + .16];
      const z = ML.$('hd-zone'); z.style.left = a * 100 + '%'; z.style.width = '16%';
      f = 0; fill.style.transform = 'scaleX(0)'; num.textContent = 0;
      ML.kit.info(`Round ${round + 1} / ${this.rounds}`);
    };
    // Speeds up as you hold: about 1.8 s to fill.
    const tick = now => {
      if (!holding || !ML.kit.alive(root)) return;
      const s = (now - t0) / 1000; f = Math.min(1, .25 * s + .22 * s * s);
      fill.style.transform = `scaleX(${f})`; num.textContent = Math.round(f * 100);
      if (f >= 1) release(); else requestAnimationFrame(tick);
    };
    const press = e => { if (holding || round >= this.rounds) return; e.preventDefault(); holding = true; t0 = performance.now(); btn.classList.add('on'); msg.textContent = ''; requestAnimationFrame(tick); };
    const release = () => {
      if (!holding) return; holding = false; btn.classList.remove('on');
      const ok = f >= zone[0] && f <= zone[1];
      if (ok) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'Just right', 'g'); msg.textContent = 'Learned the pattern without memorizing.'; }
      else { const m = f < zone[0] ? 'Too few passes: it barely learned.' : 'Too many passes: it memorized the training films.'; misses.push(m); msg.textContent = m; ML.fx.play('bump'); ML.kit.pop(root, f < zone[0] ? 'Too short' : 'Too long', 'r'); }
      round++;
      setTimeout(() => { if (!ML.kit.alive(root)) return; round < this.rounds ? setup() : ML.kit.result(ctx, {right, total: this.rounds, misses}); }, 1100);
    };
    btn.addEventListener('pointerdown', press);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => btn.addEventListener(k, release));
    btn.addEventListener('contextmenu', e => e.preventDefault());
    setup();
  }
};
