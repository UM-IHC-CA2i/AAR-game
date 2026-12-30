/* Order: tap the cards in the right order (1, 2, 3...). Tap a numbered card to take it and the ones after it back.
   Check scores each card in its right place. Several sets per round.
   task: {sets: [{q, items: [{text, sub, tag}], why}]}  items are listed in the right order; the screen shuffles them. */
ML.tasks.order = {
  run(ctx) {
    const t = ctx.task, sets = t.sets.slice(0, t.n || t.sets.length);
    let s = 0, right = 0, total = 0, picked = [], cards = [], checked = false;
    const misses = [];
    const root = ML.kit.stage(ctx, `<p class="stg-ask" id="or-q"></p><div class="or-list" id="or-list"></div>
      <p class="sw-why" id="or-why" aria-live="polite"></p>${ML.btn('Check order', 'orCheck', '', 'go')}`);
    const list = ML.$('or-list'), btn = root.querySelector('.btn:last-child');
    const draw = () => {
      list.innerHTML = cards.map((c, k) => {
        const p = picked.indexOf(k);
        return `<button class="or-card ${p >= 0 ? 'on' : ''}" data-act="orTap" data-arg="${k}"><span class="or-n">${p >= 0 ? p + 1 : ''}</span>
          <span class="or-t"><b>${ML.esc(c.text)}</b>${c.sub ? `<small>${ML.esc(c.sub)}</small>` : ''}</span>${c.tag ? `<em class="or-tag">${ML.esc(c.tag)}</em>` : ''}</button>`;
      }).join('');
      btn.disabled = picked.length < cards.length;
    };
    const setup = () => {
      const set = sets[s]; checked = false; picked = [];
      cards = ML.shuffle(set.items.map((it, k) => Object.assign({rank: k}, it)));
      ML.$('or-q').textContent = set.q; ML.$('or-why').textContent = '';
      btn.textContent = 'Check order';
      ML.kit.info(`Set ${s + 1} / ${sets.length}`); draw();
    };
    ML.act.orTap = k => {
      if (checked) return; k = +k;
      const p = picked.indexOf(k);
      if (p >= 0) picked = picked.slice(0, p); else picked.push(k);
      ML.fx.play('tap'); draw();
    };
    ML.act.orCheck = () => {
      if (checked) { if (++s >= sets.length) return ML.kit.result(ctx, {right, total, misses}); return setup(); }
      checked = true;
      const els = [...list.children]; let ok = 0;
      picked.forEach((k, pos) => { const good = cards[k].rank === pos; ok += good; els[k].classList.add(good ? 'yes' : 'no'); els[k].querySelector('.or-n').textContent = good ? pos + 1 : `${pos + 1} → ${cards[k].rank + 1}`; });
      right += ok; total += cards.length;
      const set = sets[s];
      if (ok === cards.length) { ML.fx.play('coin'); ML.kit.pop(root, 'All in order', 'g'); } else { ML.fx.play('bump'); ML.kit.pop(root, `${ok} of ${cards.length} placed`, 'r'); misses.push(set.why); }
      ML.$('or-why').textContent = set.why;
      btn.textContent = s + 1 < sets.length ? 'Next set' : 'Finish'; btn.disabled = false;
    };
    setup();
  }
};
