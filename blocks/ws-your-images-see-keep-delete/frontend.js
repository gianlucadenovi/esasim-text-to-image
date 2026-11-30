// ── EsaSim block ──────────────────────────────────────────────────────
// Your images: see, keep, delete (ws-your-images-see-keep-delete) · version 3 · view, JavaScript: function render(ctx)
// Every image the runs made, newest first and kept across runs: large view with arrows, details, download, Save all, trash with Undo
// Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
// Saved: 2026-11-30
//
// Inputs   ctx.input("id") gives { files, stream }; ctx.rows("id"), ctx.json("id"), ctx.text("id")
//   images      Files (png, jpg, jpeg, webp) Images · optional · The images of the Text to image block
//   table       Table (csv)               Table · optional · images.csv: prompt, style, seed, size, model of each image
//   live        Stream                    Live · optional · The Text to image block's telemetry: the pictures as they are made
// Settings ctx.params.key
//   (none)
// EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
// ── end of EsaSim block header ────────────────────────────────────────

/* Your images: every image the runs made, newest first, kept across runs. A small preview arrives while the run goes
 * (the Text to image block's live pictures), then the full file. Click to see it large (arrows to move), download one,
 * Save all, see the details, trash the ones you don't want (Undo). Deleted images stay hidden (kept with the view).
 * Only ASCII in this file: special characters are HTML entities or String.fromCharCode. */
