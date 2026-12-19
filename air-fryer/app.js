// MIND Air Fryer Kitchen. Plain JavaScript, no frameworks. Everything is saved on this device only.
(function () {
  'use strict';

  var KEY = 'mind-airfryer-v1';
  var RECIPE = {};
  AF.recipes.forEach(function (r) { RECIPE[r.id] = r; });
  var PLAN = {};
  AF.plans.forEach(function (p) { PLAN[p.id] = p; });
  var ALLERGEN = {};
  AF.allergens.forEach(function (a) { ALLERGEN[a.id] = a; });
  var CAT = {};
  AF.cats.forEach(function (c) { CAT[c[0]] = c[1]; });
  var F = { 40: 105, 150: 300, 160: 325, 170: 340, 180: 350, 190: 375, 200: 400 };

  // ---------- Saving ----------
  var storageOk = true;
  function blank() { return { v: 1, profile: null, favs: [], shop: [], timer: null }; }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var s = JSON.parse(raw), b = blank();
      for (var k in b) if (!(k in s)) s[k] = b[k];
      return s;
    } catch (e) { storageOk = false; return blank(); }
  }
  var S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; }
    catch (e) { storageOk = false; toast('Couldn\'t save on this device. Is private browsing on?'); }
  }

  // ---------- Helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function temp(c) { return c + '°C (' + (F[c] || Math.round((c * 9 / 5 + 32) / 5) * 5) + '°F)'; }
  // Turns "200°C" written inside text into "200°C (400°F)".
  function withF(s) { return s.replace(/(\d{2,3})°C(?! \()/g, function (m, c) { return temp(+c); }); }
  function clock(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); }

  // ---------- Allergies and dislikes ----------
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function matches(text, w) { return new RegExp('(^|[^a-z])' + reEsc(w) + '(s|es)?(?![a-z])', 'i').test(text); }
  function termForms(t) {
    t = t.toLowerCase().trim();
    var out = [t];
    if (/es$/.test(t) && t.length > 4) out.push(t.slice(0, -2));
    if (/s$/.test(t) && t.length > 3) out.push(t.slice(0, -1));
    return out.filter(function (x, i) { return x && out.indexOf(x) === i; });
  }
  // The reason an item is hidden for this person, or '' if it is fine.
  function blockedBy(tags, text) {
    var p = S.profile;
    if (!p) return '';
    text = (text || '').toLowerCase();
    for (var i = 0; i < p.allergies.length; i++) {
      var a = ALLERGEN[p.allergies[i]];
      if (!a) continue;
      if (tags && tags.indexOf(a.id) >= 0) return a.name;
      var t = text;
      (a.except || []).forEach(function (x) { t = t.split(x).join(' '); });
      for (var j = 0; j < a.words.length; j++) if (matches(t, a.words[j])) return a.name;
    }
    var terms = p.custom.concat(p.dislikes);
    for (var k = 0; k < terms.length; k++) {
      var forms = termForms(terms[k]), tt = text;
      if (!/oil/i.test(terms[k])) tt = tt.split('olive oil').join(' ');
      for (var m = 0; m < forms.length; m++) if (matches(tt, forms[m])) return terms[k];
    }
    return '';
  }
  function recipeText(r) { return r.name + ' ' + r.ingredients.join(' ') + ' ' + r.serve; }
  function recipeBlocked(r) { return blockedBy(r.tags, r.name + ' ' + r.ingredients.join(' ')); }

  // ---------- Toast ----------
  var toastTimer;
  function toast(msg, undo) {
    var t = $('toast');
    t.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" id="undo">Undo</button>' : '');
    t.hidden = false;
    if (undo) $('undo').onclick = function () { undo(); t.hidden = true; };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, undo ? 6000 : 3500);
  }

  // ---------- Views ----------
  var ui = { cat: 'all', q: '', favOnly: false, draft: null, resetArmed: false, open: {} };

  function band(title, opts) {
    opts = opts || {};
    return '<header class="band">' +
      (opts.back ? '<a class="back" href="#' + opts.back + '">‹ Back</a>' : '') +
      (opts.hello ? '<div class="hello">' + esc(opts.hello) + '</div>' : '') +
      '<h1>' + esc(title) + '</h1>' + (opts.extra || '') + '</header>';
  }
  function mindIcons(r) { return r.mind.map(function (k) { return AF.groups[k].icon; }).join(' '); }
  function mindNames(r) { return r.mind.map(function (k) { return AF.groups[k].name; }).join(', '); }
  function mainTemp(r) {
    var ts = r.steps.filter(function (s) { return s.temp; }).map(function (s) { return s.temp; });
    return ts.length ? Math.max.apply(null, ts) : 0;
  }

  function viewRecipes() {
    var visible = [], hidden = 0, q = ui.q.toLowerCase().trim();
    AF.recipes.forEach(function (r) {
      if (recipeBlocked(r)) { hidden++; return; }
      if (ui.cat === 'batch' ? !r.batch : ui.cat !== 'all' && r.cat !== ui.cat) return;
      if (ui.favOnly && S.favs.indexOf(r.id) < 0) return;
      if (q && recipeText(r).toLowerCase().indexOf(q) < 0) return;
      visible.push(r);
    });
    var hello = S.profile.name ? 'Hi ' + S.profile.name : '';
    var h = band('Recipes', { hello: hello, extra: '<p class="hint">Easy MIND diet meals for the air fryer. ' + plural(AF.recipes.length - hidden, 'recipe fits', 'recipes fit') + ' your list.</p>' });
    h += '<div class="search"><input type="search" id="q" placeholder="Search, e.g. salmon or chicken" value="' + esc(ui.q) + '" aria-label="Search recipes"></div>';
    h += '<div class="scroll"><div class="chips">' + AF.cats.map(function (c) {
      return '<button type="button" class="chip" data-act="cat" data-id="' + c[0] + '" aria-pressed="' + (ui.cat === c[0]) + '">' + c[1] + '</button>';
    }).join('') + '<button type="button" class="chip" data-act="favs" aria-pressed="' + ui.favOnly + '">♥ Saved</button></div></div>';
    h += '<div id="results">';
    if (!visible.length) h += '<p class="pad muted" style="margin-top:16px">No recipes match. Try another word, or tap All.</p>';
    h += '<ul class="list">' + visible.map(function (r) {
      return '<li><a class="rcard" href="#recipe-' + r.id + '"><b>' + esc(r.name) + (S.favs.indexOf(r.id) >= 0 ? ' <span class="fav" aria-label="saved">♥</span>' : '') + '</b>' +
        '<span class="meta">' + r.mins + ' min · ' + esc(r.makes) + (r.batch ? ' · <span class="batch">Batch</span>' : '') + '</span>' +
        '<div class="ics" aria-label="Good for: ' + esc(mindNames(r)) + '">' + mindIcons(r) + '</div></a></li>';
    }).join('') + '</ul>';
    if (hidden) h += '<p class="pad small muted" style="margin-top:14px">' + plural(hidden, 'recipe is', 'recipes are') + ' hidden because of your allergies or dislikes. You can change them under More.</p>';
    return h + '</div>';
  }

  function keepsText(k) {
    var out = [];
    if (k.fridge) out.push('Fridge: ' + plural(k.fridge, 'day', 'days'));
    if (k.freezer) out.push('Freezer: ' + plural(k.freezer, 'month', 'months'));
    if (k.jar) out.push('Airtight jar: ' + plural(k.jar, 'day', 'days'));
    return out.length ? out.join(' · ') : 'Best eaten fresh';
  }

  function viewRecipe(id) {
    var r = RECIPE[id];
    if (!r) return viewRecipes();
    var why = recipeBlocked(r), fav = S.favs.indexOf(r.id) >= 0, t = mainTemp(r);
    var h = band(r.name, { back: 'recipes', extra: '<p class="hint">' + CAT[r.cat] + ' · ' + r.mins + ' min · ' + esc(r.makes) + '</p>' });
    h += '<div class="detail">';
    if (why) h += '<div class="warn">This recipe contains ' + esc(why) + ', which is on your list.</div>';
    h += '<div class="facts">' +
      (t ? '<div><span>Heat</span><b>' + temp(t) + '</b></div>' : '') +
      '<div><span>Drawer</span><b>' + esc(r.drawer) + '</b></div>' +
      '<div><span>Keeps</span><b>' + esc(keepsText(r.keeps)) + '</b></div></div>';
    h += '<div class="btns"><a class="btn big wide" href="#cook-' + r.id + '-0">▶ Start cooking</a></div>';
    h += '<div class="btns"><button type="button" class="btn ghost" data-act="fav" data-id="' + r.id + '" aria-pressed="' + fav + '">' + (fav ? '♥ Saved' : '♡ Save') + '</button>' +
      '<button type="button" class="btn ghost" data-act="addshop" data-id="' + r.id + '">🛒 Add to shopping list</button></div>';
    h += '<h2>You need</h2><ul class="ing">' + r.ingredients.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    h += '<h2>Steps</h2><ol class="steps">' + r.steps.map(function (s) {
      return '<li>' + esc(withF(s.t)) + (s.min ? '<span class="settime">⏲ ' + temp(s.temp) + ' for ' + s.min + ' min</span>' : '') + '</li>';
    }).join('') + '</ol>';
    h += '<div class="why"><b>Make it a meal</b><br>' + esc(withF(r.serve)) + '</div>';
    h += '<div class="why soft"><b>Good for your brain</b><br>' + esc(r.why) + '<div class="chips" style="margin-top:8px">' + r.mind.map(function (k) {
      return '<span class="chip tag">' + AF.groups[k].icon + ' ' + AF.groups[k].name + '</span>';
    }).join('') + '</div></div>';
    return h + '</div>';
  }

  // Cook mode: one step at a time, big text, timers.
  function viewCook(id, n) {
    var r = RECIPE[id];
    if (!r) return viewRecipes();
    var total = r.steps.length;
    if (n >= total) {
      return '<div class="cook"><div class="cooktop"><a class="back" href="#recipe-' + r.id + '">✕ Close</a><span>' + esc(r.name) + '</span></div>' +
        '<div class="cookbody"><div class="stepno">All done</div><p class="steptext">Enjoy your meal.</p>' +
        '<div class="why"><b>Leftovers</b><br>' + esc(keepsText(r.keeps)) + '. Cool them and put them away within 2 hours.</div>' +
        '<div class="why"><b>Make it a meal</b><br>' + esc(withF(r.serve)) + '</div></div>' +
        '<div class="cooknav"><a class="btn ghost big" href="#cook-' + r.id + '-' + (total - 1) + '">‹ Back</a><a class="btn big" href="#recipe-' + r.id + '">Finish</a></div></div>';
    }
    var s = r.steps[n];
    var h = '<div class="cook"><div class="cooktop"><a class="back" href="#recipe-' + r.id + '">✕ Close</a><span>' + esc(r.name) + '</span></div>';
    h += '<div class="progress" aria-hidden="true">' + r.steps.map(function (x, i) { return '<i' + (i <= n ? ' class="on"' : '') + '></i>'; }).join('') + '</div>';
    h += '<div class="cookbody"><div class="stepno">Step ' + (n + 1) + ' of ' + total + '</div><p class="steptext">' + esc(withF(s.t)) + '</p>';
    if (s.min) {
      h += '<div class="setfryer"><span>Set the air fryer to</span><b>' + temp(s.temp) + '</b><b>' + s.min + ' minutes</b></div>';
      var running = S.timer && S.timer.recipe === r.id && S.timer.step === n;
      h += '<div class="btns center">' + (running ? '<button type="button" class="btn ghost big" data-act="stoptimer">Stop timer</button>'
        : '<button type="button" class="btn big" data-act="timer" data-id="' + r.id + '" data-n="' + n + '">⏱ Start ' + s.min + ' minute timer</button>') + '</div>';
      if (/halfway/i.test(s.t)) h += '<p class="small muted center">The app will remind you at halfway.</p>';
      h += '<p class="small muted center">The air fryer beeps when it\'s done too.</p>';
    }
    if (n === 0) h += '<details class="needs"><summary>What you need</summary><ul>' + r.ingredients.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>';
    h += '</div><div class="cooknav">' + (n > 0 ? '<a class="btn ghost big" href="#cook-' + r.id + '-' + (n - 1) + '">‹ Back</a>' : '<span></span>') +
      '<a class="btn big" href="#cook-' + r.id + '-' + (n + 1) + '">' + (n + 1 === total ? 'Done ✓' : 'Next ›') + '</a></div></div>';
    return h;
  }

  function viewBatch() {
    var h = band('Batch cook', { extra: '<p class="hint">Cook once, eat all week. Each plan gives you ready meals in the fridge or freezer.</p>' });
    h += '<ul class="list">' + AF.plans.map(function (p) {
      var blocked = p.recipes.filter(function (id) { return recipeBlocked(RECIPE[id]); }).length;
      return '<li><a class="rcard" href="#plan-' + p.id + '"><b>' + esc(p.name) + '</b><span class="meta">' + esc(p.time) + ' · ' + esc(p.gives) + '</span>' +
        (blocked ? '<span class="meta warnline">Has ' + plural(blocked, 'recipe', 'recipes') + ' that don\'t fit your list</span>' : '') + '</a></li>';
    }).join('') + '</ul>';
    h += '<h2>Good to have</h2><div class="pad"><ul class="plain">' +
      '<li>Containers with lids, in meal sizes</li><li>Freezer bags and a marker pen for labels</li>' +
      '<li>Silicone muffin cups and a small oven-safe dish that fits the drawer</li><li>A meat thermometer (about $15)</li></ul></div>';
    h += '<p class="pad small muted" style="margin-top:16px">Want to batch cook any recipe? Tap Batch cook on the Recipes page to see the ones that keep well.</p>';
    return h;
  }

  function viewPlan(id) {
    var p = PLAN[id];
    if (!p) return viewBatch();
    var h = band(p.name, { back: 'batch', extra: '<p class="hint">' + esc(p.time) + ' · ' + esc(p.gives) + '</p>' });
    h += '<p class="pad" style="margin-top:16px">' + esc(p.intro) + '</p>';
    h += '<h2>What you\'ll make</h2><ul class="list">' + p.recipes.map(function (rid) {
      var r = RECIPE[rid], why = recipeBlocked(r);
      return '<li><a class="rcard" href="#recipe-' + rid + '"><b>' + esc(r.name) + '</b><span class="meta">' + esc(r.makes) + ' · ' + esc(keepsText(r.keeps)) + '</span>' +
        (why ? '<span class="meta warnline">Contains ' + esc(why) + '. Skip this one or swap it for another recipe.</span>' : '') + '</a></li>';
    }).join('') + '</ul>';
    h += '<div class="btns"><button type="button" class="btn" data-act="addplan" data-id="' + p.id + '">🛒 Add all to shopping list</button></div>';
    h += '<h2>Cooking order</h2><ol class="steps">' + p.order.map(function (x) { return '<li>' + esc(withF(x)) + '</li>'; }).join('') + '</ol>';
    h += '<h2>Your week</h2><div class="weektable">' + p.week.map(function (w) {
      return '<div><b>' + esc(w[0]) + '</b><span>' + esc(withF(w[1])) + '</span></div>';
    }).join('') + '</div>';
    h += '<p class="pad small muted" style="margin-top:16px">Cook each recipe with its Start cooking button for step-by-step help and timers.</p>';
    return h;
  }

  function viewShop() {
    var h = band('Shopping list', { extra: '<p class="hint">Add a recipe or a batch plan, then tick things off as you shop.</p>' });
    if (!S.shop.length) {
      h += '<p class="pad" style="margin-top:18px">Your list is empty. Open a recipe and tap <b>Add to shopping list</b>.</p>';
      h += '<h2>Handy to always have</h2><div class="pad"><ul class="plain">' +
        '<li>Extra virgin olive oil, and olive oil spray</li><li>Tins of chickpeas, lentils, beans and salmon</li><li>Microwave brown rice pouches</li>' +
        '<li>Rolled oats and wholemeal bread</li><li>Frozen berries and frozen vegetables</li><li>Garlic, lemons, onions</li>' +
        '<li>Dried herbs, smoked paprika, cumin, cinnamon</li></ul></div>';
      return h;
    }
    var groups = [], by = {};
    S.shop.forEach(function (it) { if (!by[it.from]) { by[it.from] = []; groups.push(it.from); } by[it.from].push(it); });
    groups.forEach(function (g) {
      h += '<h2>' + esc(g) + '</h2>' + by[g].map(function (it) {
        return '<label class="check"><input type="checkbox" data-act="tick" data-id="' + it.id + '"' + (it.done ? ' checked' : '') + '><span>' + esc(it.text) + '</span></label>';
      }).join('');
    });
    h += '<div class="btns" style="margin-top:18px"><button type="button" class="btn ghost" data-act="cleardone">Remove ticked items</button>' +
      '<button type="button" class="btn ghost" data-act="sharelist">Send list</button>' +
      '<button type="button" class="btn danger" data-act="clearshop">Clear the list</button></div>';
    return h;
  }

  function viewBasics() {
    var h = band('Air fryer basics', { extra: '<p class="hint">Tap a topic to open it.</p>' });
    AF.basics.forEach(function (b, i) {
      h += '<details class="topic"' + (ui.open['b' + i] ? ' open' : '') + ' data-key="b' + i + '"><summary>' + esc(b.title) + '</summary><ul>' +
        b.items.map(function (x) { return '<li>' + withF(x) + '</li>'; }).join('') + '</ul></details>';
    });
    h += '<details class="topic"' + (ui.open.chart ? ' open' : '') + ' data-key="chart"><summary>Cooking times chart</summary>' +
      '<p class="small muted" style="margin:0 0 8px">For cooking without a recipe. Check a few minutes early.</p><div class="chart">' +
      AF.chart.map(function (c) {
        return '<div><b>' + esc(c[0]) + '</b><span>' + temp(c[1]) + ' · ' + esc(c[2]) + ' min' + (c[3] ? ' · ' + esc(c[3]) : '') + '</span></div>';
      }).join('') + '</div></details>';
    h += '<p class="pad small muted" style="margin-top:18px">Times are a guide. Every air fryer is a little different, so always check food is cooked through.</p>';
    return h;
  }

  function viewMore() {
    var h = band('More');
    h += '<ul class="menu">' +
      '<li><a href="#settings">My allergies, dislikes and text size</a></li>' +
      '<li><a href="#share">Share the app or add it to your home screen</a></li>' +
      '<li><a href="#about">About the MIND diet</a></li>' +
      '<li><a href="../">Open the full MIND Diet tracker</a></li>' +
      '</ul>';
    h += '<p class="pad small muted" style="margin-top:20px">Everything you enter stays on this device. Nothing is sent anywhere.</p>' +
      '<p class="pad small muted">General information only, not medical advice. Always check food labels for allergens.</p>';
    return h;
  }

  function viewAbout() {
    var h = band('About the MIND diet', { back: 'more' });
    h += '<div class="learn"><p class="pad" style="margin-top:16px">MIND stands for Mediterranean-DASH Intervention for Neurodegenerative Delay. Researchers at Rush University in Chicago put it together in 2015, choosing the foods most linked to a healthy brain as we age.</p>' +
      '<h2>Eat more of</h2><div class="pad"><ul class="plain">' +
      '<li>🥬 Leafy greens, 6 or more serves a week</li><li>🥕 Other vegetables, at least 1 a day</li><li>🫐 Berries, 2 or more a week</li>' +
      '<li>🌰 Nuts, 5 small handfuls a week</li><li>🫒 Olive oil as your main oil</li><li>🌾 Whole grains, 3 a day</li>' +
      '<li>🐟 Fish, at least once a week</li><li>🫘 Beans and lentils, 4 a week</li><li>🍗 Chicken or turkey, twice a week</li></ul></div>' +
      '<h2>Keep down</h2><div class="pad"><ul class="plain">' +
      '<li>Red and processed meat, under 4 meals a week</li><li>Butter, under 1 tablespoon a day</li><li>Cheese, under 1 serve a week</li>' +
      '<li>Pastries and sweets, under 5 a week</li><li>Fried and fast food, under 1 a week</li></ul></div>' +
      '<h2>What the research says</h2><p class="pad">Large studies that followed thousands of older adults for years found that people who ate closest to the MIND diet had slower memory decline and a lower risk of Alzheimer\'s. These studies show a strong link but can\'t prove the diet alone caused it. Being consistent matters more than being perfect, and even following it some of the time helped.</p>' +
      '<h2>Why an air fryer helps</h2><p class="pad">It cooks fish, chicken and vegetables quickly with a spoon of olive oil instead of deep frying, and it makes batch cooking easy, so a good meal is always ready.</p>' +
      '<div class="btns"><a class="btn ghost" href="../">Open the full MIND Diet tracker</a></div>' +
      '<p class="pad small muted" style="margin-top:12px">General information only, not medical advice. Talk to your doctor before big changes to your diet.</p></div>';
    return h;
  }

  function viewSettings(first) {
    var p = ui.draft;
    var h = first ? band('Welcome', { extra: '<p class="hint">Simple, brain-healthy recipes for your air fryer. Tell us what to leave out. It takes a minute and you can change it any time.</p>' })
      : band('My settings', { back: 'more' });
    if (first && ui.fromMind) h += '<div class="note">We filled this in from your MIND Diet app. Check it looks right.</div>';
    h += '<form id="setup" novalidate>';
    h += '<div class="field"><label for="name">Your first name <span class="muted">(optional)</span></label><input type="text" id="name" autocomplete="given-name" value="' + esc(p.name) + '" placeholder="e.g. Sam"></div>';
    h += '<div class="field"><span class="label">Allergies</span><p class="sub">Tap any that apply. Recipes with these are hidden.</p><div class="chips">' +
      AF.allergens.map(function (a) {
        return '<button type="button" class="chip" data-act="allergy" data-id="' + a.id + '" aria-pressed="' + (p.allergies.indexOf(a.id) >= 0) + '">' + a.name + '</button>';
      }).join('') + '</div></div>';
    h += listField('custom', 'Other allergies', 'Type a food and tap Add, e.g. honey or kiwi.', p.custom);
    h += listField('dislikes', 'Foods you don\'t like', 'These are hidden too, e.g. olives or Brussels sprouts.', p.dislikes);
    h += '<div class="field"><span class="label">Text size</span><div class="chips">' +
      [['m', 'Standard'], ['l', 'Large'], ['xl', 'Extra large']].map(function (z) {
        return '<button type="button" class="chip" data-act="size" data-id="' + z[0] + '" aria-pressed="' + (p.size === z[0]) + '">' + z[1] + '</button>';
      }).join('') + '</div></div>';
    h += '<div class="btns"><button type="submit" class="btn big wide">' + (first ? 'Show me the recipes' : 'Save') + '</button></div></form>';
    if (!first) h += '<div class="btns" style="margin-top:28px"><button type="button" class="btn danger" data-act="reset">' + (ui.resetArmed ? 'Tap again to delete everything' : 'Delete all my data') + '</button></div>';
    return h;
  }
  function listField(id, label, sub, items) {
    return '<div class="field"><label for="add-' + id + '">' + label + '</label><p class="sub">' + sub + '</p>' +
      '<div class="addrow"><input type="text" id="add-' + id + '" data-list="' + id + '" autocomplete="off"><button type="button" class="btn ghost" data-act="add" data-id="' + id + '">Add</button></div>' +
      '<div class="chips">' + items.map(function (t, i) {
        return '<span class="chip tag">' + esc(t) + '<button type="button" class="x" data-act="remove" data-id="' + id + '" data-n="' + i + '" aria-label="Remove ' + esc(t) + '">×</button></span>';
      }).join('') + '</div></div>';
  }

  function appUrl() { return location.href.split('#')[0]; }
  function viewShare() {
    var h = band('Share & install', { back: 'more' });
    h += '<h2>Add it to your home screen</h2><div class="card">' +
      '<b>iPhone or iPad (Safari)</b><ol class="small"><li>Tap the Share button (the square with an arrow pointing up).</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol>' +
      '<b>Android (Chrome)</b><p class="small">Tap the ⋮ menu at the top right, then <b>Add to Home screen</b>.</p></div>';
    h += '<h2>Share with family and friends</h2><p class="pad">Send them this link. Each person sets their own allergies and dislikes, and it all stays on their own device.</p>' +
      '<div class="pad"><input type="text" readonly id="link" value="' + esc(appUrl()) + '" aria-label="App link"></div>' +
      '<div class="btns"><button type="button" class="btn" data-act="sharelink">Share link</button><button type="button" class="btn ghost" data-act="copylink">Copy link</button></div>';
    return h;
  }

  // ---------- Timer ----------
  var audio = null, alarmLoop = null, halfDone = false;
  function beep(times) {
    if (!audio) return;
    try {
      for (var i = 0; i < times; i++) {
        var o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + i * 0.35;
        o.frequency.value = 880; o.type = 'sine';
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        o.connect(g); g.connect(audio.destination); o.start(t0); o.stop(t0 + 0.3);
      }
    } catch (e) {}
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }
  function startTimer(rid, n) {
    var r = RECIPE[rid], s = r.steps[n];
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); beep(0); } catch (e) {}
    S.timer = { recipe: rid, step: n, end: Date.now() + s.min * 60000, len: s.min * 60000, half: /halfway/i.test(s.t), label: r.name };
    halfDone = false;
    save(); render(); tick();
  }
  function stopTimer() { S.timer = null; save(); clearInterval(alarmLoop); alarmLoop = null; render(); }
  function tick() {
    var bar = $('timerbar'), t = S.timer;
    if (!t) { bar.hidden = true; document.body.classList.remove('hastimer'); return; }
    var left = (t.end - Date.now()) / 1000;
    bar.hidden = false; document.body.classList.add('hastimer');
    var link = '#cook-' + t.recipe + '-' + t.step;
    if (left <= 0) {
      bar.className = 'timerbar done';
      bar.innerHTML = '<a href="' + link + '"><b>Time\'s up!</b> ' + esc(t.label) + '</a><button type="button" data-act="stoptimer">OK</button>';
      if (!alarmLoop) { beep(3); var count = 0; alarmLoop = setInterval(function () { if (++count > 10) { clearInterval(alarmLoop); return; } beep(3); }, 4000); }
      return;
    }
    var halfway = t.half && left <= t.len / 2000;
    if (halfway && !halfDone) { halfDone = true; beep(2); toast('Halfway: shake the drawer or turn the food over.'); }
    bar.className = 'timerbar';
    bar.innerHTML = '<a href="' + link + '"><b>⏱ ' + clock(left) + '</b> ' + esc(t.label) + (halfway ? ' · halfway, shake or turn' : '') + '</a><button type="button" data-act="stoptimer">Stop</button>';
  }
  setInterval(tick, 1000);

  // Keep the screen on while cooking, where the device allows it.
  var lock = null;
  function wantLock(on) {
    if (!('wakeLock' in navigator)) return;
    if (on && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () {});
    if (!on && lock) { lock.release().catch(function () {}); lock = null; }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { wantLock(/^cook-/.test(route())); tick(); } });

  // ---------- Routing ----------
  function route() { return (location.hash || '#recipes').slice(1); }
  function navFor(r) {
    if (/^(recipe|cook)-/.test(r)) return 'recipes';
    if (/^plan-/.test(r)) return 'batch';
    if (r === 'settings' || r === 'share' || r === 'about') return 'more';
    return { recipes: 1, batch: 1, shop: 1, basics: 1, more: 1 }[r] ? r : 'recipes';
  }
  function fromMindApp() {
    try {
      var m = JSON.parse(localStorage.getItem('mind-diet-v1') || 'null');
      if (!m || !m.profile) return null;
      var p = m.profile;
      return { name: p.name || '', allergies: (p.allergies || []).filter(function (a) { return ALLERGEN[a]; }), custom: (p.custom || []).slice(), dislikes: (p.dislikes || []).slice(), size: 'm' };
    } catch (e) { return null; }
  }
  function freshDraft() {
    if (S.profile) return JSON.parse(JSON.stringify(S.profile));
    var m = fromMindApp();
    ui.fromMind = !!m;
    return m || { name: '', allergies: [], custom: [], dislikes: [], size: 'm' };
  }
  function applySize() {
    var z = (ui.draft && route() === 'settings' ? ui.draft.size : S.profile && S.profile.size) || 'm';
    document.documentElement.setAttribute('data-size', z);
  }

  function go(h) { if (route() === h) render(); else location.hash = h; }
  var lastRoute = null;
  function render() {
    var app = $('app'), nav = $('nav'), r = route(), h, m;
    if (!S.profile) {
      if (!ui.draft) ui.draft = freshDraft();
      nav.hidden = true;
      document.documentElement.setAttribute('data-size', ui.draft.size);
      app.innerHTML = viewSettings(true);
      return;
    }
    if (r === 'settings' && (lastRoute !== 'settings' || !ui.draft)) { ui.draft = freshDraft(); ui.resetArmed = false; }
    var cooking = false;
    if ((m = /^cook-(.+)-(\d+)$/.exec(r))) { h = viewCook(m[1], +m[2]); cooking = true; }
    else if (/^recipe-/.test(r)) h = viewRecipe(r.slice(7));
    else if (/^plan-/.test(r)) h = viewPlan(r.slice(5));
    else if (r === 'batch') h = viewBatch();
    else if (r === 'shop') h = viewShop();
    else if (r === 'basics') h = viewBasics();
    else if (r === 'more') h = viewMore();
    else if (r === 'about') h = viewAbout();
    else if (r === 'settings') h = viewSettings(false);
    else if (r === 'share') h = viewShare();
    else h = viewRecipes();
    applySize();
    var y = window.scrollY;
    app.innerHTML = h;
    nav.hidden = cooking;
    document.body.classList.toggle('cooking', cooking);
    wantLock(cooking);
    var cur = navFor(r);
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      if (a.getAttribute('data-view') === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (lastRoute === r) window.scrollTo(0, y); else window.scrollTo(0, 0);
    lastRoute = r;
    tick();
  }

  // ---------- Actions ----------
  function copy(text, done) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      toast(ok ? done : 'Press and hold the text to copy it.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(done); }, fallback);
    else fallback();
  }
  function share(data, fallbackText, done) {
    if (navigator.share) navigator.share(data).catch(function () {});
    else copy(fallbackText, done);
  }
  var nextId = Date.now();
  function addToShop(items, from) {
    var have = {};
    S.shop.forEach(function (it) { have[it.from + '|' + it.text] = 1; });
    var added = 0;
    items.forEach(function (text) {
      if (have[from + '|' + text]) return;
      S.shop.push({ id: 's' + (nextId++), text: text, from: from, done: false });
      added++;
    });
    save();
    return added;
  }
  function readDraftInputs() {
    var n = $('name');
    if (n && ui.draft) ui.draft.name = n.value.trim().slice(0, 30);
  }
  function addTerm(list) {
    var input = $('add-' + list);
    if (!input) return;
    var v = input.value.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (v && ui.draft[list].map(function (x) { return x.toLowerCase(); }).indexOf(v.toLowerCase()) < 0) ui.draft[list].push(v);
    input.value = '';
    readDraftInputs();
    render();
    var again = $('add-' + list);
    if (again) again.focus();
  }
  function shopText() {
    return S.shop.filter(function (it) { return !it.done; }).map(function (it) { return '• ' + it.text; }).join('\n');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b || b.tagName === 'INPUT') return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id'), n = +b.getAttribute('data-n');
    if (act === 'cat') { ui.cat = id; render(); }
    else if (act === 'favs') { ui.favOnly = !ui.favOnly; render(); }
    else if (act === 'fav') {
      var i = S.favs.indexOf(id);
      if (i >= 0) S.favs.splice(i, 1); else S.favs.push(id);
      save(); render();
    }
    else if (act === 'addshop') {
      var r = RECIPE[id], before = JSON.stringify(S.shop);
      var c = addToShop(r.ingredients, r.name);
      toast(c ? 'Added ' + plural(c, 'item', 'items') + ' to your shopping list.' : 'Already on your list.', c ? function () { S.shop = JSON.parse(before); save(); render(); } : null);
    }
    else if (act === 'addplan') {
      var p = PLAN[id], before2 = JSON.stringify(S.shop);
      var c2 = addToShop(p.shop, p.name);
      toast(c2 ? 'Added ' + plural(c2, 'item', 'items') + ' to your shopping list.' : 'Already on your list.', c2 ? function () { S.shop = JSON.parse(before2); save(); render(); } : null);
    }
    else if (act === 'cleardone') { S.shop = S.shop.filter(function (it) { return !it.done; }); save(); render(); }
    else if (act === 'clearshop') {
      var keep = S.shop; S.shop = []; save(); render();
      toast('List cleared.', function () { S.shop = keep; save(); render(); });
    }
    else if (act === 'sharelist') { var txt = 'Shopping list\n' + shopText(); share({ title: 'Shopping list', text: txt }, txt, 'List copied. Paste it into a message or note.'); }
    else if (act === 'timer') startTimer(id, n);
    else if (act === 'stoptimer') stopTimer();
    else if (act === 'allergy') {
      readDraftInputs();
      var a = ui.draft.allergies, j = a.indexOf(id);
      if (j >= 0) a.splice(j, 1); else a.push(id);
      render();
    }
    else if (act === 'size') { readDraftInputs(); ui.draft.size = id; render(); }
    else if (act === 'add') addTerm(id);
    else if (act === 'remove') { readDraftInputs(); ui.draft[id].splice(n, 1); render(); }
    else if (act === 'reset') {
      if (!ui.resetArmed) { ui.resetArmed = true; render(); return; }
      S = blank(); save(); ui.draft = null; ui.resetArmed = false; go('recipes');
    }
    else if (act === 'copylink') copy(appUrl(), 'Link copied.');
    else if (act === 'sharelink') share({ title: 'MIND Air Fryer Kitchen', text: 'Easy, brain-healthy air fryer recipes and batch cooking plans. Set your own allergies; it all stays on your phone.', url: appUrl() }, appUrl(), 'Link copied.');
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.getAttribute('data-act') === 'tick') {
      var id = t.getAttribute('data-id');
      S.shop.forEach(function (it) { if (it.id === id) it.done = t.checked; });
      save();
    }
  });
  document.addEventListener('toggle', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-key');
    if (k) ui.open[k] = e.target.open;
  }, true);

  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') {
      ui.q = e.target.value;
      var tmp = document.createElement('div');
      tmp.innerHTML = viewRecipes();
      var fresh = tmp.querySelector('#results'), cur = $('results');
      if (fresh && cur) cur.innerHTML = fresh.innerHTML;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-list')) { e.preventDefault(); addTerm(e.target.getAttribute('data-list')); }
  });

  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'setup') return;
    e.preventDefault();
    readDraftInputs();
    ['custom', 'dislikes'].forEach(function (l) {
      var v = ($('add-' + l) || {}).value;
      if (v && v.trim() && ui.draft[l].indexOf(v.trim()) < 0) ui.draft[l].push(v.trim().slice(0, 40));
    });
    var first = !S.profile;
    S.profile = ui.draft;
    ui.draft = null;
    save();
    toast(first ? 'All set' + (S.profile.name ? ', ' + S.profile.name : '') + '. Pick a recipe to start.' : 'Saved.');
    go('recipes');
  });

  window.addEventListener('hashchange', render);
  render();

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  // For the automated checks.
  window.__af = { blockedBy: blockedBy, recipeBlocked: recipeBlocked, state: function () { return S; }, temp: temp };
})();
