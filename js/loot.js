/* Loot rooms: chests, mystery rooms and the vendor, plus power-ups.
   Power-ups change Compute and setbacks only. They never change how well the model really works. */
(() => {
  const finish = (...a) => ML.finishRoom(...a);
  const roll = list => { let r = Math.random() * list.reduce((s, x) => s + x.w, 0); return list.find(x => (r -= x.w) < 0) || list[0]; };

  ML.powerups = {
    shield: {name: 'Shield', about: 'Blocks one hazard setback: no lost Compute, no step back.', price: 14},
    retry: {name: 'Retry', about: 'Replay one lost mini-game. The loss does not count.', price: 10},
    double: {name: 'Double', about: 'Your next mini-game win pays twice the Compute.', price: 8}
  };
  const give = k => { ML.st.inv[k]++; ML.save(); };

  /* What a chest can hold (w = weight). */
  const CHEST = [
    {w: 3, c: 12}, {w: 2, c: 20}, {w: 1, c: 30},
    {w: 2, p: 'shield'}, {w: 2, p: 'retry'}, {w: 2, p: 'double'}
  ];
  const prize = it => it.c
    ? {icon: 'cache', title: '+' + it.c + ' Compute', text: 'Spare graphics cards (GPUs, the chips that train models fast).', apply: () => ML.addCompute(it.c)}
    : {icon: it.p, title: ML.powerups[it.p].name, text: ML.powerups[it.p].about, apply: () => give(it.p)};

  /* Chest art: body, lid that swings open, and a lock plate. */
  const chestArt = `<svg class="chest-art" viewBox="0 0 120 100" aria-hidden="true">
    <ellipse class="sh" cx="60" cy="92" rx="44" ry="6"/>
    <rect class="body" x="14" y="44" width="92" height="44" rx="6"/><path class="band" d="M14 58h92M50 44v44M70 44v44"/>
    <g class="lid"><path class="body" d="M14 46V36a22 22 0 0 1 22-22h48a22 22 0 0 1 22 22v10z"/><path class="band" d="M50 15v31M70 15v31"/></g>
    <rect class="lock" x="52" y="40" width="16" height="16" rx="3"/></svg>`;

  /* ---------- chest: tap three times to open ---------- */
  ML.rooms.chest = n => {
    const need = 3; let taps = 0;
    ML.sheet(ML.head('chest', 'Treasure', 'Supply chest') +
      `<p class="rc-blurb">Someone left a chest of spare parts. Tap it ${need} times to break the lock.</p>
      <button class="chest" id="chest" aria-label="Tap the chest">${chestArt}<span class="chest-n" id="chest-n">${need}</span></button><div id="chest-out"></div>`, n.region, 'room');
    ML.$('ov').dataset.lock = '1';
    const btn = ML.$('chest');
    btn.onclick = () => {
      if (taps >= need) return;
      taps++; btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
      ML.$('chest-n').textContent = need - taps || '';
      ML.fx.play(taps < need ? 'bump' : 'open'); ML.fx.buzz(15);
      if (taps < need) return;
      const p = prize(roll(CHEST)); p.apply();
      btn.classList.add('open'); ML.kit.burst(btn);
      ML.$('chest-out').innerHTML = `<div class="prize">${ML.icon(p.icon)}<div><b>${ML.esc(p.title)}</b><small>${ML.esc(p.text)}</small></div></div>` + ML.btn('Take it', 'lootDone', n.id, 'go');
    };
  };
  ML.act.lootDone = id => finish(ML.map.nodes[id], 0, null);

  /* ---------- mystery: flip the card to see what is behind the door ---------- */
  const MYSTERY = [
    {w: 3, kind: 'chest'},
    {w: 2, kind: 'gain', c: 8, title: 'Forgotten server', text: 'A server nobody switched off. You borrow its spare time.'},
    {w: 2, kind: 'gain', c: 6, title: 'Helpful resident', text: 'A resident re-checks a stack of labels for you over lunch.'},
    {w: 2, kind: 'loss', c: -5, title: 'Coffee on the keyboard', text: 'Someone spilled coffee on the training machine. Repairs cost Compute.'},
    {w: 1, kind: 'loss', c: -4, title: 'Surprise update', text: 'The hospital computers restart for an update in the middle of your run.'},
    {w: 2, kind: 'power'}
  ];
  ML.rooms.mystery = n => {
    ML.sheet(ML.head('mystery', 'Mystery', 'Unmarked door') +
      `<p class="rc-blurb">Could be treasure, could be trouble. Tap the card to find out.</p>
      <button class="myst" id="myst" aria-label="Flip the card"><span class="myst-in"><span class="myst-back">?</span><span class="myst-face" id="myst-face"></span></span></button>
      <div id="myst-out"></div>`, n.region, 'room');
    ML.$('ov').dataset.lock = '1';
    const btn = ML.$('myst');
    btn.onclick = () => {
      if (btn.classList.contains('up')) return;
      const o = roll(MYSTERY);
      if (o.kind === 'chest') { ML.fx.play('open'); return setTimeout(() => ML.rooms.chest(n), 150); }
      let face, out;
      if (o.kind === 'power') {
        const k = ML.shuffle(Object.keys(ML.powerups))[0]; give(k);
        face = `${ML.icon(k)}<b>${ML.powerups[k].name}</b>`;
        out = `<p>${ML.esc(ML.powerups[k].about)}</p>`;
      } else {
        ML.addCompute(o.c);
        face = `${ML.icon(o.kind === 'gain' ? 'cache' : 'hazard')}<b>${ML.esc(o.title)}</b>`;
        out = `<p>${ML.esc(o.text)}</p>` + ML.loot([[ML.signed(o.c) + ' Compute', o.c > 0 ? 'g' : 'r']]);
      }
      ML.$('myst-face').innerHTML = face; btn.classList.add('up', o.kind === 'loss' ? 'bad' : 'good');
      o.kind === 'loss' ? ML.fx.lose() : ML.fx.win();
      ML.$('myst-out').innerHTML = out + ML.btn('Continue', 'lootDone', n.id, 'go');
    };
  };

  /* ---------- vendor: spend Compute on power-ups ---------- */
  ML.rooms.shop = n => {
    const c = ML.st.c;
    ML.sheet(ML.head('shop', 'Vendor', 'Parts cart') +
      `<p class="rc-blurb">A vendor rolls by with spare parts. Power-ups change your Compute and setbacks, never how well your model works.</p>
      <div class="shop-list">${Object.entries(ML.powerups).map(([k, p]) => `<div class="shop-item">${ML.icon(k)}<div><b>${p.name}</b><small>${p.about}</small><em>You have ${ML.st.inv[k]}</em></div>
        <button class="shop-buy" data-act="buy" data-arg="${n.id}:${k}" ${c < p.price ? 'disabled' : ''}>${p.price}</button></div>`).join('')}</div>
      <p class="small">You have <b>${c}</b> Compute.</p>` + ML.btn('Leave the cart', 'lootDone', n.id, 'go'), n.region, 'room');
  };
  ML.act.buy = arg => {
    const [id, k] = arg.split(':'), p = ML.powerups[k];
    if (!ML.canAfford(p.price)) return;
    ML.addCompute(-p.price); give(k); ML.fx.play('coin'); ML.toast(p.name + ' added');
    ML.rooms.shop(ML.map.nodes[id]);
  };

  /* Power-up chips for the map header. */
  ML.invChips = () => {
    const inv = ML.st.inv, ks = Object.keys(ML.powerups).filter(k => inv[k]);
    return ks.length ? `<div class="inv" aria-label="Power-ups">${ks.map(k => `<button class="inv-c" data-act="invInfo" data-arg="${k}" title="${ML.powerups[k].name}">${ML.icon(k)}<b>${inv[k]}</b></button>`).join('')}</div>` : '';
  };
  ML.act.invInfo = k => ML.sheet(ML.head(k, 'Power-up', ML.powerups[k].name) + `<p>${ML.powerups[k].about}</p><p class="small">You have ${ML.st.inv[k]}. It is used for you when it applies.</p>` + ML.btn('Close', 'close', '', 'alt center'), null, 'room');
})();
