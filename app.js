// MIND Diet app. Plain JavaScript, no frameworks. Everything is saved on this phone only.
(function () {
  'use strict';

  var KEY = 'mind-diet-v1';
  var G = MIND.groups;
  var GROUP = {};
  G.forEach(function (g) { GROUP[g.id] = g; });
  var ALLERGEN = {};
  MIND.allergens.forEach(function (a) { ALLERGEN[a.id] = a; });
  var RECIPE = {};
  MIND.recipes.forEach(function (r) { RECIPE[r.id] = r; });
  var MEALS = [['all', 'All'], ['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snack', 'Snacks']];

  // ---------- Saving ----------
  var storageOk = true;
  function blank() { return { v: 1, profile: null, days: {}, weeks: {}, pantry: {}, favs: [] }; }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var s = JSON.parse(raw);
      var b = blank();
      for (var k in b) if (!(k in s)) s[k] = b[k];
      return s;
    } catch (e) { storageOk = false; return blank(); }
  }
  var S = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; }
    catch (e) { storageOk = false; toast('Couldn\'t save on this phone. Is private browsing on?'); }
  }

  // ---------- Small helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function monday(d) { var day = d.getDay(); return addDays(d, day === 0 ? -6 : 1 - day); }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function fmt(d, opts) { return d.toLocaleDateString(undefined, opts); }
  function half(n) { return n % 1 ? (Math.floor(n) ? Math.floor(n) : '') + '½' : String(n); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  // ---------- Allergies and dislikes ----------
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function wordRe(w) { return new RegExp('(^|[^a-z])' + reEsc(w) + '(s|es)?(?![a-z])', 'i'); }
  function termForms(t) {
    t = t.toLowerCase().trim();
    var out = [t];
    if (/es$/.test(t) && t.length > 4) out.push(t.slice(0, -2));
    if (/s$/.test(t) && t.length > 3) out.push(t.slice(0, -1));
    return out.filter(function (x, i) { return x && out.indexOf(x) === i; });
  }
  function matches(text, word) { return wordRe(word).test(text); }

  // Returns the reason an item is hidden for this person, or '' if it is fine.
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
      // Disliking olives shouldn't hide everything cooked in olive oil.
      if (!/oil/i.test(terms[k])) tt = tt.split('olive oil').join(' ');
      for (var m = 0; m < forms.length; m++) if (matches(tt, forms[m])) return terms[k];
    }
    return '';
  }
  function recipeText(r) { return r.name + ' ' + r.ingredients.join(' '); }
  function recipeBlocked(r) { return blockedBy(r.tags, recipeText(r)); }

  // ---------- Scoring ----------
  function activeGroups() { return G.filter(function (g) { return g.id !== 'wine' || S.profile.wine; }); }
  function maxScore() { return activeGroups().length; }
  function dayData(k) { return S.days[k] || {}; }
  function weekInfo(mon) {
    var mk = dkey(mon), tot = {}, maxDay = {}, any = false;
    G.forEach(function (g) { tot[g.id] = 0; maxDay[g.id] = 0; });
    for (var i = 0; i < 7; i++) {
      var d = dayData(dkey(addDays(mon, i)));
      for (var id in d) {
        if (!(id in tot)) continue;
        tot[id] += d[id];
        if (d[id] > maxDay[id]) maxDay[id] = d[id];
        if (d[id]) any = true;
      }
    }
    var wk = S.weeks[mk] || {};
    tot.oil = wk.oil ? 1 : 0;
    if (wk.oil) any = true;
    var pts = {}, score = 0;
    activeGroups().forEach(function (g) {
      pts[g.id] = MIND.points[g.id](tot[g.id], maxDay[g.id]);
      score += pts[g.id];
    });
    return { tot: tot, pts: pts, score: score, any: any };
  }
  function easingWeek() {
    var p = S.profile;
    if (!p.easing || !p.easingStart) return -1;
    var w = Math.floor((today() - fromKey(p.easingStart)) / (7 * 864e5));
    return w < 0 ? 0 : w;
  }
  function targetText(g) {
    var w = easingWeek();
    if (w >= 0 && w < 4) {
      if (g.id === 'grains') return 'Easing in: ' + (w < 2 ? '1' : '2') + ' a day for now, then 3';
      if (g.id === 'beans' && w < 2) return 'Easing in: 2 a week for now, then 4';
    }
    return g.text;
  }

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
  var ui = { date: today(), meal: 'all', q: '', favOnly: false, openInfo: {}, draft: null, resetArmed: false };

  function band(title, opts) {
    opts = opts || {};
    return '<header class="band">' +
      (opts.back ? '<a class="back" href="#' + opts.back + '">‹ Back</a>' : '') +
      (opts.hello ? '<div class="hello">' + esc(opts.hello) + '</div>' : '') +
      '<h1>' + esc(title) + '</h1>' + (opts.extra || '') + '</header>';
  }

  function viewToday() {
    var p = S.profile, d = ui.date, k = dkey(d), mon = monday(d);
    var w = weekInfo(mon), max = maxScore(), isToday = k === dkey(today());
    var day = dayData(k);
    var pct = Math.round(w.score / max * 100);
    var thisWeek = dkey(mon) === dkey(monday(today()));
    var extra = '<div class="score"><span class="num">' + half(w.score) + '</span><span class="of">/ ' + max + '</span>' +
      '<span class="lbl">' + (thisWeek ? 'this week<br>so far' : 'week of<br>' + esc(fmt(mon, { day: 'numeric', month: 'short' }))) + '</span></div>' +
      '<div class="meter" role="img" aria-label="Score ' + half(w.score) + ' out of ' + max + '"><i style="width:' + pct + '%"></i></div>' +
      '<p class="hint">' + (thisWeek ? 'Goals fill up as the week goes on. Limits only cost points if you go over.' : 'Your score for that week.') + '</p>';
    var h = band('MIND score', { hello: 'Hi ' + p.name, extra: extra });

    h += '<div class="datebar"><button class="iconbtn" data-act="day" data-n="-1" aria-label="Previous day">‹</button>' +
      '<strong>' + (isToday ? 'Today' : esc(fmt(d, { weekday: 'long', day: 'numeric', month: 'short' }))) + '</strong>' +
      '<button class="iconbtn" data-act="day" data-n="1" aria-label="Next day"' + (isToday ? ' disabled' : '') + '>›</button></div>';

    var ew = easingWeek();
    if (ew >= 0 && ew < 4) {
      h += '<div class="note"><b>Easing in from low-carb, week ' + (ew + 1) + ' of 4</b>' +
        'Bring grains and beans back slowly and keep an eye on the scale. Weeks 1 and 2: 1 grain serve a day and 2 bean serves a week. ' +
        'Weeks 3 and 4: 2 grain serves a day. After that, aim for the full MIND amounts. You can turn this off in Settings.</div>';
    }

    if (!storageOk) h += '<div class="note"><b>Not saving</b>This browser isn\'t letting the app save. Turn off private browsing, or add the app to your home screen.</div>';

    h += '<h2>Eat more</h2><ul class="rows">';
    activeGroups().filter(function (g) { return g.kind === 'goal'; }).forEach(function (g) { h += row(g, day, w); });
    h += '</ul><h2>Keep under</h2><ul class="rows">';
    G.filter(function (g) { return g.kind === 'limit'; }).forEach(function (g) { h += row(g, day, w); });
    h += '</ul>';

    // Past weeks
    var seen = {}, list = [];
    Object.keys(S.days).concat(Object.keys(S.weeks)).forEach(function (dk) {
      var m = dkey(monday(fromKey(dk)));
      if (!seen[m] && m !== dkey(monday(today()))) { seen[m] = 1; list.push(m); }
    });
    list.sort().reverse();
    var rows = list.slice(0, 8).map(function (m) {
      var wi = weekInfo(fromKey(m));
      if (!wi.any) return '';
      return '<li><span>' + esc(fmt(fromKey(m), { day: 'numeric', month: 'short' })) + '</span><span class="bar"><i style="width:' +
        Math.round(wi.score / max * 100) + '%"></i></span><span>' + half(wi.score) + '</span></li>';
    }).join('');
    if (rows) h += '<h2>Past weeks</h2><ul class="weeks">' + rows + '</ul>';
    h += '<p class="pad small muted" style="margin-top:20px">Tap + each time you eat a serve. Tap "What\'s a serve?" if you\'re not sure how much counts.</p>';
    return h;
  }

  function row(g, day, w) {
    var p = S.profile, n = day[g.id] || 0, t = w.tot[g.id], pt = w.pts[g.id];
    var over = g.kind === 'limit' && pt < 1;
    var cls = 'row' + (g.kind === 'limit' ? ' limit' : '') + (over ? ' over' : '');
    var h = '<li class="' + cls + '" id="row-' + g.id + '">';
    if (g.per === 'flag') {
      var on = !!(S.weeks[dkey(monday(ui.date))] || {}).oil;
      h += '<label class="top switch"><span class="ic" aria-hidden="true">' + g.icon + '</span><span class="name"><b>' + g.name +
        '</b><span>Olive oil is my main oil this week</span></span><input type="checkbox" data-act="oil"' + (on ? ' checked' : '') + '></label>';
      h += '<div class="wk"><span class="pts">' + (on ? '1 point' : '0 points') + '</span></div></li>';
      return h;
    }
    h += '<div class="top"><span class="ic" aria-hidden="true">' + g.icon + '</span><div class="name"><b>' + g.name + '</b><span>' + esc(targetText(g)) + '</span><br>' +
      '<button type="button" class="info" data-act="info" data-id="' + g.id + '">What\'s a serve?</button></div>' +
      '<div class="stepper"><button type="button" data-act="step" data-id="' + g.id + '" data-n="-1" aria-label="Remove one ' + g.name + '"' + (n ? '' : ' disabled') + '>−</button>' +
      '<output aria-label="' + g.name + ' today">' + n + '</output>' +
      '<button type="button" class="plus" data-act="step" data-id="' + g.id + '" data-n="1" aria-label="Add one ' + g.name + '">+</button></div></div>';
    var pct = Math.min(100, Math.round(t / g.target * 100));
    var label = g.kind === 'goal' ? t + ' of ' + g.target + ' this week' : t + ' this week (keep under ' + g.target + ')';
    h += '<div class="wk"><span>' + label + '</span><span class="bar"><i style="width:' + pct + '%"></i></span><span class="pts">' + half(pt) + ' pt</span></div>';
    if (ui.openInfo[g.id]) h += '<div class="serve">1 serve = ' + esc(g.serve) + '</div>';
    if (g.id === 'nuts') {
      if (p.allergies.indexOf('treenut') >= 0) h += '<div class="warn">You have a nut allergy. Skip this one, or use seeds like pepitas and sunflower seeds instead. They aren\'t part of the official score but have similar goodness.</div>';
      else if (p.allergies.indexOf('peanut') >= 0) h += '<div class="warn">Peanuts don\'t count for you. Choose almonds, walnuts, pecans, pistachios or cashews.</div>';
    }
    if (g.id === 'fish' && (p.allergies.indexOf('fish') >= 0 || p.allergies.indexOf('shellfish') >= 0)) {
      h += '<div class="warn">' + (p.allergies.indexOf('fish') >= 0 && p.allergies.indexOf('shellfish') >= 0 ? 'Fish and shellfish are off for you, so skip this one.' :
        p.allergies.indexOf('fish') >= 0 ? 'Fish is off for you. Only count shellfish here if you can eat it.' : 'Shellfish is off for you. Stick to fish.') + '</div>';
    }
    return h + '</li>';
  }

  function viewRecipes() {
    var visible = [], hidden = 0, q = ui.q.toLowerCase().trim();
    MIND.recipes.forEach(function (r) {
      if (recipeBlocked(r)) { hidden++; return; }
      if (ui.meal !== 'all' && r.meal !== ui.meal) return;
      if (ui.favOnly && S.favs.indexOf(r.id) < 0) return;
      if (q && recipeText(r).toLowerCase().indexOf(q) < 0) return;
      visible.push(r);
    });
    var h = band('Recipes', { extra: '<p class="hint">' + plural(MIND.recipes.length - hidden, 'recipe fits', 'recipes fit') + ' your allergies and dislikes.</p>' });
    h += '<div class="search"><input type="search" id="q" placeholder="Search, e.g. salmon or spinach" value="' + esc(ui.q) + '" aria-label="Search recipes"></div>';
    h += '<div class="scroll"><div class="chips">' + MEALS.map(function (m) {
      return '<button type="button" class="chip" data-act="meal" data-id="' + m[0] + '" aria-pressed="' + (ui.meal === m[0]) + '">' + m[1] + '</button>';
    }).join('') + '<button type="button" class="chip" data-act="favs" aria-pressed="' + ui.favOnly + '">♥ Saved</button></div></div>';
    h += '<div class="btns"><button type="button" class="btn ghost" data-act="surprise">Surprise me</button></div>';
    h += '<div id="results">';
    if (!visible.length) h += '<p class="pad muted">No recipes match. Try another word or meal.</p>';
    h += '<ul class="list" id="rlist">' + visible.map(function (r) {
      return '<li><a class="rcard" href="#recipe-' + r.id + '"><b>' + esc(r.name) + (S.favs.indexOf(r.id) >= 0 ? ' <span class="fav" aria-label="saved">♥</span>' : '') + '</b>' +
        '<span class="meta">' + cap(r.meal) + ' · ' + r.mins + ' min · serves ' + r.serves + '</span>' +
        '<div class="ics" aria-label="Counts toward ' + countNames(r) + '">' + countIcons(r) + '</div></a></li>';
    }).join('') + '</ul>';
    if (hidden) h += '<p class="pad small muted" style="margin-top:14px">' + plural(hidden, 'recipe is', 'recipes are') + ' hidden because ' + (hidden === 1 ? 'it contains' : 'they contain') + ' something on your allergy or dislike list.</p>';
    return h + '</div>';
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function countKeys(r) { return Object.keys(r.counts).filter(function (k) { return GROUP[k] && (k !== 'wine' || S.profile.wine); }); }
  function countIcons(r) { return countKeys(r).map(function (k) { return GROUP[k].icon; }).join(' '); }
  function countNames(r) { return countKeys(r).map(function (k) { return GROUP[k].name; }).join(', '); }

  function viewRecipe(id) {
    var r = RECIPE[id];
    if (!r) return viewRecipes();
    var why = recipeBlocked(r);
    var fav = S.favs.indexOf(r.id) >= 0;
    var h = band(r.name, { back: 'recipes', extra: '<p class="hint">' + cap(r.meal) + ' · ' + r.mins + ' min · serves ' + r.serves + '</p>' });
    h += '<div class="detail">';
    if (why) h += '<div class="warn" style="margin:16px">This recipe contains ' + esc(why) + ', which is on your list.</div>';
    h += '<h2>Counts toward</h2><div class="pad chips">' + countKeys(r).map(function (k) {
      return '<span class="chip tag">' + GROUP[k].icon + ' ' + GROUP[k].name + '</span>';
    }).join('') + '</div>';
    h += '<div class="btns"><button type="button" class="btn" data-act="ate" data-id="' + r.id + '">I ate this today</button>' +
      '<button type="button" class="btn ghost" data-act="fav" data-id="' + r.id + '" aria-pressed="' + fav + '">' + (fav ? '♥ Saved' : '♡ Save') + '</button></div>';
    h += '<h2>Ingredients</h2><ul>' + r.ingredients.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    h += '<h2>Method</h2><ol>' + r.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    h += '<div class="why"><b>Why it\'s good for your brain</b><br>' + esc(r.why) + '</div>';
    h += '<p class="pad small muted">"I ate this today" adds one serve of each group above to today. You can fix the numbers on the Today screen.</p></div>';
    return h;
  }

  function viewSwaps() {
    var snacks = MIND.snacks.filter(function (s) { return !blockedBy(s.tags, s.name + ' ' + s.what); });
    var swaps = MIND.swaps.filter(function (s) { return !blockedBy(s.tags, s.to); });
    var h = band('Swaps & snacks', { extra: '<p class="hint">Small changes that add up. Only ones that fit your list are shown.</p>' });
    h += '<h2>Easy swaps</h2><div>' + swaps.map(function (s) {
      return '<div class="swap"><span class="from">' + esc(s.from) + '</span><span class="arrow" aria-label="swap for">→</span><span class="to">' + esc(s.to) + '</span></div>';
    }).join('') + '</div>';
    h += '<h2>Grab and go snacks</h2><div class="grid">' + snacks.map(function (s) {
      return '<div class="snack"><b>' + esc(s.name) + '</b><p>' + esc(s.what) + '</p><small>' + esc(s.why) + '</small></div>';
    }).join('') + '</div>';
    return h;
  }

  function viewPantry() {
    var h = band('Shopping list', { extra: '<p class="hint">The staples that make MIND meals easy. Tick things off as you shop.</p>' });
    MIND.pantry.forEach(function (sec) {
      var items = sec.items.filter(function (i) { return !blockedBy(i.tags, i.name); });
      if (!items.length) return;
      h += '<h2>' + esc(sec.section) + '</h2>' + items.map(function (i) {
        return '<label class="check"><input type="checkbox" data-act="pantry" data-id="' + i.id + '"' + (S.pantry[i.id] ? ' checked' : '') + '><span>' + esc(i.name) + '</span></label>';
      }).join('');
    });
    h += '<div class="btns"><button type="button" class="btn ghost" data-act="clearpantry">Clear all ticks</button></div>';
    return h;
  }

  function viewMore() {
    var h = band('More');
    h += '<ul class="menu">' +
      '<li><a href="#learn">Why the MIND diet works</a></li>' +
      '<li><a href="#settings">My allergies and settings</a></li>' +
      '<li><a href="#share">Share the app or add it to your home screen</a></li>' +
      '<li><a href="#backup">Back up or move to a new phone</a></li>' +
      '</ul>';
    h += '<p class="pad small muted" style="margin-top:20px">Everything you enter stays on this phone. Nothing is sent anywhere.</p>' +
      '<p class="pad small muted">This app gives general information, not medical advice. Always check food labels for allergens.</p>';
    return h;
  }

  function viewLearn() {
    var h = band('Why it works', { back: 'more' });
    h += '<div class="learn"><h2>What MIND means</h2><p class="pad">MIND stands for Mediterranean-DASH Intervention for Neurodegenerative Delay. It was put together in 2015 by researchers at Rush University in Chicago. It mixes the Mediterranean diet with the DASH diet, choosing the foods most linked to a healthy brain.</p>' +
      '<h2>The big idea</h2><p class="pad">Eat more of 10 brain-healthy food groups, and less of 5 that aren\'t. Each week you can earn up to 15 points, one for each group. You don\'t have to be perfect. In the research, people who only followed it moderately still did better than people who didn\'t follow it at all.</p>' +
      '<h2>Why these foods</h2><div class="pad"><ul>' +
      '<li><b>Leafy greens and berries</b> are full of antioxidants and flavonoids, which help protect brain cells from everyday wear and tear.</li>' +
      '<li><b>Fish</b> gives you omega-3 fats, which are part of the structure of brain cells.</li>' +
      '<li><b>Nuts and olive oil</b> give you vitamin E and healthy fats.</li>' +
      '<li><b>Beans and whole grains</b> give you fibre and B vitamins, and feed the gut bacteria that help calm inflammation.</li></ul></div>' +
      '<h2>The 5 to keep down</h2><div class="pad"><ul>' +
      '<li><b>Red and processed meat:</b> under 4 meals a week</li>' +
      '<li><b>Butter and margarine:</b> under 1 tablespoon a day</li>' +
      '<li><b>Cheese:</b> under 1 serve a week</li>' +
      '<li><b>Pastries and sweets:</b> under 5 a week</li>' +
      '<li><b>Fried and fast food:</b> under 1 a week</li></ul>' +
      '<p>These are high in saturated fat or added sugar, which are linked with more inflammation.</p></div>' +
      '<h2>What the research says</h2><p class="pad">Large studies that followed thousands of people for years found that those who ate closest to the MIND diet had slower memory decline and a lower risk of Alzheimer\'s. One study found their brains acted about 7.5 years younger. These studies show a strong link, but they can\'t prove the diet alone caused it. A 3-year trial published in 2023 found that people on the MIND diet and people on a healthy comparison diet, who both lost a little weight, improved by about the same amount. So the honest summary is: eating this way is very good for you, and being consistent matters more than being perfect.</p>' +
      '<h2>About wine</h2><p class="pad">The original scoring gives a point for up to one glass of wine a day. If you don\'t drink, don\'t start for this. Turn wine off in Settings and your score will be out of 14.</p>' +
      '<p class="pad small muted" style="margin-top:16px">General information only, not medical advice. Talk to your doctor before big changes to your diet.</p></div>';
    return h;
  }

  function viewSettings(first) {
    var p = ui.draft;
    var h = first ? band('Welcome', { extra: '<p class="hint">A simple way to eat for a healthier brain. Let\'s set it up for you. It takes a minute and you can change it any time.</p>' })
      : band('My settings', { back: 'more' });
    h += '<form id="setup" novalidate>';
    h += '<div class="field"><label for="name">Your first name</label><input type="text" id="name" autocomplete="given-name" value="' + esc(p.name) + '" placeholder="e.g. Sam"></div>';
    h += '<div class="field"><span class="label">Allergies</span><p class="sub">Tap any that apply. Recipes, snacks and shopping items with these are hidden.</p><div class="chips">' +
      MIND.allergens.map(function (a) {
        return '<button type="button" class="chip" data-act="allergy" data-id="' + a.id + '" aria-pressed="' + (p.allergies.indexOf(a.id) >= 0) + '">' + a.name + '</button>';
      }).join('') + '</div></div>';
    h += listField('custom', 'Other allergies', 'Type a food and tap Add, e.g. kiwi or celery.', p.custom);
    h += listField('dislikes', 'Foods you don\'t like', 'These are hidden too, e.g. olives or capers.', p.dislikes);
    h += '<div class="field"><span class="label">Do you drink wine?</span>' +
      '<label class="radio"><input type="radio" name="wine" value="yes"' + (p.wine ? ' checked' : '') + '> Yes, sometimes</label>' +
      '<label class="radio"><input type="radio" name="wine" value="no"' + (!p.wine ? ' checked' : '') + '> No. Leave wine out of my score</label></div>';
    h += '<div class="field"><span class="label">Coming off a low-carb diet?</span>' +
      '<label class="radio"><input type="checkbox" id="easing"' + (p.easing ? ' checked' : '') + '> Yes, ease me back into grains and beans over 4 weeks</label></div>';
    h += '<div class="btns"><button type="submit" class="btn wide">' + (first ? 'Start' : 'Save') + '</button></div>';
    h += '</form>';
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

  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; if (route() === 'share') render(); });

  function appUrl() { return location.href.split('#')[0]; }
  function viewShare() {
    var h = band('Share & install', { back: 'more' });
    h += '<h2>Add it to your home screen</h2>';
    if (installEvt) h += '<div class="btns"><button type="button" class="btn" data-act="install">Add to home screen</button></div>';
    h += '<div class="card"><b>Android (Chrome)</b><p class="small">Tap the ⋮ menu at the top right, then <b>Add to Home screen</b> or <b>Install app</b>.</p>' +
      '<b>iPhone (Safari)</b><p class="small">Tap the Share button (the square with an arrow), then <b>Add to Home Screen</b>.</p></div>';
    h += '<h2>Share with family and friends</h2><p class="pad">Send them this link. Each person sets up their own allergies, and their data stays on their own phone.</p>' +
      '<div class="pad"><input type="text" readonly id="link" value="' + esc(appUrl()) + '" aria-label="App link"></div>' +
      '<div class="btns"><button type="button" class="btn" data-act="sharelink">Share link</button><button type="button" class="btn ghost" data-act="copylink">Copy link</button></div>';
    return h;
  }

  function backupCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
  function viewBackup() {
    var h = band('Back up', { back: 'more' });
    h += '<p class="pad" style="margin-top:16px">Your data lives only on this phone. To keep a copy or move to a new phone, copy this backup code and save it somewhere safe, like an email to yourself or a note.</p>';
    h += '<div class="pad"><textarea readonly id="code" aria-label="Your backup code">' + esc(backupCode()) + '</textarea></div>';
    h += '<div class="btns"><button type="button" class="btn" data-act="copycode">Copy backup code</button><button type="button" class="btn ghost" data-act="sharecode">Share</button></div>';
    h += '<h2>Restore from a backup</h2><p class="pad">Paste a backup code here. This replaces everything on this phone.</p>' +
      '<div class="pad"><textarea id="restore" aria-label="Paste a backup code"></textarea></div>' +
      '<div class="btns"><button type="button" class="btn ghost" data-act="restore">Restore</button></div>';
    return h;
  }

  // ---------- Routing ----------
  var NAV = { today: 1, recipes: 1, swaps: 1, pantry: 1, more: 1 };
  function route() { return (location.hash || '#today').slice(1); }
  function navFor(r) {
    if (/^recipe-/.test(r)) return 'recipes';
    if (r === 'learn' || r === 'settings' || r === 'share' || r === 'backup') return 'more';
    return NAV[r] ? r : 'today';
  }
  function freshDraft() {
    var p = S.profile || { name: '', allergies: [], custom: [], dislikes: [], wine: true, easing: false };
    return JSON.parse(JSON.stringify(p));
  }

  function go(h) { if (route() === h) render(); else location.hash = h; }
  var lastRoute = null;
  function render() {
    var app = $('app'), nav = $('nav'), r = route(), h;
    if (!S.profile) {
      if (!ui.draft) ui.draft = freshDraft();
      nav.hidden = true;
      app.innerHTML = viewSettings(true);
      return;
    }
    if (r === 'settings' && (lastRoute !== 'settings' || !ui.draft)) { ui.draft = freshDraft(); ui.resetArmed = false; }
    if (/^recipe-/.test(r)) h = viewRecipe(r.slice(7));
    else if (r === 'recipes') h = viewRecipes();
    else if (r === 'swaps') h = viewSwaps();
    else if (r === 'pantry') h = viewPantry();
    else if (r === 'more') h = viewMore();
    else if (r === 'learn') h = viewLearn();
    else if (r === 'settings') h = viewSettings(false);
    else if (r === 'share') h = viewShare();
    else if (r === 'backup') h = viewBackup();
    else h = viewToday();
    var y = window.scrollY;
    app.innerHTML = h;
    nav.hidden = false;
    var cur = navFor(r);
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      if (a.getAttribute('data-view') === cur) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (lastRoute === r) window.scrollTo(0, y); else window.scrollTo(0, 0);
    lastRoute = r;
  }

  // ---------- Actions ----------
  function setStep(id, delta, date) {
    var k = dkey(date || ui.date);
    var d = S.days[k] || (S.days[k] = {});
    d[id] = Math.max(0, (d[id] || 0) + delta);
    if (!d[id]) delete d[id];
    if (!Object.keys(d).length) delete S.days[k];
  }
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
  function readDraftInputs() {
    var d = ui.draft, n = $('name');
    if (n) d.name = n.value.trim();
    var w = document.querySelector('input[name=wine]:checked');
    if (w) d.wine = w.value === 'yes';
    var e = $('easing');
    if (e) d.easing = e.checked;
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

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id'), n = +b.getAttribute('data-n');
    if (act === 'step') { setStep(id, n); save(); render(); }
    else if (act === 'day') { var nd = addDays(ui.date, n); if (nd <= today()) { ui.date = nd; render(); } }
    else if (act === 'info') { ui.openInfo[id] = !ui.openInfo[id]; render(); }
    else if (act === 'meal') { ui.meal = id; render(); }
    else if (act === 'favs') { ui.favOnly = !ui.favOnly; render(); }
    else if (act === 'surprise') {
      var pool = MIND.recipes.filter(function (r) { return !recipeBlocked(r) && (ui.meal === 'all' || r.meal === ui.meal); });
      if (pool.length) location.hash = 'recipe-' + pool[Math.floor(Math.random() * pool.length)].id;
    }
    else if (act === 'fav') {
      var i = S.favs.indexOf(id);
      if (i >= 0) S.favs.splice(i, 1); else S.favs.push(id);
      save(); render();
    }
    else if (act === 'ate') {
      var r = RECIPE[id], t = today(), before = JSON.stringify(S.days[dkey(t)] || null);
      countKeys(r).forEach(function (k) { if (k !== 'oil') setStep(k, r.counts[k], t); });
      save();
      toast('Added to today: ' + countKeys(r).filter(function (k) { return k !== 'oil'; }).map(function (k) { return GROUP[k].name.toLowerCase(); }).join(', ') + '.', function () {
        var prev = JSON.parse(before);
        if (prev) S.days[dkey(t)] = prev; else delete S.days[dkey(t)];
        save(); render();
      });
    }
    else if (act === 'clearpantry') { S.pantry = {}; save(); render(); }
    else if (act === 'allergy') {
      readDraftInputs();
      var a = ui.draft.allergies, j = a.indexOf(id);
      if (j >= 0) a.splice(j, 1); else a.push(id);
      render();
    }
    else if (act === 'add') { addTerm(id); }
    else if (act === 'remove') { readDraftInputs(); ui.draft[id].splice(n, 1); render(); }
    else if (act === 'reset') {
      if (!ui.resetArmed) { ui.resetArmed = true; render(); return; }
      S = blank(); save(); ui.draft = null; ui.resetArmed = false; go('today');
    }
    else if (act === 'install' && installEvt) { installEvt.prompt(); installEvt = null; }
    else if (act === 'copylink') copy(appUrl(), 'Link copied.');
    else if (act === 'sharelink') share({ title: 'MIND Diet', text: 'A simple MIND diet app for a healthier brain. Set your own allergies; everything stays on your phone.', url: appUrl() }, appUrl(), 'Link copied.');
    else if (act === 'copycode') copy(backupCode(), 'Backup code copied. Paste it somewhere safe.');
    else if (act === 'sharecode') share({ title: 'MIND Diet backup', text: backupCode() }, backupCode(), 'Backup code copied.');
    else if (act === 'restore') {
      var raw = ($('restore').value || '').trim();
      try {
        var data = JSON.parse(decodeURIComponent(escape(atob(raw.replace(/\s+/g, '')))));
        if (!data || typeof data !== 'object' || !data.days || !data.profile) throw new Error('bad');
        S = data; var bl = blank(); for (var k in bl) if (!(k in S)) S[k] = bl[k];
        save(); toast('Restored. Welcome back, ' + S.profile.name + '.'); go('today');
      } catch (err) { toast('That code didn\'t work. Check you copied all of it.'); }
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target, act = t.getAttribute('data-act');
    if (act === 'oil') {
      var mk = dkey(monday(ui.date)), w = S.weeks[mk] || (S.weeks[mk] = {});
      if (t.checked) w.oil = true; else delete w.oil;
      if (!Object.keys(w).length) delete S.weeks[mk];
      save(); render();
    } else if (act === 'pantry') {
      var id = t.getAttribute('data-id');
      if (t.checked) S.pantry[id] = true; else delete S.pantry[id];
      save();
    }
  });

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
      if (v && v.trim()) ui.draft[l].push(v.trim().slice(0, 40));
    });
    var d = ui.draft;
    if (!d.name) { toast('Please type your first name.'); var n = $('name'); if (n) n.focus(); return; }
    var first = !S.profile;
    if (d.easing && !(S.profile && S.profile.easing)) d.easingStart = dkey(today());
    if (!d.easing) delete d.easingStart;
    S.profile = d;
    ui.draft = null;
    save();
    toast(first ? 'All set, ' + d.name + '. Tap + when you eat a serve.' : 'Saved.');
    go('today');
  });

  window.addEventListener('hashchange', render);
  // When the app is left open or reopened on a new day, move the tracker on to today.
  var lastDay = dkey(today());
  function checkNewDay() {
    var now = dkey(today());
    if (now !== lastDay) { if (dkey(ui.date) === lastDay) ui.date = today(); lastDay = now; if (S.profile && route() === 'today') render(); }
  }
  setInterval(checkNewDay, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkNewDay(); });

  render();

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  // For the automated checks.
  window.__mind = { blockedBy: blockedBy, recipeBlocked: recipeBlocked, weekInfo: weekInfo, state: function () { return S; } };
})();