function render(ctx) {
  var U = function (n) { return String.fromCharCode(n); }, DOT = U(183), ELL = U(8230), TIMES = U(215);
  try { if (ctx.keepAcrossRuns) ctx.keepAcrossRuns(); } catch (e) {}
  try { if (window.__imageGallery) window.__imageGallery.dispose(); } catch (e) {}
  var timers = [], alive = true;
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var ACC = 'linear-gradient(135deg,#2f55ff,#ff3d5a)';
  var I = {
    dl: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    bin: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    l: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    r: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    all: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v10M8 9l4 4 4-4M4 15v4h16v-4"/></svg>'
  };
  var css = '<style>'
    + '.ig{position:relative;display:flex;flex-direction:column;height:100%;min-height:360px;overflow:hidden;border-radius:14px;font:14px/1.45 ' + FONT + ';color:#181a33;background:#f4f5fb}'
    + '.ig *{box-sizing:border-box}'
    + '.ig-head{display:flex;align-items:center;gap:10px;padding:14px 16px;color:#fff;background:radial-gradient(60% 140% at 10% 0%,#1d44e0 0%,rgba(29,68,224,0) 70%),radial-gradient(50% 160% at 70% 30%,#b3135e 0%,rgba(179,19,94,0) 70%),linear-gradient(100deg,#081a78,#3b1a86 45%,#8e0f48 75%,#5a0c22)}'
    + '.ig-head b{font-size:16px;letter-spacing:-.01em}.ig-head span{font-size:12px;opacity:.9}'
    + '.ig-hb{margin-left:auto;display:flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.5);background:rgba(0,0,20,.28);color:#fff;font:600 12.5px ' + FONT + ';padding:7px 12px;border-radius:999px;cursor:pointer}.ig-hb:hover{background:rgba(0,0,20,.45)}.ig-hb:disabled{opacity:.45;cursor:default}'
    + '.ig-grid{flex:1;overflow:auto;padding:14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;align-content:start}'
    + '.ig-card{position:relative;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 6px 20px rgba(20,20,60,.16),0 1px 3px rgba(20,20,60,.12);cursor:zoom-in;animation:ig-in .35s ease}'
    + '@keyframes ig-in{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}'
    + '.ig-pic{display:block;width:100%;aspect-ratio:1/1;object-fit:cover;background:#e6e8f3}'
    + '.ig-bar{display:flex;align-items:center;gap:4px;padding:6px 6px 6px 10px}.ig-meta{flex:1;min-width:0;font-size:11.5px;color:#585c7e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ig-b{width:30px;height:30px;border-radius:9px;border:0;background:transparent;color:#454a70;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}.ig-b:hover{background:#eceef8;color:#12142a}.ig-b.del:hover{background:#ffe4e8;color:#c8204a}'
    + '.ig-num{position:absolute;top:8px;left:8px;font:700 11px ' + FONT + ';color:#fff;background:rgba(0,0,20,.5);border-radius:999px;padding:2px 8px;backdrop-filter:blur(4px)}'
    + '.ig-new{position:absolute;top:8px;right:8px;font:700 10.5px ' + FONT + ';color:#fff;background:' + ACC + ';border-radius:999px;padding:2px 8px}'
    + '.ig-ph{cursor:default}.ig-ph .ig-pic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff;text-align:center;padding:12px;'
    + 'background:linear-gradient(120deg,#1d44e0,#7a1a8a,#d8261e,#ff6a2c,#1d44e0);background-size:300% 300%;animation:ig-flow 4s ease infinite}'
    + '@keyframes ig-flow{0%{background-position:0 50%}50%{background-position:100% 50%}100%{background-position:0 50%}}'
    + '.ig-ph b{font-size:14px}.ig-ph small{font-size:11.5px;opacity:.92}.ig-pp{width:70%;height:5px;border-radius:5px;background:rgba(255,255,255,.3);overflow:hidden}.ig-pp>div{height:100%;background:#fff;border-radius:5px;transition:width .4s}'
    + '.ig-empty{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:60px 20px;color:#585c7e}.ig-empty b{font-size:16px;color:#181a33}'
    + '.ig-info{position:absolute;inset:auto 0 0 0;max-height:70%;overflow:auto;background:rgba(255,255,255,.97);padding:10px 12px;font-size:11.5px;color:#33375a;box-shadow:0 -6px 18px rgba(0,0,30,.15);cursor:default}.ig-info div{margin:2px 0}.ig-info b{color:#181a33}'
    + '.ig-toast{position:absolute;left:50%;bottom:16px;transform:translate(-50%,30px);opacity:0;pointer-events:none;transition:all .25s;display:flex;align-items:center;gap:12px;background:#181a33;color:#fff;border-radius:999px;padding:8px 10px 8px 16px;font-size:13px;box-shadow:0 10px 30px rgba(0,0,30,.35);z-index:6}'
    + '.ig-toast.on{transform:translate(-50%,0);opacity:1;pointer-events:auto}.ig-toast button{border:0;border-radius:999px;padding:6px 12px;font:700 12.5px ' + FONT + ';color:#fff;background:' + ACC + ';cursor:pointer}'
    + '.ig-lb{position:absolute;inset:0;z-index:5;background:rgba(3,4,14,.92);display:none;flex-direction:column}.ig-lb.on{display:flex}'
    + '.ig-lbt{display:flex;align-items:center;gap:6px;padding:10px 12px;color:#fff}.ig-lbt .ig-meta{color:rgba(255,255,255,.85);font-size:12.5px}.ig-lbt .ig-b{color:#fff}.ig-lbt .ig-b:hover{background:rgba(255,255,255,.15);color:#fff}.ig-lbt .ig-b.del:hover{background:rgba(255,61,90,.3)}'
    + '.ig-lbm{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;padding:0 54px 14px}'
    + '.ig-lbm img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;box-shadow:0 10px 50px rgba(80,90,255,.25)}'
    + '.ig-nav{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}.ig-nav:hover{background:rgba(255,255,255,.28)}.ig-nav.l{left:8px}.ig-nav.r{right:8px}.ig-nav:disabled{opacity:.25;cursor:default}'
    + '.ig-lbp{padding:0 16px 14px;color:rgba(255,255,255,.85);font-size:12.5px;text-align:center}'
    // dark mode: EsaSim's dark tones, cards with a glow
    + '.ig.dk{background:var(--bg,#14151b);color:var(--ink,#e7e5ef)}'
    + '.ig.dk .ig-head{background:radial-gradient(60% 140% at 10% 0%,#102a8e 0%,rgba(16,42,142,0) 70%),radial-gradient(50% 160% at 70% 30%,#6e0b3a 0%,rgba(110,11,58,0) 70%),linear-gradient(100deg,#050d40,#220f4e 45%,#55092b 75%,#2a0812)}'
    + '.ig.dk .ig-card{background:var(--panel,#1d1e26);box-shadow:0 0 0 1px rgba(130,150,255,.14),0 0 22px rgba(120,100,255,.22)}'
    + '.ig.dk .ig-pic{background:var(--panel-2,#252632)}.ig.dk .ig-meta{color:var(--ink-3,#8d8a9e)}.ig.dk .ig-b{color:var(--ink-2,#b9b6c8)}.ig.dk .ig-b:hover{background:var(--panel-2,#252632);color:var(--ink,#e7e5ef)}.ig.dk .ig-b.del:hover{background:rgba(255,61,90,.2);color:#ff8fa3}'
    + '.ig.dk .ig-empty{color:var(--ink-3,#8d8a9e)}.ig.dk .ig-empty b{color:var(--ink,#e7e5ef)}.ig.dk .ig-info{background:var(--panel,#1d1e26);color:var(--ink-2,#b9b6c8)}.ig.dk .ig-info b{color:var(--ink,#e7e5ef)}'
    + '.ig.dk .ig-toast{background:var(--panel-2,#252632);box-shadow:0 0 0 1px rgba(130,150,255,.2),0 10px 30px rgba(0,0,0,.5)}'
    + '</style>';
  ctx.el.innerHTML = css + '<div class="ig"><div class="ig-head"><div><b>Your images</b><br><span data-o="count"></span></div>'
    + '<button class="ig-hb" data-o="saveall" title="Download every image here, with their details">' + I.all + 'Save all</button></div>'
    + '<div class="ig-grid" data-o="grid"></div>'
    + '<div class="ig-lb" data-o="lb"><div class="ig-lbt"><span class="ig-meta" data-o="lbmeta"></span>'
    + '<button class="ig-b" data-o="lbdl" title="Download">' + I.dl + '</button><button class="ig-b del" data-o="lbdel" title="Trash (Delete)">' + I.bin + '</button><button class="ig-b" data-o="lbx" title="Close (Esc)">' + I.x + '</button></div>'
    + '<div class="ig-lbm"><button class="ig-nav l" data-o="lbl" title="Newer">' + I.l + '</button><img data-o="lbimg" alt=""><button class="ig-nav r" data-o="lbr" title="Older">' + I.r + '</button></div>'
    + '<div class="ig-lbp" data-o="lbp"></div></div>'
    + '<div class="ig-toast" data-o="toast"><span data-o="tmsg"></span><button data-o="undo">Undo</button></div></div>';
  function o(k) { return ctx.el.querySelector('[data-o="' + k + '"]'); }
  var root = ctx.el.querySelector('.ig'), grid = o('grid');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------------------------------------------------------------- kept with the view: deleted images, the numbering
  var st0 = ctx.state || {}, hidden = st0.hidden || {}, counter = +st0.counter || 0, names = st0.names || {};
  function keep() {
    var keys = Object.keys(hidden); while (keys.length > 600) delete hidden[keys.shift()];
    var nk = Object.keys(names); while (nk.length > 600) delete names[nk.shift()];
    if (ctx.saveState) ctx.saveState({ hidden: hidden, counter: counter, names: names }, true);
  }

  // ---------------------------------------------------------------- the images
  var items = {}, order = [], cards = {}, rowsBy = {}, csvRead = {}, gen = { made: 0, of: 0, dl: null, step: null }, fed = { run: null, n: 0, id: null };
  function runId() { return String((ctx.run && ctx.run.id) || 'files'); }
  function base(n) { return String(n || '').split('/').pop(); }
  function stem(n) { return base(n).replace(/\.(png|jpe?g|webp)$/i, ''); }
  // When a run starts, the view keeps the previous run's data until the new run sends some: that data is not the new run's.
  var stale = { run: null, sig: null, files: {} };
  function sigOf(stream) { var s = stream && stream[0]; return s ? String(s.id) + '|' + s.channel + '|' + JSON.stringify(s.data || '').slice(0, 160) : ''; }
  function checkStale() {
    var run = runId(), stream = ((ctx.input('live') || {}).stream || []);
    if (stale.run === null) { stale.run = run; return; }
    if (run !== stale.run) {
      stale.run = run; stale.sig = sigOf(stream) || null; stale.files = {};
      ['images', 'table'].forEach(function (k) { ((ctx.input(k) || {}).files || []).forEach(function (f) { stale.files[f.id || f.name] = 1; }); });
    }
    if (stale.sig && sigOf(stream) !== stale.sig) stale.sig = null;
  }
  function freshStream() { return stale.sig ? [] : ((ctx.input('live') || {}).stream || []); }
  function freshFiles(port) { return ((ctx.input(port) || {}).files || []).filter(function (f) { return !stale.files[f.id || f.name]; }); }
  function item(run, file) {
    var k = run + '|' + stem(file);
    if (!items[k]) {
      if (!names[k]) { counter += 1; names[k] = counter; keep(); }
      items[k] = { key: k, run: run, file: base(file), n: names[k], preview: null, blob: null, url: null, seed: null, label: '', row: null, fresh: true };
      order.push(items[k]);
    }
    return items[k];
  }
  function readStream() {
    var run = runId(), stream = freshStream();
    if (fed.run !== run) { fed = { run: run, n: 0, id: null }; gen = { made: 0, of: 0, dl: null, step: null }; }
    var from = fed.n && stream.length >= fed.n && stream[fed.n - 1] && stream[fed.n - 1].id === fed.id && fed.id != null ? fed.n : 0;
    if (!from) gen = { made: 0, of: 0, dl: null, step: null };
    for (var k = from; k < stream.length; k++) {
      var s = stream[k], d = s.data || {};
      if (s.channel === 'generate') { gen.made = Math.max(gen.made, +d.i || 0); gen.of = Math.max(gen.of, +d.of || 0); }
      else if (s.channel === 'download') gen.dl = d;
      else if (s.channel === 'step') { if (+d.image && +d.image <= gen.made) gen.made = 0; gen.step = d; gen.of = Math.max(gen.of, +d.of || 0); }
      else if (s.channel === 'image' && typeof d.image === 'string') {
        var it = item(run, d.file || ('image_' + d.i));
        gen.made = Math.max(gen.made, +d.i || 0); gen.of = Math.max(gen.of, +d.of || 0);
        if (!it.preview) it.preview = d.image;
        if (d.seed != null) it.seed = d.seed;
        if (d.label) it.label = d.label;
      }
    }
    fed.n = stream.length; fed.id = stream.length ? stream[stream.length - 1].id : null;
  }
  function readFiles() {
    var run = runId();
    freshFiles('images').forEach(function (f) {
      if (!/\.(png|jpe?g|webp)$/i.test(f.name)) return;
      var it = item(run, f.name);
      if (it.seed == null) { var m = /seed(\d+)/.exec(f.name); if (m) it.seed = +m[1]; }
      if (it.blob || it.fetching) return;
      it.fetching = true;                                           // a copy in the browser, so it stays after this run
      var type = /\.png$/i.test(f.name) ? 'image/png' : /\.webp$/i.test(f.name) ? 'image/webp' : 'image/jpeg';
      ctx.files.buffer(f).then(function (buf) { if (!it.blob) { it.blob = new Blob([buf], { type: type }); it.url = URL.createObjectURL(it.blob); it.file = base(f.name); } it.fetching = false; layout(); },
        function () { it.fetching = false; it.failed = true; layout(); });
    });
    freshFiles('table').forEach(function (f) {
      if (!/\.csv$/i.test(f.name)) return;
      var k = f.id || f.name; if (csvRead[k]) return; csvRead[k] = 1;
      ctx.files.text(f).then(function (t) { ctx.parseCsv(t).forEach(function (r) { if (r.file) rowsBy[run + '|' + stem(r.file)] = r; }); layout(); }, function () {});
    });
    order.forEach(function (it) { var r = rowsBy[it.key]; if (r) { it.row = r; if (it.seed == null) it.seed = r.seed; } });
  }

  // ---------------------------------------------------------------- cards
  function shown() { return order.filter(function (it) { return !hidden[it.key]; }).sort(function (a, b) { return b.n - a.n; }); }
  function src(it) { return it.url || it.preview; }
  function modelName(r) { return r && r.model ? String(r.model).split('/').pop() : ''; }
  function fmtS(x) { x = +x; return x ? (x < 10 ? x.toFixed(1) : Math.round(x)) + ' s' : ''; }
  function meta(it) {
    var r = it.row || {};
    return [it.seed != null && it.seed !== '' ? 'seed ' + it.seed : '', r.width && r.height ? r.width + TIMES + r.height : '', fmtS(r.seconds)].filter(Boolean).join(' ' + DOT + ' ');
  }
  function ext(it) { var m = /\.(png|jpe?g|webp)$/i.exec(it.file || ''); return m ? m[1].toLowerCase() : 'png'; }
  function fileName(it) { return 'Image_' + it.n + (it.seed != null && it.seed !== '' ? '_seed' + it.seed : '') + '.' + ext(it); }
  function details(it) {
    var r = it.row || {}, rows = [['Prompt', r.prompt], ['Style', r.variation], ['Seed', it.seed], ['Size', r.width && r.height ? r.width + ' ' + TIMES + ' ' + r.height + ' px' : ''],
      ['Model', modelName(r)], ['Steps', r.steps], ['Guidance', r.guidance], ['Time', fmtS(r.seconds)], ['On', r.device], ['Licence', r.licence], ['Run', '#' + it.run]];
    return rows.filter(function (x) { return x[1] != null && x[1] !== '' && x[1] !== '#files'; }).map(function (x) { return '<div><b>' + x[0] + ':</b> ' + esc(x[1]) + '</div>'; }).join('') || '<div>No details yet.</div>';
  }
  function card(it) {
    var c = cards[it.key];
    if (!c) {
      c = document.createElement('div'); c.className = 'ig-card';
      c.innerHTML = '<img class="ig-pic" alt=""><span class="ig-num"></span><div class="ig-bar"><span class="ig-meta"></span>'
        + '<button class="ig-b" data-a="info" title="Details">' + I.info + '</button><button class="ig-b" data-a="dl" title="Download">' + I.dl + '</button>'
        + '<button class="ig-b del" data-a="del" title="Trash">' + I.bin + '</button></div>';
      c.onclick = function (e) {
        var a = e.target.closest('[data-a]');
        if (a) { e.stopPropagation(); var w = a.getAttribute('data-a'); if (w === 'dl') download(it); else if (w === 'del') trash(it); else toggleInfo(it, c); return; }
        if (e.target.closest('.ig-info')) return;
        open(it);
      };
      cards[it.key] = c;
    }
    var im = c.querySelector('.ig-pic'), s = src(it);
    if (s && im.getAttribute('src') !== s) im.src = s;
    c.querySelector('.ig-num').textContent = '#' + it.n;
    c.querySelector('.ig-meta').textContent = meta(it) || (it.url ? '' : 'preview' + ELL);
    c.querySelector('[data-a="dl"]').disabled = !it.blob;
    var nw = c.querySelector('.ig-new');
    if (it.fresh && it.run === runId() && !nw) { nw = document.createElement('span'); nw.className = 'ig-new'; nw.textContent = 'NEW'; c.appendChild(nw); }
    else if (!(it.fresh && it.run === runId()) && nw) nw.remove();
    var inf = c.querySelector('.ig-info'); if (inf) inf.innerHTML = details(it);
    return c;
  }
  function toggleInfo(it, c) {
    var inf = c.querySelector('.ig-info');
    if (inf) { inf.remove(); return; }
    inf = document.createElement('div'); inf.className = 'ig-info'; inf.innerHTML = details(it); c.appendChild(inf);
  }
  var ph = null;
  function placeholder() {
    var active = ctx.run && ctx.run.active;
    if (!active) return null;
    var mine = order.filter(function (it) { return it.run === runId() && src(it); }).length;
    if (gen.of && Math.max(mine, gen.made) >= gen.of) return null;
    if (!ph) { ph = document.createElement('div'); ph.className = 'ig-card ig-ph'; ph.innerHTML = '<div class="ig-pic"><b></b><small></small><div class="ig-pp"><div></div></div></div><div class="ig-bar"><span class="ig-meta"></span></div>'; }
    var s = gen.step, k = Math.max(mine + 1, gen.made + 1, s && +s.image || 0), pct = 0, sub;
    if (gen.of) k = Math.min(k, gen.of);
    if (s && +s.image === k && s.steps) { pct = 100 * s.step / s.steps; sub = 'step ' + s.step + ' of ' + s.steps; }
    else if (gen.dl && gen.dl.of_gb && gen.dl.gb < gen.dl.of_gb) { pct = 100 * gen.dl.gb / gen.dl.of_gb; sub = 'downloading the model: ' + gen.dl.gb + ' of ' + gen.dl.of_gb + ' GB'; }
    else sub = ctx.run.note ? String(ctx.run.note) : 'it appears here as soon as it is made';
    ph.querySelector('b').textContent = 'Image ' + k + (gen.of ? ' of ' + gen.of : '') + ELL;
    ph.querySelector('small').textContent = sub;
    ph.querySelector('.ig-pp>div').style.width = Math.round(pct) + '%';
    ph.querySelector('.ig-meta').textContent = 'Run #' + ctx.run.id;
    return ph;
  }
  var lastSig = '';
  function layout() {
    if (!alive) return;
    var list = shown(), want = [], p = placeholder();
    if (p) want.push(p);
    list.forEach(function (it) { if (src(it)) want.push(card(it)); });
    if (!want.length) {
      if (lastSig !== 'empty') { lastSig = 'empty'; grid.innerHTML = '<div class="ig-empty"><b>No images yet</b>Describe one in 1 ' + DOT + ' Image Studio and press Create: the images appear here as they are made.</div>'; }
    } else {
      var sig = want.map(function (c) { return c === ph ? 'ph' : c.__k || (c.__k = Math.random().toString(36).slice(2)); }).join(',');
      if (sig !== lastSig) { lastSig = sig; grid.replaceChildren.apply(grid, want); }
    }
    var n = list.filter(src).length;
    o('count').textContent = n ? n + ' image' + (n === 1 ? '' : 's') + (ctx.run && ctx.run.active && gen.of ? ' ' + DOT + ' making ' + Math.min(gen.of, gen.made + 1) + ' of ' + gen.of : '') : 'kept across runs';
    o('saveall').disabled = !list.some(function (it) { return it.blob; });
    if (lb.it) drawLb();
  }

  // ---------------------------------------------------------------- download, save all, trash and undo
  function download(it) { if (it.blob) ctx.save(fileName(it), it.blob); }
  o('saveall').onclick = function () {
    var vis = shown().filter(function (it) { return it.blob; });
    if (!vis.length) return;
    var files = vis.map(function (it) { return { name: fileName(it), blob: it.blob }; });
    var head = ['image', 'seed', 'prompt', 'style', 'width', 'height', 'model', 'steps', 'guidance', 'seconds', 'run'];
    var q = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var csv = [head.join(',')].concat(vis.map(function (it) { var r = it.row || {}; return [fileName(it), it.seed, r.prompt, r.variation, r.width, r.height, r.model, r.steps, r.guidance, r.seconds, it.run].map(q).join(','); })).join('\n');
    files.push({ name: 'images.csv', blob: new Blob([csv], { type: 'text/csv' }) });
    var b = o('saveall'); b.disabled = true;
    var done = function () { b.disabled = false; };
    (ctx.saveFiles ? ctx.saveFiles(files, vis.length + ' image' + (vis.length > 1 ? 's' : '')) : Promise.reject(new Error('this EsaSim version cannot save several files at once'))).then(done).catch(function (e) { done(); ctx.status && ctx.status('Could not gather the images: ' + e.message); });
  };
  var undoList = [], toastT = 0;
  function trash(it) {
    var list = shown(), i = list.indexOf(it);
    hidden[it.key] = 1; keep(); undoList.push(it.key);
    o('tmsg').textContent = 'Image #' + it.n + ' deleted';
    o('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { o('toast').classList.remove('on'); undoList = []; }, 6000);
    if (lb.it === it) { var nx = list[i + 1] || list[i - 1]; if (nx && nx !== it) lb.it = nx; else closeLb(); }
    layout();
  }
  o('undo').onclick = function () {
    var k = undoList.pop(); if (k) { delete hidden[k]; keep(); layout(); }
    if (!undoList.length) o('toast').classList.remove('on');
  };

  // ---------------------------------------------------------------- the large view
  var lb = { it: null };
  function open(it) { lb.it = it; o('lb').classList.add('on'); drawLb(); try { root.focus(); } catch (e) {} }
  function closeLb() { lb.it = null; o('lb').classList.remove('on'); }
  function drawLb() {
    var it = lb.it, list = shown().filter(src), i = list.indexOf(it);
    if (i < 0) { closeLb(); return; }
    var s = src(it), im = o('lbimg'); if (im.getAttribute('src') !== s) im.src = s;
    o('lbmeta').textContent = 'Image #' + it.n + (meta(it) ? ' ' + DOT + ' ' + meta(it) : '') + ' ' + DOT + ' ' + (i + 1) + ' of ' + list.length;
    var r = it.row || {}; o('lbp').textContent = r.prompt ? r.prompt + (r.variation ? ' ' + DOT + ' ' + r.variation : '') : (it.label || '');
    o('lbl').disabled = i <= 0; o('lbr').disabled = i >= list.length - 1; o('lbdl').disabled = !it.blob;
  }
  function step(d) { var list = shown().filter(src), i = list.indexOf(lb.it); if (list[i + d]) { lb.it = list[i + d]; drawLb(); } }
  o('lbl').onclick = function () { step(-1); }; o('lbr').onclick = function () { step(1); };
  o('lbx').onclick = closeLb; o('lbdl').onclick = function () { if (lb.it) download(lb.it); }; o('lbdel').onclick = function () { if (lb.it) trash(lb.it); };
  o('lb').addEventListener('click', function (e) { if (e.target === o('lb') || e.target.classList.contains('ig-lbm')) closeLb(); });
  root.tabIndex = -1;
  function onKey(e) {
    if (!lb.it || !root.isConnected) return;
    if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); trash(lb.it); } else return;
    e.preventDefault();
  }
  document.addEventListener('keydown', onKey);

  // ---------------------------------------------------------------- updates
  var lastRun = null;
  function update() {
    if (!alive) return;
    checkStale();
    var run = runId();
    if (run !== lastRun) { lastRun = run; order.forEach(function (it) { if (it.run !== run) it.fresh = false; }); }
    readStream(); readFiles(); layout();
  }
  function theme() { root.classList.toggle('dk', ctx.theme === 'dark'); }
  ctx.on('update', function () { theme(); update(); });
  ctx.on('run', update);
  try { ctx.on('theme', theme); } catch (e) {}
  timers.push(setInterval(theme, 1500));
  timers.push(setInterval(function () { if (ctx.run && ctx.run.active) layout(); }, 2000));
  window.__imageGallery = { dispose: function () {
    alive = false; timers.forEach(clearInterval); document.removeEventListener('keydown', onKey);
    order.forEach(function (it) { if (it.url) try { URL.revokeObjectURL(it.url); } catch (e) {} });
    try { if (root && root.parentNode) root.parentNode.removeChild(root); } catch (e) {}
  } };
  theme(); update();
}
