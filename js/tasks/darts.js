/* Heatmap darts: tap where the model should look. Then its heatmap (where it actually looked) fades in.
   Judge it: right place, or a shortcut such as the chest tube or the side marker? 2 points per film.
   task: {rounds} */
ML.tasks.darts = {
  run(ctx) {
    const t = ctx.task, N = t.rounds || 5;
    // Some films are fine, some show a shortcut. Shuffled, at least two of each.
    const plan = ML.shuffle(['right', 'right', 'tube', 'marker', 'right', 'tube'].slice(0, N));
    let round = 0, right = 0, step = 0, o = null, kind = '', over = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="bx-film dt-film" id="dt-film"><div id="dt-img"></div><i class="dt-dart" id="dt-dart"></i><span class="wn-axis s">Stand-in drawing</span></div>
      <p class="sw-why" id="dt-msg" aria-live="polite"></p>
      <div class="sw-sides" id="dt-ask" hidden><button class="sw-btn" data-act="dtJudge" data-arg="cut">Shortcut</button><button class="sw-btn" data-act="dtJudge" data-arg="right">Right place</button></div>`);
    const film = ML.$('dt-film'), msg = ML.$('dt-msg'), dart = ML.$('dt-dart'), ask = ML.$('dt-ask');
    const geo = () => { const r = film.getBoundingClientRect(), s = Math.min(r.width / 200, r.height / 220); return {r, s, ox: (r.width - 200 * s) / 2, oy: (r.height - 220 * s) / 2}; };
    const setup = () => {
      kind = plan[round]; step = 0;
      const side = Math.random() < .5 ? 'l' : 'r', other = side === 'l' ? 'r' : 'l';
      o = {air: side, big: Math.random() < .5, tube: kind === 'tube' ? (Math.random() < .5 ? side : other) : null, faint: round > 2 ? .3 : 0};
      ML.$('dt-img').innerHTML = ML.kit.film(o);
      dart.style.opacity = 0; ask.hidden = true;
      msg.textContent = 'Tap the spot that shows the collapsed lung.';
      ML.kit.info(`Film ${round + 1} / ${N}`);
    };
    film.addEventListener('pointerdown', e => {
      if (step !== 0 || over) return;
      const g = geo(), x = (e.clientX - g.r.left - g.ox) / g.s, y = (e.clientY - g.r.top - g.oy) / g.s, a = ML.kit.air(o);
      Object.assign(dart.style, {left: e.clientX - g.r.left + 'px', top: e.clientY - g.r.top + 'px', opacity: 1});
      // A hit is inside the air pocket (a little slack), within the lung.
      const inside = ((x - a.cx) / (a.rx + 10)) ** 2 + ((y - a.cy) / (a.ry + 10)) ** 2 <= 1 && Math.abs(x - ML.kit.LUNG[o.air]) < 46;
      if (inside) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'On target', 'g'); }
      else { ML.fx.play('bump'); ML.kit.pop(root, 'Not quite', 'r'); misses.push('The finding is the dark pocket with no lung lines, bordered by a thin white edge.'); }
      step = 1;
      const heat = kind === 'right' ? {x: a.cx, y: a.cy, r: 36} : kind === 'tube' ? {x: o.tube === 'r' ? 172 : 28, y: 150, r: 34} : {x: 180, y: 22, r: 26};
      setTimeout(() => {
        if (!ML.kit.alive(root)) return;
        ML.$('dt-img').innerHTML = ML.kit.film(Object.assign({}, o, {heat}));
        msg.textContent = 'This is where the model looked (its heatmap). Did it look at the right place?';
        ask.hidden = false;
      }, 650);
    });
    ML.act.dtJudge = v => {
      if (step !== 1 || over) return; step = 2; ask.hidden = true;
      const ok = (v === 'right') === (kind === 'right');
      const m = kind === 'right' ? 'It looked at the air pocket itself. Good sign, though a heatmap is only a rough guide.'
        : kind === 'tube' ? 'It looked at the chest tube. Tubes go in after a collapse is found, so the model learned a shortcut.'
        : 'It looked at the side marker in the corner. Markers differ between hospitals, so this shortcut breaks at Hospital B.';
      msg.textContent = m;
      if (ok) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'Good call', 'g'); } else { ML.fx.play('bump'); ML.fx.buzz(30); ML.kit.pop(root, 'Missed it', 'r'); misses.push(m); }
      setTimeout(() => { if (!ML.kit.alive(root) || over) return; if (++round >= N) return end(); setup(); }, 1700);
    };
    const end = () => { over = true; stop(); ML.kit.result(ctx, {right, total: N * 2, misses}); };
    const stop = ML.kit.timer(root, t.secs || 50, () => { if (!over) { misses.push('Out of time.'); end(); } });
    setup();
  }
};
