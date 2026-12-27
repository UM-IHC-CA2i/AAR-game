/* Swipe: a stack of cards. Drag the top card left or right (or tap a side button).
   task: {sides: [left, right], items: [{img, q, text, ans: 0 left | 1 right, why}], n}. img and q are optional. */
ML.tasks.swipe = {
  run(ctx) {
    const t = ctx.task, S = t.sides, items = ML.pickN(t.items, Math.min(t.n || t.items.length, t.items.length));
    let i = 0, right = 0, streak = 0, busy = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<div class="sw-deck" id="sw-deck"></div><p class="sw-why" id="sw-why" aria-live="polite"></p>
      <div class="sw-sides"><button class="sw-btn l" data-act="swPick" data-arg="0"><span>&larr;</span>${ML.esc(S[0])}</button>
      <button class="sw-btn r" data-act="swPick" data-arg="1">${ML.esc(S[1])}<span>&rarr;</span></button></div>`);
    const deck = ML.$('sw-deck'), why = ML.$('sw-why');
    const card = (it, k) => `<div class="sw-card ${k ? 'under' : ''}">${it.img ? ML.ph(it.img) : ''}${it.q ? `<p class="sw-q">${ML.esc(it.q)}</p>` : ''}${it.text ? `<p class="sw-text">${ML.esc(it.text)}</p>` : ''}
      <span class="sw-stamp l">${ML.esc(S[0])}</span><span class="sw-stamp r">${ML.esc(S[1])}</span></div>`;

    const draw = () => {
      deck.innerHTML = items.slice(i, i + 2).map(card).reverse().join('');
      ML.kit.info(`${Math.min(i + 1, items.length)} / ${items.length}`);
      const top = deck.lastElementChild; if (!top) return;
      ML.kit.drag(top, {
        move: dx => { top.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; top.style.setProperty('--l', Math.max(0, -dx / 90)); top.style.setProperty('--r', Math.max(0, dx / 90)); },
        end: dx => { if (Math.abs(dx) > 70) pick(dx > 0 ? 1 : 0); else { top.style.transition = 'transform .25s'; top.style.transform = ''; top.style.setProperty('--l', 0); top.style.setProperty('--r', 0); } }
      });
    };

    const pick = side => {
      if (busy || i >= items.length) return;
      busy = true;
      const it = items[i], ok = side === it.ans, top = deck.lastElementChild;
      top.style.transition = 'transform .3s ease-in, opacity .3s';
      top.style.transform = `translateX(${side ? 140 : -140}%) rotate(${side ? 24 : -24}deg)`; top.style.opacity = 0;
      if (ok) { right++; streak++; ML.fx.play('coin'); ML.kit.pop(root, streak > 2 ? 'Streak ' + streak : 'Nice', 'g'); why.textContent = ''; }
      else { streak = 0; ML.fx.play('bump'); ML.fx.buzz(30); misses.push(it.why); ML.kit.pop(root, 'Missed', 'r'); why.textContent = it.why; }
      setTimeout(() => {
        if (!ML.kit.alive(root)) return;
        busy = false;
        if (++i >= items.length) return ML.kit.result(ctx, {right, total: items.length, misses});
        draw();
      }, ok ? 320 : 900);
    };
    ML.act.swPick = s => pick(+s);
    draw();
  }
};
