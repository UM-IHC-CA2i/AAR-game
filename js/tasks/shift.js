/* Spot the shift (split screen): a Hospital A film on top, a Hospital B film below, each with the model's call.
   One of them is wrong. Tap it. Hospital B films are darker, bedside, and often have tubes.
   task: {rounds} */
ML.tasks.shift = {
  // Each case: what the film shows, what the model said, and why that is right or wrong.
  WRONG: [
    {o: {tube: 'r', dim: .7}, say: .91, home: 'No collapse, but a chest tube. Even at home the model flags tubes: a shortcut.', why: 'No collapse, but a chest tube. The model flagged the tube, a shortcut it learned at home.'},
    {o: {air: 'l', dim: .65}, say: .12, home: 'A collapse missed even at home. Not every error comes from a new hospital.', why: 'A collapse on a darker bedside film. The model never saw this scanner and missed it.'},
    {o: {air: 'r', faint: .4, dim: .7}, say: .18, home: 'A faint collapse missed at home. Small ones are hard everywhere.', why: 'A faint collapse on a new scanner. Darker films hid it from a model trained on bright ones.'},
    {o: {tube: 'l', dim: .75}, say: .86, home: 'Tube in, lung up. The model flags the tube even at home.', why: 'Tube in, lung up. The model reacts to the tube, not the lung.'}
  ],
  RIGHT: [
    {o: {air: 'r', big: true}, say: .94}, {o: {}, say: .06}, {o: {air: 'l'}, say: .88}, {o: {tube: 'r', air: 'r'}, say: .9}, {o: {}, say: .11}
  ],
  run(ctx) {
    const t = ctx.task, N = t.rounds || 6, wrong = ML.shuffle(this.WRONG.concat(this.WRONG)), ok = this.RIGHT;
    let round = 0, right = 0, busy = false, bad = 0, why = '';
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="sh-pair" id="sh-pair"></div><p class="sw-why" id="sh-msg" aria-live="polite">Tap the film the model got wrong.</p>`);
    const pane = (k, where, c) => `<button class="sh-pane" data-act="shTap" data-arg="${k}"><div class="sh-img">${ML.kit.film(Object.assign({label: where}, c.o))}</div>
      <span class="sh-say ${c.say >= .5 ? 'pos' : 'neg'}"><b>${c.say.toFixed(2)}</b>${c.say >= .5 ? 'Model: collapsed lung' : 'Model: normal'}</span></button>`;
    let cur = [];
    const setup = () => {
      // Usually the Hospital B film is the wrong one, but not always: a third of rounds the home film is.
      const w = wrong[round % wrong.length], r = ok[Math.floor(Math.random() * ok.length)];
      bad = Math.random() < .3 ? 0 : 1; why = bad ? w.why : w.home;
      cur = bad ? [r, w] : [Object.assign({}, w, {o: Object.assign({}, w.o, {dim: 1})}), Object.assign({}, r, {o: Object.assign({}, r.o, {dim: .7})})];
      ML.$('sh-pair').innerHTML = pane(0, 'HOSPITAL A', cur[0]) + pane(1, 'HOSPITAL B', cur[1]);
      ML.$('sh-msg').textContent = 'Tap the film the model got wrong.'; busy = false;
      ML.kit.info(`Pair ${round + 1} / ${N}`);
    };
    ML.act.shTap = k => {
      if (busy) return; busy = true; k = +k;
      const panes = [...ML.$('sh-pair').children], good = k === bad;
      panes[bad].classList.add('wrongcall'); if (!good) panes[k].classList.add('picked');
      ML.$('sh-msg').textContent = why;
      if (good) { right++; ML.fx.play('coin'); ML.kit.pop(root, 'Found it', 'g'); } else { ML.fx.play('bump'); ML.fx.buzz(30); ML.kit.pop(root, 'Other one', 'r'); misses.push(why); }
      setTimeout(() => { if (!ML.kit.alive(root) || over) return; if (++round >= N) return end(); setup(); }, 1900);
    };
    let over = false;
    const end = () => { over = true; stop(); ML.kit.result(ctx, {right, total: N, misses}); };
    const stop = ML.kit.timer(root, t.secs || 60, () => { if (!over) { misses.push('Out of time.'); end(); } });
    setup();
  }
};
