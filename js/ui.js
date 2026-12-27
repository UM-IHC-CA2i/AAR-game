/* Shared UI pieces: bottom sheet, toast, one-tap question, placeholders, header parts. */
const C = () => ML.content;
ML.job = () => C().jobs[ML.st.job];
ML.stopName = id => (ML.job() && ML.job().labels[id]) || C().stops[id].name;

/* ---------- bottom sheet ---------- */
ML.sheet = (html, region, cls = '') => {
  const sh = ML.$('sheet');
  sh.className = 'sheet' + (region != null ? ' z' + (region + 1) : '') + (cls ? ' ' + cls : '');
  sh.innerHTML = html;
  ML.$('ov').hidden = false;
  ML.$('ov').dataset.lock = '';
  sh.scrollTop = 0;
};
ML.closeSheet = () => { ML.$('ov').hidden = true; ML.$('sheet').innerHTML = ''; };
ML.act.close = () => ML.closeSheet();

ML.toast = text => {
  const d = document.createElement('div');
  d.className = 'toast'; d.textContent = text;
  document.querySelector('.phone').appendChild(d);
  setTimeout(() => d.remove(), 1600);
};

/* Labeled box for a missing image. Add each one to MEDIA.md. */
ML.ph = (label, tall) => `<div class="ph-img${tall ? ' tall' : ''}">Placeholder: ${ML.esc(label)}</div>`;
ML.tag = (text, cls = '') => `<span class="tag ${cls}">${ML.esc(text)}</span>`;
/* Room header: a tilted badge with the room's icon, a ribbon naming the room type, and the title. */
ML.head = (kind, ribbon, title) => `<div class="rh"><span class="rh-badge k-${kind}">${ML.icon(kind)}</span>` +
  `<div><span class="rh-rib">${ribbon}</span>${title ? `<h2>${ML.esc(title)}</h2>` : ''}</div></div>`;
/* Reward chips. list: [[text, 'g' gain | 'r' loss | 't' time | 'i' item]] */
const CHIP = {g: 'cache', r: 'cache', t: '', i: 'chest'};
ML.loot = list => `<div class="loot">${list.map(([v, c]) => `<span class="lt ${c}">${c === 't' ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 3h6"/></svg>' : CHIP[c] ? ML.icon(CHIP[c]) : ''}${ML.esc(v)}</span>`).join('')}</div>`;
ML.btn = (label, act, arg = '', cls = '', extra = '') => `<button class="btn ${cls}" data-act="${act}" data-arg="${ML.esc(arg)}" ${extra}>${label}</button>`;

/* ---------- one-tap question ----------
   Used by events and hazards.
   o: {kind, ribbon, warn, title, text, img, q, options (first is right), why, right, wrong (Compute), region, next, onDone(isRight)} */
let ask = null;
ML.ask = o => {
  ask = o;
  const order = ML.shuffle(o.options.map((_, i) => i));
  ML.sheet(
    ML.head(o.kind || 'event', o.ribbon || 'Event', o.title) +
    (o.warn ? `<p class="rh-warn">${o.warn}</p>` : '') +
    (o.text ? `<p>${ML.esc(o.text)}</p>` : '') +
    (o.img ? ML.ph(o.img) : '') +
    (o.q ? `<p><b>${ML.esc(o.q)}</b></p>` : '') +
    ML.loot([[ML.signed(o.right || 0) + ' good call', 'g']].concat(o.wrong ? [[o.wrong + ' bad call', 'r']] : [])) +
    `<div class="opts">${order.map(i => ML.btn(ML.esc(o.options[i]), 'answer', i, 'alt')).join('')}</div><div id="ask-after"></div>`,
    o.region, 'room');
  ML.$('ov').dataset.lock = '1'; // must answer; tapping outside does not close
};
ML.act.answer = (arg) => {
  if (!ask || ask.done) return;
  ask.done = true;
  const right = ask.isRight = +arg === 0, gain = right ? (ask.right || 0) : (ask.wrong || 0);
  if (gain) ML.addCompute(gain);
  right ? ML.fx.win() : ML.fx.lose();
  document.querySelectorAll('#sheet [data-act="answer"]').forEach(b => {
    b.disabled = true;
    if (+b.dataset.arg === 0) b.classList.add('right');
    else if (b.dataset.arg === arg) b.classList.add('wrong');
  });
  ML.$('ask-after').innerHTML =
    `<div class="note"><b>${right ? 'Good call.' : 'Not quite.'}</b> ${ML.esc(ask.why)}</div>` +
    (gain ? ML.loot([[ML.signed(gain) + ' Compute', gain > 0 ? 'g' : 'r']]) : '') +
    ML.btn(ask.next || 'Continue', 'askDone');
  ML.refreshBattery();
};
ML.act.askDone = () => { const o = ask; ask = null; o.onDone(o.isRight); };

/* ---------- header parts ---------- */
ML.battery = () => {
  const c = ML.st.c, pct = Math.min(100, c);
  return `<button class="bat ${c < 15 ? 'low' : ''}" data-act="computeInfo" aria-label="Compute: ${c}"><span class="cell"><i style="width:${pct}%"></i></span><span id="bat-n">${c}</span> Compute</button>`;
};
ML.refreshBattery = () => { const b = document.querySelector('.bat'); if (b) b.outerHTML = ML.battery(); };

/* Small branching route across the four regions. r = current region, or -1 on the home screen. */
ML.route = (r = -1, done = false) => {
  const X = [30, 110, 190, 270], Y = 36, R = C().regions;
  let s = `<svg class="route" viewBox="0 0 300 72" aria-hidden="true"><path class="ln" d="`;
  for (let i = 0; i < 3; i++) { const a = X[i], b = X[i + 1], m = (a + b) / 2; s += `M${a} ${Y}C${m} ${Y - 30} ${m} ${Y - 30} ${b} ${Y}M${a} ${Y}C${m} ${Y + 30} ${m} ${Y + 30} ${b} ${Y}`; }
  s += '"/>';
  if (r > 0) s += `<path class="lit" d="M${X[0]} ${Y}${X.slice(1, (done ? 3 : r) + 1).map(x => `L${x} ${Y}`).join('')}"/>`;
  [70, 150, 230].forEach(x => s += `<circle class="dot" cx="${x}" cy="${Y - 22}" r="3"/><circle class="dot" cx="${x}" cy="${Y + 22}" r="3"/>`);
  R.forEach((g, i) => {
    const c = r < 0 ? '' : (done || i < r) ? 'done' : i === r ? 'cur' : '';
    s += `<g class="z${i + 1}"><circle class="rn ${c}" cx="${X[i]}" cy="${Y}" r="12"/><text class="rnum" x="${X[i]}" y="${Y + 3.5}">${i + 1}</text><text x="${X[i]}" y="${Y + 29}">${g.short}</text></g>`;
  });
  if (r >= 0 && !done) s += `<path class="you" d="M${X[r] - 5} ${Y - 25}h10l-5 7z"/>`;
  return s + '</svg>';
};

/* One segment per build stop, colored by region. */
ML.strip = () => {
  const ids = Object.keys(C().stops), nx = ids.find(id => !ML.st.path.includes(id));
  return `<div class="strip">${ids.map(id => `<i class="z${C().stops[id].region + 1} ${ML.st.path.includes(id) ? 'on' : id === nx ? 'next' : ''}" title="${ML.esc(ML.stopName(id))}"></i>`).join('')}</div>`;
};
