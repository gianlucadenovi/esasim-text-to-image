// ── EsaSim block ──────────────────────────────────────────────────────
// Image Studio (ws-image-studio) · version 4 · view, JavaScript: function render(ctx)
// Three steps to a set of images (subject, style, how many and what shape), a gear for the model, a run screen with rings around the logo
// Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
// Saved: 2026-11-30
//
// Inputs   ctx.input("id") gives { files, stream }; ctx.rows("id"), ctx.json("id"), ctx.text("id")
//   status      Stream                    Status · optional · The Text to image block's telemetry: download, step, image, generate
// Settings ctx.params.key
//   gen_node    text      Text to image node = "gen"
// EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
// ── end of EsaSim block header ────────────────────────────────────────

/* Image Studio: three steps to a set of images, on a night glow (deep blue, magenta, red-orange). A gear opens the model
 * and where it runs; 1 what it shows, 2 the style (several styles can go one per image), light and framing, 3 how many and
 * what shape, then Create: a run with those settings for that run only, followed on a run screen with wavy rings around
 * the logo. The view stays as it is when a run starts (keepAcrossRuns).
 * Only ASCII in this file: special characters are HTML entities or String.fromCharCode. */
function render(ctx) {
  var GEN = ctx.params.gen_node || 'gen';
  var U = function (n) { return String.fromCharCode(n); }, DOT = U(183), ELL = U(8230), TIMES = U(215);
  try { if (ctx.keepAcrossRuns) ctx.keepAcrossRuns(); } catch (e) {}
  try { if (window.__imageStudio) window.__imageStudio.dispose(); } catch (e) {}
  var timers = [], alive = true;

  // ---------- catalogues
  function opt(a, b, c) { return [a, b, c].join(' ' + DOT + ' '); }
  var MODELS = [
    { id: 'auto (Vega on an NVIDIA GPU, Vega RT on a CPU)', name: 'Auto', size: 'Vega', tag: 'Best for this machine', note: 'Vega on an NVIDIA GPU, Vega RT (4 steps) on a CPU.', hw: 'Any machine', lic: 'Apache-2.0', fmt: 'FP16', parts: [[0.745, 0.8], [0.818, 0.97]], rest: 0.084, vram: 6 },
    { id: opt('Vega RT', '0.7B', '4 steps (fastest, any machine)'), name: 'Vega RT', size: '0.7B', tag: 'Fastest, 4 steps', note: 'Distilled Vega: an image in a second on a GPU, a few seconds on a CPU. Ignores the negative prompt.', hw: 'Any machine', lic: 'Apache-2.0', fmt: 'FP16', parts: [[0.745, 0.8], [0.818, 0.97]], rest: 0.084, vram: 6 },
    { id: opt('Vega', '0.7B', '25 steps (GPU 8 GB)'), name: 'Vega', size: '0.7B', tag: 'Quick and good', note: 'Segmind Vega: SDXL quality at a fraction of the size.', hw: 'GPU 8 GB', lic: 'Apache-2.0', fmt: 'FP16', parts: [[0.745, 0.8], [0.818, 0.97]], rest: 0.084, vram: 6 },
    { id: opt('SSD-1B', '1.3B', '25 steps (GPU 8 GB)'), name: 'SSD-1B', size: '1.3B', tag: 'More detail', note: 'Segmind SSD-1B: a distilled SDXL, finer detail than Vega.', hw: 'GPU 8 GB', lic: 'Apache-2.0', fmt: 'FP16', parts: [[1.3, 0.8], [0.818, 0.97]], rest: 0.084, vram: 7 },
    { id: opt('SDXL 1.0', '3.5B', '30 steps (GPU 12 GB)'), name: 'SDXL 1.0', size: '3.5B', tag: 'The classic', note: 'Stability AI SDXL base: rich, versatile images.', hw: 'GPU 12 GB', lic: 'CreativeML Open RAIL++-M', fmt: 'FP16', parts: [[2.57, 0.8], [0.818, 0.97]], rest: 0.084, vram: 11 },
    { id: opt('FLUX.1 schnell', '12B', '4 steps (GPU 40 GB, token)'), name: 'FLUX.1 schnell', size: '12B', tag: 'The best, 4 steps', note: 'Black Forest Labs: sharp, follows the prompt closely, can write text. Gated: a Hugging Face token in Profile > Keys; a cloud GPU.', hw: 'GPU 40 GB', lic: 'Apache-2.0', fmt: 'BF16', parts: [[11.9, 0.99], [4.76, 0.97], [0.123, 0.97]], rest: 0.084, vram: 36 }
  ];
  var BY = {}; MODELS.forEach(function (m) { BY[m.id] = m; });
  var IDEAS = [
    ['Birds', 'Colorful tropical birds perched on a mossy branch'],
    ['Mars rover', 'A small six-wheeled rover exploring a red canyon on Mars at sunrise, fine dust in the air, distant mesas'],
    ['Cozy cabin', 'A cozy wooden cabin in a snowy forest at night, warm light in the windows, smoke from the chimney'],
    ['Robot portrait', 'Portrait of a friendly humanoid robot with soft glowing eyes, in a workshop full of tools'],
    ['City of the future', 'A futuristic city with flying trams between glass towers and hanging gardens'],
    ['Underwater', 'A coral reef with a sea turtle and schools of bright fish, sun rays through the water'],
    ['Tea house', 'A Japanese tea house by a pond in autumn, red maple leaves floating on the water'],
    ['Sneaker', 'A colorful running sneaker floating in mid-air, product photo'],
    ['Dragon', 'A small friendly dragon reading a book in a library']
  ];
  var STYLES = [['Photoreal', 'photorealistic, highly detailed'], ['Cinematic', 'cinematic still, dramatic lighting, film grain'], ['Watercolor', 'watercolor painting'],
    ['Oil painting', 'oil painting, visible brush strokes'], ['Anime', 'anime illustration'], ['3D render', '3D render, soft shading, octane'], ['Pixel art', 'pixel art, 16-bit'],
    ['Line art', 'clean line art, ink drawing'], ['Isometric', 'isometric illustration'], ['Low poly', 'low poly 3D'], ['Product shot', 'studio product photo, clean background'],
    ['Vintage photo', 'vintage 1970s photograph, faded colors']];
  var LIGHT = [['Any', ''], ['Golden hour', 'golden hour light'], ['Blue hour', 'blue hour twilight'], ['Neon', 'neon lights'], ['Soft studio', 'soft studio lighting'], ['Moonlight', 'moonlight'], ['Overcast', 'soft overcast light']];
  var FRAME = [['Any', ''], ['Close-up', 'close-up'], ['Portrait', 'portrait shot'], ['Wide shot', 'wide shot'], ['From above', 'seen from above'], ['Macro', 'macro photo'], ['Symmetric', 'centered, symmetrical composition']];
  var SHAPES = [['Square', 1024, 1024, '1:1'], ['Landscape', 1216, 832, '3:2'], ['Portrait', 832, 1216, '2:3'], ['Wide', 1344, 768, '16:9']];
  var COUNTS = [1, 2, 4, 8, 12, 20];
  var ACCS = [['auto', 'Auto'], ['NVIDIA GPU', 'NVIDIA GPU'], ['CPU', 'CPU'], ['Tenstorrent', 'Tenstorrent']];
  var FORMATS = [['png', 'PNG'], ['jpg', 'JPG']];
  // quantization: the values the Text to image block takes, and the size of the model at each (estimates: the run's log
  // gives the measured sizes). A model part: [billions of parameters, share of them in Linear layers (what is quantized)].
  var QV = { original: "Original (the model's own precision)", dyn8: '8-bit dynamic (weights and activations)', w8: '8-bit weights', w4: '4-bit weights (NVIDIA GPU)' };
  var QUANTS = [['original', 'Original'], ['dyn8', '8-bit dynamic'], ['w8', '8-bit weights'], ['w4', '4-bit weights']];
  function qsize(m, mode, bytes) {
    var gb = (m.rest || 0) * bytes;
    (m.parts || []).forEach(function (p) {
      var lin = p[0] * p[1];
      gb += mode === 'original' ? p[0] * bytes : (mode === 'w4' ? lin * 0.56 : lin * 1.03) + (p[0] - lin) * bytes;
    });
    return gb;
  }
  function gbs(x) { return (x < 1 ? Math.round(x * 100) / 100 : Math.round(x * 10) / 10) + ' GB'; }

  // ---------- state
  var defaults = { text: '', model: MODELS[0].id, styles: ['Photoreal'], mix: false, light: 'Any', frame: 'Any', shape: 'Square', count: 4,
    seed: 1, steps: 0, guidance: 0, negative: 'blurry, low quality, distorted, deformed, text, watermark, logo', accelerator: 'auto', format: 'png', quant: 'original' };
  var saved = (ctx.state && ctx.state.settings) || {};
  var st = Object.assign({}, defaults, saved);
  if (!BY[st.model]) st.model = MODELS[0].id;
  if (!Array.isArray(st.styles)) st.styles = [];
  if (!QV[st.quant]) st.quant = 'original';
  var page = (ctx.state && ctx.state.page) || 1, gear = false, busy = false, lastRun = (ctx.state && ctx.state.lastRun) || null;
  function persist(sync) { if (ctx.saveState) ctx.saveState({ settings: st, page: page, lastRun: lastRun }, !!sync); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pick(list, k) { for (var i = 0; i < list.length; i++) if (list[i][0] === k) return list[i]; return list[0]; }

  // ---------- look
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var PIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>';
  var SHADOW = 'text-shadow:0 1px 14px rgba(0,0,20,.5)';
  var ACC = 'linear-gradient(135deg,#2f55ff,#ff3d5a)';
  var css = '<style>'
    + '.is{position:relative;display:flex;flex-direction:column;height:100%;min-height:560px;overflow:hidden;color:#fff;border-radius:14px;'
    + 'font:14px/1.45 ' + FONT + ';box-sizing:border-box;'
    + 'background:radial-gradient(52% 36% at 22% 30%,#1d44e0 0%,rgba(29,68,224,0) 72%),'
    + 'radial-gradient(44% 34% at 74% 44%,#b3135e 0%,rgba(179,19,94,0) 72%),'
    + 'radial-gradient(50% 36% at 98% 90%,#ff6a2c 0%,rgba(255,106,44,0) 72%),'
    + 'radial-gradient(40% 26% at 62% 100%,#e3122c 0%,rgba(227,18,44,0) 72%),'
    + 'radial-gradient(46% 40% at 0% 96%,#04050d 0%,rgba(4,5,13,0) 75%),'
    + 'radial-gradient(40% 30% at 100% 0%,#3a0a24 0%,rgba(58,10,36,0) 75%),'
    + 'linear-gradient(160deg,#050824 0%,#0c2390 26%,#3b1a86 46%,#8e0f48 64%,#d8261e 84%,#ff6a2a 100%)}'
    + '.is *{box-sizing:border-box}'
    + '.is-logo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);height:min(34vh,180px);width:auto;opacity:.16;pointer-events:none;z-index:0;display:none}'
    + '.is-ring{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}'
    + '.is-top{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:14px 16px 0;min-height:58px}'
    + '.is-gear{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.14);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);transition:transform .25s,background .2s}'
    + '.is-gear:hover{background:rgba(255,255,255,.26)}.is-gear.on{transform:rotate(60deg)}'
    + '.is-model{display:flex;flex-direction:column;min-width:0;cursor:pointer;' + SHADOW + '}.is-model b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.is-model span{font-size:11.5px;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.is-dots{margin-left:auto;display:flex;gap:6px;align-items:center}.is-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.4);transition:all .3s}.is-dot.on{width:22px;border-radius:4px;background:#fff}'
    + '.is-badge{font-size:11.5px;background:rgba(0,0,20,.4);border-radius:999px;padding:3px 10px;cursor:pointer;white-space:nowrap}'
    + '.is-page{position:relative;z-index:1;flex:1;display:none;flex-direction:column;padding:0 22px 22px;min-height:0;overflow:auto;animation:is-in .35s ease}.is-page.on{display:flex}'
    + '@keyframes is-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
    + '.is-hero{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:22px 4px 14px}.is-hero.grow{flex:1;min-height:140px}'
    + '.is-kicker{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.92);' + SHADOW + '}'
    + '.is-q{font-size:clamp(26px,4.2vw,40px);font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:6px 0 0;text-shadow:0 2px 26px rgba(0,0,20,.5)}'
    + '.is-qs{color:rgba(255,255,255,.94);margin-top:8px;font-size:14px;max-width:620px;' + SHADOW + '}'
    + '.is-bottom{display:flex;flex-direction:column;gap:12px}'
    + '.is-glass{background:rgba(255,255,255,.88);border:1px solid rgba(255,255,255,.95);border-radius:18px;box-shadow:0 16px 46px rgba(0,0,30,.45),0 2px 8px rgba(0,0,30,.2);backdrop-filter:blur(14px);color:#181a33}'
    + '.is-box{display:flex;align-items:flex-end;gap:10px;padding:10px 10px 10px 16px}'
    + '.is-box textarea{flex:1;border:0;outline:0;background:transparent;resize:none;font:16px/1.5 ' + FONT + ';color:#12142a;min-height:52px;max-height:200px;padding:6px 0}'
    + '.is-box textarea::placeholder{color:#777b99}'
    + '.is-count{font-size:11.5px;color:#777b99;align-self:center;white-space:nowrap}'
    + '.is-send{width:46px;height:46px;border-radius:50%;border:0;cursor:pointer;color:#fff;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:' + ACC + ';box-shadow:0 6px 18px rgba(47,85,255,.4);transition:transform .15s,opacity .2s}'
    + '.is-send:hover{transform:translateX(2px)}.is-send:disabled{opacity:.4;cursor:default;transform:none}'
    + '.is-chips{display:flex;flex-wrap:wrap;gap:7px}'
    + '.is-chip{font:600 12.5px ' + FONT + ';border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.14);color:#fff;border-radius:999px;padding:6px 13px;cursor:pointer;transition:background .15s,transform .15s;backdrop-filter:blur(6px)}'
    + '.is-chip:hover{background:rgba(255,255,255,.26);transform:translateY(-1px)}.is-chip.on{background:#fff;color:#181a33;border-color:#fff}'
    + '.is-glass .is-chip{background:#fff;border-color:#dcdff0;color:#181a33}.is-glass .is-chip:hover{border-color:#a3acec}.is-glass .is-chip.on{background:' + ACC + ';border-color:transparent;color:#fff}'
    + '.is-card{padding:14px 16px;display:flex;flex-direction:column;gap:10px}'
    + '.is-lab{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#585c7e;display:flex;justify-content:space-between;gap:8px;align-items:center}'
    + '.is-tog{display:inline-flex;align-items:center;gap:7px;font:600 12px ' + FONT + ';color:#3a3e63;text-transform:none;letter-spacing:0;cursor:pointer}.is-tog input{accent-color:#2f55ff}'
    + '.is-seg{display:inline-flex;flex-wrap:wrap;background:#eceef8;border-radius:12px;padding:3px;gap:3px}.is-seg button{border:0;background:transparent;border-radius:9px;padding:7px 13px;font:600 12.5px ' + FONT + ';color:#454a70;cursor:pointer}'
    + '.is-seg button.on{background:#fff;color:#12142a;box-shadow:0 1px 4px rgba(0,0,40,.18)}.is-seg button small{display:block;font-weight:500;font-size:10.5px;color:#777b99}'
    + '.is-shbox{display:flex;align-items:center;justify-content:center;height:22px;margin-bottom:4px}.is-shape{display:block;border:2px solid currentColor;border-radius:3px;opacity:.75}'
    + '.is-seg.is-even{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));width:100%;max-width:640px}'
    + '.is-seg.is-even button{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;min-height:38px;padding:7px 6px}'
    + '.is-seg.is-even button small{font-size:10px;line-height:1.3;margin-top:1px}'
    + '.is-stack{display:flex;flex-direction:column;gap:14px}'
    + '.is-nav .is-hint-w{align-self:center;padding:9px 14px}'
    + '.is-row{display:flex;flex-wrap:wrap;gap:16px 22px;align-items:flex-start}'
    + '.is-f{display:flex;flex-direction:column;gap:6px}.is-f>span{font-size:11.5px;font-weight:700;color:#585c7e}'
    + '.is input[type=number],.is input[type=text]{padding:8px 10px;border-radius:10px;border:1px solid #d6d9ea;background:#fff;color:#12142a;font:inherit}'
    + '.is-hint{font-size:12px;color:#585c7e}'
    + '.is-read{font-size:12.5px;color:#33375a;background:#f2f3fa;border-radius:10px;padding:8px 12px;line-height:1.45}.is-read b{color:#c8204a}'
    + '.is-hint-w{font-size:12.5px;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:6px 14px;align-self:flex-start;backdrop-filter:blur(6px)}'
    + '.is-nav{display:flex;align-items:center;gap:10px;margin-top:4px;flex-wrap:wrap}'
    + '.is-back{display:flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.14);color:#fff;font:600 13px ' + FONT + ';padding:9px 14px;border-radius:999px;cursor:pointer;backdrop-filter:blur(6px)}.is-back:hover{background:rgba(255,255,255,.26)}'
    + '.is-next{margin-left:auto;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;color:#fff;font:700 15px ' + FONT + ';padding:12px 18px 12px 22px;border-radius:999px;background:' + ACC + ';box-shadow:0 8px 24px rgba(255,61,90,.35)}'
    + '.is-next:disabled{opacity:.45;cursor:default}'
    + '.is-msg{padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.94);color:#a02238;font-weight:600;font-size:13px}'
    + '.is-prog{height:8px;background:rgba(20,20,60,.14);border-radius:8px;overflow:hidden;flex:1}.is-prog>div{height:100%;width:0;border-radius:8px;background:linear-gradient(90deg,#2f55ff,#b3135e,#ff6a2c);transition:width .4s}'
    + '.is-pulse{width:14px;height:14px;border-radius:50%;background:#ff3d5a;animation:is-pulse 1.6s infinite;flex-shrink:0}'
    + '@keyframes is-pulse{0%{box-shadow:0 0 0 0 rgba(255,61,90,.6)}70%{box-shadow:0 0 0 12px rgba(255,61,90,0)}100%{box-shadow:0 0 0 0 rgba(255,61,90,0)}}'
    + '.is-tags{display:flex;flex-wrap:wrap;gap:6px}.is-tag{font-size:12px;padding:3px 10px;border-radius:999px;background:#eceffd;color:#2a3aa0;font-weight:600}'
    + '.is-ev{display:flex;flex-direction:column;gap:3px;max-height:120px;overflow:auto;font-size:12px;color:#454a70}'
    + '.is-thumbs{display:flex;gap:6px;overflow:hidden}.is-thumbs img{height:54px;width:auto;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,30,.25)}'
    + '.is-veil{position:absolute;inset:0;background:rgba(0,0,20,.4);opacity:0;pointer-events:none;transition:opacity .25s;z-index:4}.is-veil.on{opacity:1;pointer-events:auto}'
    + '.is-drawer{position:absolute;top:0;left:0;bottom:0;width:min(460px,100%);z-index:5;transform:translateX(-104%);transition:transform .3s ease;background:rgba(255,255,255,.97);backdrop-filter:blur(18px);box-shadow:10px 0 40px rgba(0,0,30,.4);display:flex;flex-direction:column;color:#181a33}'
    + '.is-drawer.on{transform:none}.is-dh{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid #e3e5f0;font-weight:800;font-size:16px}'
    + '.is-db{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:16px}'
    + '.is-m{display:flex;flex-direction:column;gap:2px;text-align:left;border:1.5px solid #dcdff0;background:#fff;border-radius:12px;padding:10px 12px;cursor:pointer;font:inherit;color:#181a33}'
    + '.is-m b{font-size:14px}.is-m span{font-size:12px;color:#585c7e}.is-m.on{border-color:#2f55ff;background:linear-gradient(135deg,#eef1ff,#fff0f3)}'
    + '.is-done{margin:12px 18px 18px;border:0;border-radius:12px;padding:12px;font:700 14px ' + FONT + ';color:#fff;cursor:pointer;background:' + ACC + '}'
    // dark mode: EsaSim's dark tones in the cards, a deeper night, cards with a glow
    + '.is.dk{background:radial-gradient(52% 36% at 22% 30%,#102a8e 0%,rgba(16,42,142,0) 72%),radial-gradient(44% 34% at 74% 44%,#6e0b3a 0%,rgba(110,11,58,0) 72%),radial-gradient(50% 36% at 98% 90%,#9c3a14 0%,rgba(156,58,20,0) 72%),radial-gradient(46% 40% at 0% 96%,#020308 0%,rgba(2,3,8,0) 75%),linear-gradient(160deg,#03050f 0%,#071457 26%,#220f4e 46%,#55092b 64%,#7e1712 84%,#963f18 100%)}'
    + '.is.dk .is-glass,.is.dk .is-drawer{background:color-mix(in srgb,var(--panel,#1d1e26) 92%,transparent);border-color:rgba(130,150,255,.28);color:var(--ink,#e7e5ef);box-shadow:0 0 0 1px rgba(130,150,255,.1),0 0 34px rgba(120,100,255,.26),0 14px 44px rgba(0,0,0,.55)}'
    + '.is.dk .is-box textarea{color:var(--ink,#e7e5ef)}.is.dk .is-box textarea::placeholder,.is.dk .is-count,.is.dk .is-lab,.is.dk .is-hint,.is.dk .is-f>span,.is.dk .is-seg button small,.is.dk .is-tog{color:var(--ink-3,#8d8a9e)}'
    + '.is.dk .is-glass .is-chip{background:var(--panel-2,#252632);border-color:var(--line,#2e2f3a);color:var(--ink,#e7e5ef)}.is.dk .is-glass .is-chip.on{background:' + ACC + ';border-color:transparent;color:#fff}'
    + '.is.dk .is-m,.is.dk input[type=number],.is.dk input[type=text]{background:var(--panel-2,#252632);border-color:var(--line,#2e2f3a);color:var(--ink,#e7e5ef)}'
    + '.is.dk .is-m span{color:var(--ink-3,#8d8a9e)}.is.dk .is-m.on{background:rgba(47,85,255,.2);border-color:#6d86ff}'
    + '.is.dk .is-seg{background:var(--panel-2,#252632)}.is.dk .is-seg button{color:var(--ink-2,#b9b6c8)}.is.dk .is-seg button.on{background:' + ACC + ';color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.4)}.is.dk .is-seg button.on small{color:rgba(255,255,255,.85)}'
    + '.is.dk .is-tag{background:rgba(90,120,255,.22);color:#c3cdff}.is.dk .is-ev{color:var(--ink-2,#b9b6c8)}.is.dk .is-read{background:var(--panel-2,#252632);color:var(--ink-2,#b9b6c8)}.is.dk .is-read b{color:#ff8fa3}'
    + '.is.dk .is-dh{border-bottom-color:var(--line,#2e2f3a)}.is.dk .is-msg{background:var(--panel,#1d1e26);color:#ff9fb0}.is.dk .is-prog{background:rgba(255,255,255,.12)}'
    + '.is.dk [data-o="pct"]{color:var(--ink,#e7e5ef)!important}'
    + '</style>';

  ctx.el.innerHTML = css + '<div class="is"><img class="is-logo" data-o="logo" alt="">'
    + '<div class="is-top"><button class="is-gear" data-o="gear" title="Settings: model and where it runs">' + GEAR + '</button>'
    + '<div class="is-model" data-o="mname" title="Change the model"><b></b><span></span></div>'
    + '<div class="is-dots"><span class="is-badge" data-o="badge" style="display:none"></span><i class="is-dot" data-d="1"></i><i class="is-dot" data-d="2"></i><i class="is-dot" data-d="3"></i></div></div>'
    // step 1
    + '<section class="is-page" data-p="1"><div class="is-hero grow"><div class="is-kicker">Step 1 &middot; the subject</div><h1 class="is-q">What should it show?</h1>'
    + '<div class="is-qs">Describe the subject, what it does and where it is. The style, the light and the framing come next.</div></div>'
    + '<div class="is-bottom"><div class="is-glass is-box"><textarea data-o="text" rows="2" placeholder="e.g. A lighthouse on a rocky island in a storm"></textarea><span class="is-count" data-o="count"></span>'
    + '<button class="is-send" data-o="go1" title="Next (Enter)">' + ARROW + '</button></div>'
    + '<div class="is-chips" data-o="ideas"></div></div></section>'
    // step 2
    + '<section class="is-page" data-p="2"><div class="is-hero"><div class="is-kicker">Step 2 &middot; the style</div><h1 class="is-q">What should it look like?</h1>'
    + '<div class="is-qs">Pick any styles, a light and a framing. With several styles, each image can take a different one.</div></div>'
    + '<div class="is-bottom"><div class="is-glass is-card"><div class="is-lab"><span>Style</span><label class="is-tog" title="Each image takes the next style in turn, instead of all styles in every image"><input type="checkbox" data-o="mix"> One style per image</label></div><div class="is-chips" data-o="styles"></div>'
    + '<div class="is-lab"><span>Light</span></div><div class="is-chips" data-o="light"></div>'
    + '<div class="is-lab"><span>Framing</span></div><div class="is-chips" data-o="frame"></div>'
    + '<div class="is-read" data-o="reads"></div></div>'
    + '<div class="is-nav"><button class="is-back" data-back="1">' + BACK + 'Back</button><button class="is-next" data-o="go2">Next' + ARROW + '</button></div></div></section>'
    // step 3
    + '<section class="is-page" data-p="3"><div class="is-hero"><div class="is-kicker">Step 3 &middot; the set</div><h1 class="is-q">How many, what shape?</h1>'
    + '<div class="is-qs">Each image starts from its own seed: more images, more versions of the same idea to choose from.</div></div>'
    + '<div class="is-bottom"><div class="is-glass is-card"><div class="is-stack">'
    + '<div class="is-f"><span>Images</span><div class="is-seg is-even" style="--n:6" data-o="cnt"></div></div>'
    + '<div class="is-f"><span>Shape</span><div class="is-seg is-even" style="--n:4" data-o="shape"></div></div></div>'
    + '<div class="is-hint" data-o="cuthint"></div></div>'
    + '<div class="is-msg" data-o="msg" style="display:none"></div>'
    + '<div class="is-nav"><button class="is-back" data-back="2">' + BACK + 'Back</button><span class="is-hint-w" data-o="sum"></span>'
    + '<button class="is-next" data-o="go3">' + PIC + 'Create the images</button></div></div></section>'
    // run
    + '<section class="is-page" data-p="run"><div class="is-hero"><div class="is-kicker" data-o="rkick">Starting</div><h1 class="is-q" data-o="rphase">Creating' + ELL + '</h1>'
    + '<div class="is-qs" data-o="rdetail"></div></div>'
    + '<div class="is-bottom" style="flex:1;justify-content:flex-end">'
    + '<div class="is-glass is-card"><div style="display:flex;align-items:center;gap:10px"><div class="is-pulse" data-o="pulse"></div><div class="is-prog"><div data-o="bar"></div></div>'
    + '<b data-o="pct" style="font-variant-numeric:tabular-nums;color:#181a33">0%</b></div><div class="is-thumbs" data-o="thumbs"></div><div class="is-tags" data-o="rsum"></div><div class="is-ev" data-o="events"></div></div>'
    + '<div class="is-nav" data-o="after"><button class="is-back" data-o="relook" title="The same subject in another style, light or framing">Change the style</button>'
    + '<button class="is-back" data-o="more" title="The same settings with the next seeds: new, different images">New takes</button>'
    + '<button class="is-next" data-o="newtext" title="Clear the subject and describe a new one; the style and the set stay">Something else' + ARROW + '</button></div>'
    + '<span class="is-hint-w">See, keep and download the images in <b>2 &middot; Your images</b>.</span></div></section>'
    // settings drawer
    + '<div class="is-veil" data-o="veil"></div><aside class="is-drawer" data-o="drawer"><div class="is-dh">' + GEAR + 'Settings</div><div class="is-db">'
    + '<div class="is-f"><span>Model</span><div style="display:flex;flex-direction:column;gap:8px" data-o="models"></div></div>'
    + '<div class="is-f"><span>Run on</span><div class="is-seg" data-o="acc"></div><div class="is-hint">Auto: a Tenstorrent card, else an NVIDIA GPU, else the CPU (on a CPU, images are 768 px and take longer).</div></div>'
    + '<div class="is-f"><span>Quantization</span><div class="is-seg is-even" style="--n:4" data-o="quant"></div><div class="is-read" data-o="qinfo"></div></div>'
    + '<div class="is-f"><span>File</span><div class="is-seg" data-o="fmt"></div></div>'
    + '<div class="is-row"><div class="is-f"><span>First seed (0 = random)</span><input type="number" min="0" max="2147483647" step="1" data-o="seed" style="width:150px"></div>'
    + '<div class="is-f"><span>Steps (0 = model\'s)</span><input type="number" min="0" max="150" step="1" data-o="steps" style="width:110px"></div>'
    + '<div class="is-f"><span>Guidance (0 = model\'s)</span><input type="number" min="0" max="30" step="0.5" data-o="guid" style="width:110px"></div></div>'
    + '<div class="is-f"><span>Avoid (negative prompt)</span><input type="text" data-o="neg"></div>'
    + '</div><button class="is-done" data-o="done">Done</button></aside>'
    + '</div>';
  function o(key) { return ctx.el.querySelector('[data-o="' + key + '"]'); }
  function all(sel) { return Array.prototype.slice.call(ctx.el.querySelectorAll(sel)); }
  var root = ctx.el.querySelector('.is');

  // ---------- pages, gear
  function show(p) {
    page = p; persist();
    all('.is-page').forEach(function (s) { s.classList.toggle('on', String(s.getAttribute('data-p')) === String(p)); });
    all('.is-dot').forEach(function (d) { d.classList.toggle('on', +d.getAttribute('data-d') === +p); d.style.display = p === 'run' ? 'none' : ''; });
    if (p === 1) setTimeout(function () { try { o('text').focus(); } catch (e) {} }, 30);
    if (p === 2) drawLook();
    if (p === 3) drawCut();
    refresh();
  }
  all('[data-back]').forEach(function (b) { b.onclick = function () { show(+b.getAttribute('data-back')); }; });
  function setGear(on) { gear = on; o('drawer').classList.toggle('on', on); o('veil').classList.toggle('on', on); o('gear').classList.toggle('on', on); if (on) drawGear(); }
  o('gear').onclick = function () { setGear(!gear); };
  o('mname').onclick = function () { setGear(true); };
  o('veil').onclick = o('done').onclick = function () { setGear(false); };
  function header() {
    var m = BY[st.model];
    o('mname').querySelector('b').textContent = m.name + ' ' + DOT + ' ' + m.size;
    o('mname').querySelector('span').textContent = [m.tag, pick(ACCS, st.accelerator)[1]].concat(st.quant !== 'original' ? [pick(QUANTS, st.quant)[1]] : []).concat([m.lic]).join(' ' + DOT + ' ');
  }
  function seg(host, list, val, onpick) {
    host.innerHTML = list.map(function (x, i) { return '<button type="button" data-i="' + i + '" class="' + (String(x[0]) === String(val) ? 'on' : '') + '">' + (x[3] || '') + esc(x[1]) + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</button>'; }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('button'), function (b) { b.onclick = function () { onpick(list[+b.getAttribute('data-i')][0]); }; });
  }
  function drawQuant() {                             // the stored format, the size at each setting, and whether it is worth it
    var m = BY[st.model], cpu = st.accelerator === 'CPU', b = cpu ? 4 : 2, base = qsize(m, 'original', b);
    seg(o('quant'), QUANTS.map(function (q) {
      var na = q[0] === 'w4' && cpu;
      return [q[0], q[1], na ? 'GPU only' : (q[0] === 'original' ? '' : U(8776) + ' ') + gbs(qsize(m, q[0], b))];
    }), st.quant, function (v) { st.quant = v; persist(); drawGear(); header(); });
    var name = m.name === 'Auto' ? 'Vega' : m.name, disk = qsize(m, 'original', m.fmt === 'FP32' ? 4 : 2);
    var q8 = qsize(m, 'w8', 2) / qsize(m, 'original', 2), q4 = qsize(m, 'w4', 2) / qsize(m, 'original', 2);
    var t = '<b>' + esc(name) + '</b> is stored in <b>' + m.fmt + '</b>: ' + gbs(disk) + ' of weights. ';
    t += cpu ? 'On a CPU it runs in FP32: ' + gbs(base) + ' of memory; 8-bit makes that about ' + gbs(qsize(m, 'w8', 4)) + ' (4-bit needs an NVIDIA GPU). '
      : 'On an NVIDIA GPU it runs in ' + m.fmt + ' and needs about ' + m.vram + ' GB of GPU memory: about ' + Math.ceil(m.vram * q8) + ' GB with 8-bit, ' + Math.ceil(m.vram * q4) + ' GB with 4-bit' + (st.accelerator === 'auto' ? ' (on a CPU, FP32: ' + gbs(qsize(m, 'original', 4)) + ')' : '') + '. ';
    t += cpu ? 'Worth it when the computer is short of memory; images look almost the same.'
      : m.vram <= 8 ? 'It already fits an 8 GB GPU such as the RTX 3070: keep Original, quantize only on a smaller GPU.'
      : 'Worth it on a GPU under ' + m.vram + ' GB: instead of offloading parts to the computer\'s memory (slow), 8-bit or 4-bit can keep it whole on the GPU.';
    t += ' The VAE stays as it is; quality drops a little with 8-bit, more with 4-bit.';
    o('qinfo').innerHTML = t;
  }
  function drawGear() {
    o('models').innerHTML = MODELS.map(function (m, i) { return '<button type="button" class="is-m' + (m.id === st.model ? ' on' : '') + '" data-m="' + i + '"><b>' + esc(m.name + ' ' + DOT + ' ' + m.size + ' ' + DOT + ' ' + m.tag) + '</b><span>' + esc(m.note) + '</span><span>' + esc([m.fmt + ' ' + gbs(qsize(m, 'original', 2)), m.hw, m.lic].join(' ' + DOT + ' ')) + '</span></button>'; }).join('');
    all('[data-m]').forEach(function (b) { b.onclick = function () { st.model = MODELS[+b.getAttribute('data-m')].id; persist(); drawGear(); header(); drawCut(); }; });
    seg(o('acc'), ACCS, st.accelerator, function (v) { st.accelerator = v; if (v === 'CPU' && st.quant === 'w4') st.quant = 'w8'; persist(); drawGear(); header(); });
    seg(o('fmt'), FORMATS, st.format, function (v) { st.format = v; persist(); drawGear(); });
    drawQuant();
    o('seed').value = st.seed; o('steps').value = st.steps; o('guid').value = st.guidance; o('neg').value = st.negative;
  }
  o('seed').addEventListener('input', function () { st.seed = Math.max(0, Math.floor(+o('seed').value || 0)); persist(); });
  o('steps').addEventListener('input', function () { st.steps = Math.max(0, Math.min(150, Math.floor(+o('steps').value || 0))); persist(); });
  o('guid').addEventListener('input', function () { st.guidance = Math.max(0, Math.min(30, +o('guid').value || 0)); persist(); });
  o('neg').addEventListener('input', function () { st.negative = o('neg').value; persist(); });

  // ---------- step 1
  var tx = o('text');
  tx.value = st.text;
  function grow() { tx.style.height = 'auto'; tx.style.height = Math.min(200, tx.scrollHeight) + 'px'; }
  function syncText() {
    var n = String(st.text || '').trim().length;
    o('count').textContent = n ? n + ' character' + (n === 1 ? '' : 's') : '';
    o('go1').disabled = !n;
    all('[data-o="ideas"] .is-chip').forEach(function (b, i) { b.classList.toggle('on', IDEAS[i][1] === st.text); });
  }
  tx.addEventListener('input', function () { st.text = tx.value; grow(); syncText(); persist(); });
  tx.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); start(); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (String(st.text).trim()) show(2); }
  });
  o('go1').onclick = function () { if (String(st.text).trim()) show(2); };
  IDEAS.forEach(function (it) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'is-chip'; b.textContent = it[0]; b.title = it[1];
    b.onclick = function () { st.text = it[1]; tx.value = it[1]; grow(); syncText(); persist(); };
    o('ideas').appendChild(b);
  });

  // ---------- step 2: the style
  function chips(host, list, isOn, onclick) {
    host.innerHTML = list.map(function (x, i) { return '<button type="button" class="is-chip' + (isOn(x[0]) ? ' on' : '') + '" data-i="' + i + '" title="' + esc(x[1] || 'Leave it to the model') + '">' + esc(x[0]) + '</button>'; }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('button'), function (b) { b.onclick = function () { onclick(list[+b.getAttribute('data-i')][0]); }; });
  }
  function mixing() { return !!st.mix && st.styles.length > 1; }
  function base() {                                  // the subject, the light and the framing (and the styles, unless one per image)
    var bits = [String(st.text || '').replace(/\s*[\r\n]+\s*/g, ' ').trim().replace(/[.,;\s]+$/, '')];
    if (!mixing()) st.styles.forEach(function (s) { var x = pick(STYLES, s); if (x[0] === s) bits.push(x[1]); });
    var l = pick(LIGHT, st.light)[1], f = pick(FRAME, st.frame)[1];
    if (l) bits.push(l); if (f) bits.push(f);
    return bits.filter(function (x) { return x; }).join(', ');
  }
  function variations() { return mixing() ? st.styles.map(function (s) { return pick(STYLES, s)[1]; }) : []; }
  function drawLook() {
    chips(o('styles'), STYLES, function (k) { return st.styles.indexOf(k) >= 0; }, function (k) { var i = st.styles.indexOf(k); if (i >= 0) st.styles.splice(i, 1); else st.styles.push(k); persist(); drawLook(); });
    chips(o('light'), LIGHT, function (k) { return k === st.light; }, function (k) { st.light = k; persist(); drawLook(); });
    chips(o('frame'), FRAME, function (k) { return k === st.frame; }, function (k) { st.frame = k; persist(); drawLook(); });
    o('mix').checked = !!st.mix; o('mix').disabled = st.styles.length < 2;
    var v = variations();
    o('reads').innerHTML = '<b>The model reads:</b> ' + esc(base() || ELL) + (v.length ? '<br><b>then, image by image:</b> ' + esc(v.join(' / ')) : '');
  }
  o('mix').addEventListener('change', function () { st.mix = o('mix').checked; persist(); drawLook(); });
  o('go2').onclick = function () { show(3); };

  // ---------- step 3: how many, what shape
  function shapeIcon(w, h) { var k = 18 / Math.max(w, h); return '<span class="is-shbox"><span class="is-shape" style="width:' + Math.round(w * k) + 'px;height:' + Math.round(h * k) + 'px"></span></span>'; }
  function drawCut() {
    seg(o('cnt'), COUNTS.map(function (k) { return [k, String(k)]; }), st.count, function (v) { st.count = v; persist(); drawCut(); });
    seg(o('shape'), SHAPES.map(function (s) { return [s[0], s[0], s[3] + ' ' + DOT + ' ' + s[1] + TIMES + s[2], shapeIcon(s[1], s[2])]; }), st.shape, function (v) { st.shape = v; persist(); drawCut(); });
    var s = pick(SHAPES, st.shape), v = variations();
    o('cuthint').textContent = st.count + ' image' + (st.count > 1 ? 's' : '') + ' of ' + s[1] + TIMES + s[2] + ' px' + (v.length ? ', ' + v.length + ' styles in turn' : '') + '. On a CPU the images take longer: Vega RT makes each in a few seconds.';
    o('sum').textContent = st.count + ' ' + TIMES + ' ' + st.shape.toLowerCase() + ' ' + DOT + ' ' + BY[st.model].name;
  }

  // ---------- run
  function params(seedFrom) {
    var s = pick(SHAPES, st.shape);
    var gen = { prompt: base(), variations: variations().join('\n'), count: Math.max(1, Math.floor(+st.count || 1)), model: st.model,
      seed: seedFrom != null ? seedFrom : Math.max(0, Math.floor(+st.seed || 0)), steps: +st.steps || 0, guidance: +st.guidance || 0,
      width: s[1], height: s[2], negative: String(st.negative || ''), accelerator: st.accelerator, format: st.format, quant: QV[st.quant] };
    var out = {}; out[GEN] = gen; return out;
  }
  function say(t) { o('msg').textContent = t; o('msg').style.display = t ? '' : 'none'; }
  function start(seedFrom) {
    if (busy) return;
    if (ctx.run && ctx.run.active) { say('Run #' + ctx.run.id + ' is still going: the next one can start when it ends.'); show('run'); return; }
    if (!String(st.text || '').trim()) { show(1); return; }
    say(''); busy = true;
    var p = params(seedFrom);
    lastRun = { model: BY[st.model].name + (st.quant !== 'original' ? ' ' + DOT + ' ' + pick(QUANTS, st.quant)[1] : ''), count: p[GEN].count, shape: st.shape, seed: p[GEN].seed };
    persist(true); show('run'); events = []; seen = {};
    ctx.run({ params: p }).then(function () { busy = false; refresh(); }, function (e) { busy = false; say(e && e.message ? e.message : 'Could not start the run.'); show(3); });
  }
  o('go3').onclick = function () { start(); };
  o('more').onclick = function () {                 // the next seeds: new images of the same idea
    var b = lastRun && lastRun.seed ? lastRun.seed : Math.max(1, +st.seed || 1);
    st.seed = b + (lastRun ? lastRun.count : st.count); persist(); start(st.seed);
  };
  o('relook').onclick = function () { show(2); };
  o('newtext').onclick = function () { st.text = ''; tx.value = ''; grow(); syncText(); persist(); show(1); };
  o('badge').onclick = function () { show('run'); };
  ctx.el.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && gear) setGear(false);
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target !== tx) { e.preventDefault(); start(); }
  });

  // live state of the run, from the Text to image block's telemetry: download, step, image, generate
  var events = [], seen = {}, runShown = null;
  // When a run starts, the view keeps the previous run's data until the new run sends some: that data is not the new run's.
  var stale = { run: null, sig: null };
  function sigOf(stream) { var s = stream && stream[0]; return s ? String(s.id) + '|' + s.channel + '|' + JSON.stringify(s.data || '').slice(0, 160) : ''; }
  function freshStatus() {
    var run = String((ctx.run && ctx.run.id) || ''), stream = ((ctx.input('status') || {}).stream || []);
    if (stale.run === null) stale.run = run;
    else if (run !== stale.run) { stale.run = run; stale.sig = sigOf(stream) || null; }
    if (stale.sig && sigOf(stream) !== stale.sig) stale.sig = null;
    return stale.sig ? [] : stream;
  }
  function live() {
    var s = { dl: null, made: 0, of: 0, step: null, pics: [], last: null };
    freshStatus().forEach(function (it) {
      var d = it.data || {};
      if (it.channel === 'download') { s.dl = d; s.last = 'download'; }
      else if (it.channel === 'step') {
        if (+d.image && +d.image <= s.made) { s.made = 0; s.pics = []; s.restarted = true; }   // the task started again (another attempt)
        s.step = d; s.of = Math.max(s.of, +d.of || 0); s.last = 'step';
      }
      else if (it.channel === 'generate') { s.made = Math.max(s.made, +d.i || 0); s.of = Math.max(s.of, +d.of || 0); s.lastSecs = d.seconds; s.last = 'generate'; }
      else if (it.channel === 'image' && typeof d.image === 'string') { s.pics.push(d.image); s.of = Math.max(s.of, +d.of || 0); s.made = Math.max(s.made, +d.i || 0); }
    });
    return s;
  }
  function note(t) { if (t && !seen[t]) { seen[t] = 1; events.push(t); } }
  var active = false, thumbsShown = 0;
  function refresh() {
    active = !!(busy || (ctx.run && ctx.run.active));
    if (ctx.run && ctx.run.id !== runShown) { runShown = ctx.run.id; events = []; seen = {}; thumbsShown = -1; }
    var s = live(), r = ctx.run || {};
    var failed = !active && ['failed', 'canceled', 'lost'].indexOf(r.status) >= 0;
    var done = !active && r.status === 'succeeded';
    var of = s.of || (lastRun && lastRun.count) || 0;
    var pct = s.step && +s.step.percent ? Math.max(+s.step.percent, s.made ? 5 + 94 * s.made / Math.max(1, of) : 0) : typeof r.progress === 'number' && r.progress > 0 ? r.progress
      : s.made ? 5 + 94 * s.made / Math.max(1, of) : s.dl && s.dl.of_gb ? 5 * Math.min(1, s.dl.gb / s.dl.of_gb) : 0;
    if (done) pct = 100;
    var phase, detail;
    if (failed) { phase = 'Run ' + r.status; detail = r.note || 'Open the run log for the details.'; }
    else if (done) { phase = 'Done'; var nd = s.made || of; detail = (nd ? nd + ' image' + (nd === 1 ? '' : 's') + ' ready' : 'Ready') + ': keep the best, trash the rest.'; }
    else if (!active) { phase = 'Ready'; detail = ''; }
    else if (s.made && of && s.made >= of) { phase = 'Finishing' + ELL; detail = 'All ' + of + ' image' + (of > 1 ? 's are' : ' is') + ' made: saving the files.'; }
    else if (s.step && (s.last === 'step' || s.last === 'generate')) { var k = Math.max(+s.step.image || 1, s.made + 1); phase = 'Image ' + Math.min(k, of || k) + (of ? ' of ' + of : '') + ELL; detail = s.last === 'step' ? 'Step ' + s.step.step + ' of ' + s.step.steps + (s.made ? '. The finished ones are in Your images.' : '.') : 'The last one took ' + (s.lastSecs || 0) + ' s.'; }
    else if (s.dl && s.last === 'download') { phase = 'Downloading the model' + ELL; detail = s.dl.gb + ' of ' + s.dl.of_gb + ' GB: only the first time on this worker.'; }
    else if (r.status === 'queued' || r.status === 'waiting' || !r.id) { phase = 'Waiting for a worker' + ELL; detail = r.note || 'The run starts as soon as a worker is free.'; }
    else { phase = 'Loading the model' + ELL; detail = r.note || 'The first image of a run takes the longest.'; }
    if (s.dl && s.dl.of_gb) note('Model download: ' + s.dl.of_gb + ' GB');
    if (s.restarted) note('The worker stopped answering: the run started again');
    for (var k2 = 1; k2 <= s.made; k2++) note('Image ' + k2 + ' of ' + of + ' made');
    if (s.pics.length !== thumbsShown) {             // the last pictures, small
      thumbsShown = s.pics.length; o('thumbs').innerHTML = '';
      s.pics.slice(-8).reverse().forEach(function (u) { var im = document.createElement('img'); im.src = u; im.alt = ''; o('thumbs').appendChild(im); });
    }
    o('badge').style.display = active && page !== 'run' ? '' : 'none';
    o('badge').textContent = 'Run #' + (r.id || '') + ' ' + DOT + ' ' + Math.round(pct) + '%';
    o('go3').disabled = active;
    o('after').style.display = active ? 'none' : '';
    o('pulse').style.display = active ? '' : 'none';
    o('rkick').textContent = r.id ? 'Run #' + r.id + (r.status ? ' ' + DOT + ' ' + r.status : '') : 'Starting';
    o('rphase').textContent = phase; o('rdetail').textContent = detail;
    o('bar').style.width = Math.round(pct) + '%'; o('pct').textContent = Math.round(pct) + '%';
    var tags = lastRun ? [lastRun.model, lastRun.count + ' ' + TIMES + ' ' + String(lastRun.shape).toLowerCase(), 'seeds ' + lastRun.seed + (lastRun.count > 1 ? U(8211) + (lastRun.seed + lastRun.count - 1) : '')] : [];
    o('rsum').innerHTML = tags.map(function (t) { return '<span class="is-tag">' + esc(t) + '</span>'; }).join('');
    o('events').innerHTML = '';
    events.slice(-5).reverse().forEach(function (t) { var x = document.createElement('div'); x.textContent = DOT + ' ' + t; o('events').appendChild(x); });
    if (active) kick();
  }
  function theme() { root.classList.toggle('dk', ctx.theme === 'dark'); }
  ctx.on('update', function () { theme(); refresh(); });
  ctx.on('run', function () { if (ctx.run && ctx.run.active && page !== 'run') show('run'); else refresh(); });
  try { ctx.on('theme', theme); } catch (e) {}
  timers.push(setInterval(theme, 1500));
  timers.push(setInterval(function () { if (active) refresh(); }, 2000));

  // ---------- wavy rings around the logo: fast while creating
  var lg = o('logo'), cv = document.createElement('canvas'); cv.className = 'is-ring'; root.insertBefore(cv, lg.nextSibling);
  var g2 = cv.getContext('2d'), raf = 0, lastF = 0, lastT = performance.now(), energy = 0, ph = [0, 0, 0];
  function drawRing() {
    var b = root.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, W = Math.round(b.width * dpr), H = Math.round(b.height * dpr);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g2.clearRect(0, 0, W, H);
    var lb = lg.style.display === 'block' ? lg.getBoundingClientRect() : null; if (lb && (!lb.width || !lb.height)) lb = null;
    var cx = (lb ? lb.left + lb.width / 2 - b.left : b.width / 2) * dpr, cy = (lb ? lb.top + lb.height / 2 - b.top : b.height / 2) * dpr;
    var R = (lb ? Math.max(lb.width, lb.height) / 2 * 1.08 + 16 : Math.min(b.width, b.height) * 0.24) * dpr, e = energy;
    var cols = ['255,255,255', '255,150,170', '150,175,255'];
    for (var k = 2; k >= 0; k--) {
      var amp = (4 + 18 * e) * dpr, rk = R + k * 11 * dpr, p = ph[k];
      g2.beginPath();
      for (var i = 0; i <= 200; i++) {
        var a = i / 200 * Math.PI * 2;
        var w = Math.sin(a * (5 + k) + p) * 0.55 + Math.sin(a * (9 + 2 * k) - p * 1.4) * 0.3 + Math.sin(a * 3 + p * 0.45 + k * 2) * 0.15;
        var r = rk + w * amp, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i) g2.lineTo(x, y); else g2.moveTo(x, y);
      }
      g2.closePath();
      g2.strokeStyle = 'rgba(' + cols[k] + ',' + ((k ? 0.5 : 0.9) * e).toFixed(3) + ')';
      g2.lineWidth = (k ? 1.6 : 2.6) * dpr; g2.shadowColor = 'rgba(255,255,255,.55)'; g2.shadowBlur = (k ? 6 : 16) * dpr * e;
      g2.stroke();
    }
  }
  function frame(now) {
    raf = 0; if (!alive || !cv.isConnected) return;
    var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    var gen = active && page === 'run', want = gen ? 1 : 0;
    energy += (want - energy) * (want > energy ? 0.08 : 0.05);
    for (var k = 0; k < 3; k++) ph[k] += dt * (gen ? 3.4 : 1.5) * (1 + k * 0.3);
    if (energy > 0.01) { if (now - lastF > 30) { lastF = now; drawRing(); } } else { energy = 0; g2.clearRect(0, 0, cv.width, cv.height); }
    if (gen || energy > 0) raf = requestAnimationFrame(frame);
  }
  function kick() { if (alive && !raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
  timers.push(setInterval(kick, 400));
  window.__imageStudio = { dispose: function () {
    alive = false; timers.forEach(clearInterval); if (raf) cancelAnimationFrame(raf); raf = 0;
    try { if (root && root.parentNode) root.parentNode.removeChild(root); } catch (e) {}
  } };

  try {
    var lgA = ctx.assets && ctx.assets.find(['textures/esacode-logo.png', 'esacode-logo.png']);
    if (lgA) Promise.resolve(ctx.assets.url(lgA)).then(function (u) { if (u) { lg.src = u; lg.style.display = 'block'; } }).catch(function () {});
  } catch (e) {}

  header(); syncText(); grow(); theme();
  if (ctx.run && ctx.run.active) page = 'run';
  if (page === 'run' && !(ctx.run && ctx.run.id)) page = 1;
  show(page);
}
