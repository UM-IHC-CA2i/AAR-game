/* Memory match: flip two cards at a time and find the pairs (same front). 5 wrong flips allowed.
   task: {cards: [[front, back], ...], hideFront: a card with a back shows only the back (word / meaning pairs)} */
ML.tasks.match = {
  lives: 5,
  run(ctx) {
    const t = ctx.task, cards = ML.shuffle(t.cards.map((c, k) => ({front: c[0], back: c[1], k}))), pairs = t.cards.length / 2;
    let open = [], found = 0, lives = this.lives, busy = false, over = false;
    const root = ML.kit.stage(ctx, `<div class="mt-grid">${cards.map((c, k) => `<button class="mt-card" data-act="mtFlip" data-arg="${k}" aria-label="Card ${k + 1}">
      <span class="mt-in"><span class="mt-back" aria-hidden="true">?</span><span class="mt-face">${t.hideFront && c.back ? '' : `<b>${ML.esc(c.front)}</b>`}<small>${ML.esc(c.back)}</small></span></span></button>`).join('')}</div>
      <p class="mt-lives" id="mt-l"></p>`);
    const els = [...root.querySelectorAll('.mt-card')];
    const info = () => { ML.kit.info(`${found} / ${pairs} pairs`); ML.$('mt-l').innerHTML = 'Wrong flips left: ' + '<i></i>'.repeat(lives); };
    const end = () => {
      if (over) return; over = true;
      setTimeout(() => ML.kit.alive(root) && ML.kit.result(ctx, {right: found, total: pairs, label: `${found} of ${pairs} pairs`, misses: found < pairs ? [t.missWhy || 'Same ID means same patient, even when the date or age differs.'] : []}), 600);
    };
    ML.kit.timer(root, t.secs || 30, end);
    ML.act.mtFlip = k => {
      const c = cards[k], el = els[k];
      if (busy || over || c.done || open.includes(k)) return;
      el.classList.add('up'); open.push(k); ML.fx.play('tap');
      if (open.length < 2) return;
      const [a, b] = open.map(j => cards[j]);
      if (a.front === b.front) {
        a.done = b.done = true; found++; open.forEach(j => els[j].classList.add('done')); open = [];
        ML.fx.play('coin'); ML.kit.pop(root, 'Same patient', 'g'); info();
        if (found === pairs) end();
      } else {
        busy = true; lives--; ML.fx.play('bump'); info();
        setTimeout(() => { open.forEach(j => els[j].classList.remove('up')); open = []; busy = false; if (lives <= 0) end(); }, 750);
      }
    };
    info();
  }
};
