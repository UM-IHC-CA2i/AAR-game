/* Builds the map graph from content/map.js and draws it. */
(() => {
  const C = ML.content, rows = [], nodes = {};
  const count = {}, next = (key, n) => { count[key] = (count[key] || 0) + 1; return (count[key] - 1) % n; };
  // Room pool for a region, three-round games (steps) alternating with the rest so both kinds show up early.
  // In a region with clean: true tasks, those only show up after its 'stop:clean' (the cleaning stretch), the rest only before it.
  const pool = (r, quick, after) => {
    let all = C.tasks.filter(t => t.region === r && !t.boss && (t.type === 'quick') === quick);
    if (!quick && all.some(t => t.clean)) { const part = all.filter(t => !!t.clean === after); if (part.length) all = part; }
    const a = all.filter(t => t.steps), b = all.filter(t => !t.steps), out = [];
    while (a.length || b.length) { if (a.length) out.push(a.shift()); if (b.length) out.push(b.shift()); }
    return out;
  };

  // Fill a room with its content: task, event or hazard.
  let cleaned = false;
  const fill = (n, r) => {
    if (n.kind === 'task' || n.kind === 'quick') { const p = pool(r, n.kind === 'quick', cleaned), key = 't' + r + n.kind + cleaned; n.task = p[next(key, p.length)]; }
    if (n.kind === 'event') n.item = C.events[r][next('e' + r, C.events[r].length)];
    if (n.kind === 'hazard') n.item = C.hazards[r][next('h' + r, C.hazards[r].length)];
    return n;
  };

  // Rewards (chest, mystery, Compute cache, vendor): at most one per row, never in two rows back to back, rewardCap per region.
  const REWARD = ['chest', 'mystery', 'cache', 'shop'], cap = C.rewardCap || 3, got = {};
  let r = 0, lastReward = false;
  C.plan.forEach((p, i) => {
    let list;
    if (typeof p === 'string' && p.startsWith('stop:')) {
      const id = p.slice(5); r = C.stops[id].region; if (id === 'clean') cleaned = true; else if (r > 0) cleaned = false;
      list = [{id, kind: 'stop', x: .5}];
    } else if (typeof p === 'string' && p.startsWith('game:')) {
      // Region boss game on the main route: everyone plays it.
      list = [{id: 'g' + i, kind: 'task', x: .5, main: true, boss: true, task: C.tasks.find(t => t.id === p.slice(5))}];
    } else if (p === 'hazard') {
      list = [fill({id: 'h' + i, kind: 'hazard', x: .5, main: true}, r)];
    } else {
      const xs = p === 4 ? [.12, .37, .63, .88] : p === 3 ? [.18, .5, .82] : [.3, .7];
      const used = [];
      list = xs.map((x, j) => {
        const id = 'n' + i + '_' + j, k = ML.hash(id), mix = C.roomMix[r];
        // Only mini-games may repeat within a row (no two chests or vendors side by side).
        let a = next('k' + r, mix.length) + (k % 2), kind = mix[a % mix.length];
        for (let t = 0; t < mix.length && kind !== 'task' && used.includes(kind); t++) kind = mix[++a % mix.length];
        if (REWARD.includes(kind) && (lastReward || used.some(u => REWARD.includes(u)) || (got[r] || 0) >= cap)) kind = 'task';
        if (REWARD.includes(kind)) got[r] = (got[r] || 0) + 1;
        used.push(kind);
        return fill({id, kind, x: x + ((k % 7) - 3) / 100}, r);
      });
    }
    lastReward = list.some(n => REWARD.includes(n.kind));
    list.forEach(n => { n.row = i; n.region = r; nodes[n.id] = n; });
    rows.push({region: r, nodes: list});
  });

  // A saved run from an older map layout starts over (node ids follow the row plan).
  const sig = C.plan.join() + '|' + (C.mapVer || '');
  if ((ML.st.planSig && ML.st.planSig !== sig) || ML.st.path.some(id => !nodes[id])) ML.reset(true);
  if (ML.st.planSig !== sig) { ML.st.planSig = sig; ML.save(); }

  const single = n => n.kind === 'stop' || n.main;
  const kids = n => (rows[n.row + 1] ? rows[n.row + 1].nodes : []).filter(m => single(n) || single(m) || Math.abs(m.x - n.x) < .42);
  const cur = () => ML.st.path.length;

  ML.map = {
    rows, nodes, kids,
    done: () => cur() >= rows.length,
    region: () => rows[Math.min(cur(), rows.length - 1)].region,
    avail: () => {
      if (cur() >= rows.length) return [];
      const last = ML.st.path[cur() - 1];
      return (last ? kids(nodes[last]) : rows[0].nodes).map(n => n.id);
    },
    // Move to a node (after its room is finished).
    advance: id => { ML.st.path.push(id); ML.save(); },
    // Failed hazard: step back one row so the player picks again (stops are never undone).
    back: () => { const p = ML.st.path, last = p[p.length - 1]; if (last && nodes[last].kind !== 'stop') p.pop(); ML.save(); }
  };

  /* ---------- drawing ---------- */
  const HEAD = 46, ROW = 72, STOPROW = 62;
  const ICON = {
    task: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    quick: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    event: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    cache: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M7 10v4M11 10v4"/>',
    hazard: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>',
    chest: '<path d="M3 10h18v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 10V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2M10 10v3h4v-3"/>',
    mystery: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    shop: '<path d="M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v7h14v-7M10 20v-4h4v4"/>',
    stop: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    // power-ups (inventory, not map rooms)
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    retry: '<path d="M4 4v6h6"/><path d="M20 12a8 8 0 0 1-14 5.3M4.5 10A8 8 0 0 1 20 12"/>',
    double: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/><path d="M19 3v4M17 5h4"/>'
  };
  ML.map.ICON = ICON;
  ML.map.KIND = {task: 'Mini-game', quick: 'Speed round', event: 'Event', cache: 'Compute', hazard: 'Hazard', chest: 'Chest', mystery: 'Mystery', shop: 'Vendor'};
  ML.map.ROOMS = Object.keys(ML.map.KIND);
  // The job theme's icon (js/content/icons.js) when it has one, else the base icon.
  ML.icon = k => `<svg viewBox="0 0 24 24">${((ML.content.icons || {})[ML.theme()] || {})[k] || ICON[k]}</svg>`;

  const layout = () => {
    let y = 0; const Y = [], T = [];
    rows.forEach((row, i) => {
      if (!i || row.region !== rows[i - 1].region) { y += i ? 22 : 8; T[row.region] = y; y += HEAD; }
      const h = row.nodes[0].kind === 'stop' ? STOPROW : ROW;
      Y.push(y + 24); y += h;
    });
    return {Y, T, H: y + 40};
  };

  const label = n => n.kind === 'task' || n.kind === 'quick' ? n.task.name : n.kind === 'hazard' || n.kind === 'event' ? n.item.title : ML.map.KIND[n.kind];

  ML.map.draw = () => {
    const {Y, T, H} = layout(), av = ML.map.avail(), path = ML.st.path, R = ML.map.region();
    let e = `<svg class="edges" viewBox="0 0 100 ${H}" preserveAspectRatio="none" style="height:${H}px">`;
    rows.forEach((row, i) => row.nodes.forEach(n => kids(n).forEach(m => {
      const walked = path[i] === n.id && path[i + 1] === m.id, open = path[i] === n.id && av.includes(m.id);
      const mid = (Y[i] + Y[i + 1]) / 2;
      e += `<path class="${walked ? 'walked' : open ? 'open' : ''}" d="M${n.x * 100} ${Y[i]}C${n.x * 100} ${mid} ${m.x * 100} ${mid} ${m.x * 100} ${Y[i + 1]}"/>`;
    })));
    e += '</svg>';

    const walls = C.regions.map((g, i) => `<div class="wall z${i + 1} ${i > R ? 'locked' : ''}" style="top:${T[i]}px"><span class="zn">${i + 1}</span><b>${g.name}</b><small>${g.about}<br>${g.note}</small></div>`).join('');

    const stopIds = Object.keys(C.stops);
    const dots = rows.map((row, i) => row.nodes.map(n => {
      const s = path[i] === n.id ? 'visited' : av.includes(n.id) ? 'avail' : i < path.length ? 'past' : n.region > R ? 'locked' : '';
      if (n.kind === 'stop') {
        const S = C.stops[n.id];
        return `<button class="n stop z${S.region + 1} ${S.boss ? 'boss' : ''} ${s}" style="left:50%;top:${Y[i]}px" data-act="node" data-arg="${n.id}"><span class="num">${stopIds.indexOf(n.id) + 1}</span>${ML.esc(C.stops[n.id].name)}</button>`;
      }
      return `<button class="n k-${n.kind} ${n.main ? 'main' : ''} ${n.boss ? 'boss' : ''} ${s}" style="left:${n.x * 100}%;top:${Y[i]}px" data-act="node" data-arg="${n.id}" aria-label="${ML.map.KIND[n.kind]}">${ML.icon(n.kind)}<span class="lab">${ML.esc(label(n))}</span></button>`;
    }).join('')).join('');

    return {html: `<div class="mapw" style="height:${H}px">${walls}${e}${dots}</div>`, y: Y[Math.min(path.length, rows.length - 1)]};
  };
})();
