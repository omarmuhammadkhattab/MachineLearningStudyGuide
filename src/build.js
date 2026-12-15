// Builds the handbook's static pages from chapters.json.
// Usage: node build.js <outDir>
// The design and the reasons behind it are in DESIGN-NOTES.md at the repo root.
const fs = require('fs'), path = require('path');
const { JSDOM } = require('jsdom');
const SRC = __dirname;
const J = require(path.join(SRC, 'chapters.json'));
const OUT = process.argv[2] || 'out';
const BUILD = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const css = read('style.css'), chapterJs = read('chapter.js'), kit = read('fig-kit.js');
const KATEX = 'https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css';
const STORE = 'mlHandbook.v3';

const order = J.groups.flatMap(g => g.ids);
const byId = Object.fromEntries(J.chapters.map(c => [c.id, c]));
const groupOf = id => J.groups.find(g => g.ids.includes(id)).title;
const num = id => String(order.indexOf(id) + 1).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shortDef = s => { const m = s.match(/^(.{40,130}?[.;:\u2014])\s/); let d = (m ? m[1] : s).replace(/[;:\u2014]$/, '').trim(); if (d.length > 140) d = d.slice(0, 137).replace(/\s+\S*$/, '') + '…'; return /[.…]$/.test(d) ? d : d + '.'; };
const isTail = h => /Worked Example|How It Connects/.test(h);

// What a reader can do after each chapter. Written by hand so they read as outcomes, not topics.
const OUTCOMES = {
  'what-is-ml': ['Tell supervised, unsupervised and reinforcement learning apart from a plain description of a task.', 'Use the core words correctly: features, labels, training data, model and loss.', 'Walk through the steps of an ML project and say when ML is the wrong tool.'],
  'linear-regression': ['Write a linear model and say what its weight and bias mean.', 'Measure fit with mean squared error and find the best line by gradient descent or the normal equation.', 'Read R² and spot when a straight line is the wrong model.'],
  'logistic-regression': ['Turn a score into a probability with the sigmoid and read the decision boundary.', 'Explain why the model is trained with cross-entropy and not MSE.', 'Move the threshold to trade false alarms against misses, and extend to many classes with softmax.'],
  'model-evaluation': ['Split data into training, validation and test sets and keep the test set honest.', 'Use k-fold cross-validation for a steadier estimate.', 'Pick the right metric (MAE, RMSE, precision, recall, F1 or AUC) and avoid the accuracy trap.'],
  'overfitting': ['Diagnose overfitting and underfitting from training and test scores.', 'Explain the bias-variance tradeoff in plain words.', 'Control complexity with cross-validation and L1 or L2 regularization.'],
  'decision-trees': ['Choose a tree\u2019s splits with Gini impurity and read the rules it learns.', 'Explain how a random forest uses bootstrapping and random features to cut variance.', 'Use out-of-bag error and feature importance, and know their limits.'],
  'distances': ['Compute Euclidean, Manhattan and cosine distance and know when each fits.', 'Scale features so one column does not drown out the rest.', 'Explain the curse of dimensionality.'],
  'knn': ['Classify a point by its K nearest neighbours, by hand and in code.', 'Choose K and see how it moves the model between overfitting and underfitting.', 'Know what KNN costs: slow predictions, a need for scaling and trouble with many features.'],
  'clustering': ['Run K-means step by step: assign each point, then move the centres.', 'Choose K with the elbow method and the silhouette score.', 'Reach for DBSCAN when clusters have odd shapes or the data is noisy.'],
  'naive-bayes': ['Apply Bayes\u2019 theorem to turn word counts into class probabilities.', 'Explain the naive independence assumption and why it still works.', 'Pick the Gaussian, multinomial or Bernoulli variant and fix zero counts with Laplace smoothing.'],
  'svm': ['Explain the maximum-margin idea and what support vectors are.', 'Tune C to trade a wide margin against training mistakes.', 'Use kernels and gamma for curved boundaries, and scale features first.'],
  'ensemble': ['Explain why combining models beats one model, and when it does not.', 'Tell bagging from boosting and tune boosting\u2019s learning rate.', 'Know where XGBoost, LightGBM and stacking fit in practice.'],
};

// Interactive figures: placed after the content section with the given index.
const range = (name, label, min, max, step, v) => `<div class="ctl"><label for="${name}-%ID%">${label}</label><input type="range" id="${name}-%ID%" name="${name}" min="${min}" max="${max}" step="${step}" value="${v}"><output for="${name}">${v}</output></div>`;
const segs = (label, aria, vals, on) => `<div class="seg" role="group" aria-label="${aria}"><span class="seg-label">${label}</span>${vals.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join('')}</div>`;
const figure = (id, title, cap, alt, controls) => `<figure class="figure" id="fig-${id}" aria-labelledby="fig-${id}-t">
  <p class="fig-label">Try it</p>
  <p class="fig-title" id="fig-${id}-t">${title}</p>
  <p class="fig-cap">${cap}</p>
  <canvas role="img" aria-label="${alt}"></canvas>
  ${controls.replace(/%ID%/g, id)}
  <p class="readout" aria-live="polite"></p>
</figure>`;
const FIGURES = {
  'linear-regression': { after: 2, file: 'fig-linreg.js', html: figure('linreg', 'Fit the line yourself', 'Each dot is a student: hours studied and exam score. Move the slope and intercept. The red sticks are the errors, and MSE is the average of their squares. Make it as small as you can.', 'Twelve points rising from left to right, with a line you control and vertical error bars',
    range('w', 'Slope w', 0, 10, 0.1, 1) + range('b', 'Intercept b', 20, 80, 1, 60) + '<div class="fig-actions"><button class="btn" type="button" data-act="fit">Show the best line</button></div>') },
  'logistic-regression': { after: 2, file: 'fig-logistic.js', html: figure('logistic', 'Bend the curve', 'Students who passed sit at 1, those who failed at 0. The weight sets how steep the curve is, the bias slides it, and the threshold decides where a probability becomes a yes.', 'Points at the top and bottom of a chart with an S-shaped curve and a dashed threshold line',
    range('w', 'Weight w', -1, 3, 0.1, 1.2) + range('b', 'Bias b', -12, 2, 0.1, -5) + range('t', 'Threshold', 0.05, 0.95, 0.05, 0.5)) },
  'overfitting': { after: 1, file: 'fig-overfit.js', html: figure('overfit', 'Too simple, just right, too wiggly', 'Filled dots train a polynomial; hollow dots are new data it never saw. Raise the degree and watch training error fall while test error eventually climbs.', 'Noisy points along a wave with a fitted curve of adjustable degree',
    segs('Degree', 'Polynomial degree', [[1, '1'], [3, '3'], [5, '5'], [7, '7'], [9, '9']], 3)) },
  'distances': { after: 2, file: 'fig-distance.js', html: figure('distance', 'Three ways to measure the gap', 'Pick a point, then tap the grid to move it. The solid line is the Euclidean distance, the dashed path is the Manhattan distance, and the grey arrows show the angle that cosine similarity compares.', 'A grid with two points A and B joined by a straight line and a stepped path',
    segs('Move', 'Which point to move', [['A', 'A'], ['B', 'B']], 'B')) },
  'knn': { after: 0, file: 'fig-knn.js', html: `<figure class="figure" id="fig-knn" aria-labelledby="fig-knn-t">
  <p class="fig-label">Try it</p>
  <p class="fig-title" id="fig-knn-t">Ask the neighbours</p>
  <p class="fig-cap">Tap anywhere to drop a new point. The dashed ring reaches its K nearest neighbours, and their vote is the prediction. Change K and watch the answer flip.</p>
  <canvas role="img" aria-label="Blue circles and red diamonds on a plane, with a new point and lines to its nearest neighbours"></canvas>
  <div class="seg" role="group" aria-label="Number of neighbours"><span class="seg-label">K</span>${[1, 3, 5, 7, 9].map(k => `<button type="button" data-k="${k}" aria-pressed="${k === 3}">${k}</button>`).join('')}</div>
  <p class="readout" aria-live="polite"></p>
  <label class="switch"><input type="checkbox"> Shade what KNN would predict everywhere</label>
</figure>` },
  'clustering': { after: 1, file: 'fig-kmeans.js', html: figure('kmeans', 'Watch K-means work', 'Each press does one half of a round: first every point joins its nearest centre, then every centre moves to the middle of its points. Keep going until nothing changes.', 'Points in loose groups coloured by cluster, with cross-shaped centres',
    segs('K', 'Number of clusters', [[2, '2'], [3, '3'], [4, '4']], 3) + '<div class="fig-actions"><button class="btn primary" type="button" data-act="step">Next step</button><button class="btn" type="button" data-act="restart">Restart</button></div>') },
};

// Text helpers for matching quiz questions to sections.
const textOf = h => new JSDOM(`<div>${h}</div>`).window.document.body.textContent.replace(/\s+/g, ' ');
const plain = h => h.replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g, ' ').replace(/<span class="katex-html"[\s\S]*?<\/span><\/span><\/span>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ');
const STOP = new Set('the a an of to and or in is it that for on with as by be are this which what when how why does do you your can from at its into than then more most each one two not but if their they model data'.split(' '));
const toks = s => plain(s).toLowerCase().match(/[a-z][a-z\-]{2,}/g)?.filter(w => !STOP.has(w)) || [];

// Picks up to four questions to ask right after the section they test. The rest go to the end review.
function placeChecks(c) {
  const secs = c.sections.map((s, k) => k).filter(k => k > 0 && !isTail(c.sections[k].h));
  const docs = secs.map(k => { const m = {}; toks(c.sections[k].h + ' ' + c.sections[k].h + ' ' + c.sections[k].html).forEach(w => m[w] = (m[w] || 0) + 1); return m; });
  const df = {}; docs.forEach(d => Object.keys(d).forEach(w => df[w] = (df[w] || 0) + 1));
  const score = (q, j) => { let s = 0; new Set(toks(q.q + ' ' + q.opts[q.ans] + ' ' + q.exp)).forEach(w => { if (docs[j][w]) s += Math.log(1 + docs[j][w]) * Math.log((docs.length + 1) / df[w]); }); return s; };
  const best = c.questions.map((q, i) => { const sc = secs.map((_, j) => score(q, j)); const j = sc.indexOf(Math.max(...sc)); const second = [...sc].sort((a, b) => b - a)[1] || 0; return { i, sec: secs[j], s: sc[j], sure: sc[j] >= 4 && sc[j] >= second * 1.25 }; });
  const perSec = {};
  best.filter(b => b.sure).sort((a, b) => b.s - a.s).forEach(b => { if (!(b.sec in perSec)) perSec[b.sec] = b; });
  const chosen = Object.values(perSec).sort((a, b) => b.s - a.s).slice(0, 4);
  const checks = {}; chosen.forEach(b => checks[b.sec] = b.i);
  return checks;
}

// "How It Connects" items that start with "From Chapter N:" are this chapter's prerequisites.
function connections(c) {
  const sec = c.sections.find(s => /How It Connects/.test(s.h));
  if (!sec) return [];
  const d = new JSDOM(`<div>${sec.html}</div>`).window.document;
  return [...d.querySelectorAll('li')].map(li => {
    const m = li.textContent.match(/^\s*From Chapters? (\d+)/);
    if (!m) return null;
    const id = order[+m[1] - 1];
    const html = li.innerHTML.replace(/^\s*From Chapters? [\d, and]+:\s*/, '');
    const cap = html.replace(/^([a-z])/, m => m.toUpperCase());
    return id && id !== c.id ? { id, html: cap } : null;
  }).filter(Boolean);
}

// Two questions from earlier chapters, chosen the same way every build, for spaced review.
function borrowed(c, prereqs) {
  const out = [], seen = new Set();
  const src = prereqs.map(p => p.id).filter(id => !seen.has(id) && seen.add(id)).slice(0, 2);
  src.forEach((id, n) => {
    const o = byId[id], checks = placeChecks(o), pool = o.questions.map((q, i) => i).filter(i => !Object.values(checks).includes(i));
    const list = pool.length ? pool : o.questions.map((q, i) => i);
    const pick = list[(c.id.length * 7 + n * 3) % list.length];
    out.push({ ...o.questions[pick], from: `From Chapter ${+num(id)}: ${o.label}` });
  });
  return out;
}

const readMin = c => Math.max(3, Math.round(c.sections.reduce((a, s) => a + s.words, 0) / 210));
const times = c => { const r = readMin(c), p = c.code[0] ? 10 : 0, q = Math.max(3, Math.round(c.questions.length * 0.6)); return { r, p, q, all: r + p + q }; };

function polish(html, worked) {
  const dom = new JSDOM(`<div id=r>${html}</div>`), r = dom.window.document.getElementById('r');
  r.querySelectorAll('.sb-item.step .sb-item-tag').forEach(t => { const n = t.textContent.replace(/\D/g, ''); t.setAttribute('data-n', n); t.innerHTML = `<span class="sr">${esc(t.textContent)}</span>`; });
  r.querySelectorAll('.sb-item.step').forEach(s => { const nx = s.nextElementSibling; if (!nx || !nx.classList.contains('step')) s.classList.add('last'); });
  return { html: r.innerHTML, steps: worked ? r.querySelectorAll('.sb-item.step').length : 0 };
}

const icon = { list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>' };
const head = (title, desc, color, extra = '') => `<!DOCTYPE html>
<html lang="en" style="--accent-base:${color}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#FBF9F5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141311" media="(prefers-color-scheme: dark)">
${extra}<style>${css}</style>
</head>
<body>`;

function chapterPage(c) {
  const i = order.indexOf(c.id), prev = order[i - 1], next = order[i + 1];
  const fig = FIGURES[c.id], code = c.code[0], t = times(c);
  const checks = placeChecks(c), prereqs = connections(c);
  const reviewQs = c.questions.filter((q, k) => !Object.values(checks).includes(k)).concat(borrowed(c, prereqs));
  const parts = [], toc = [];
  c.sections.forEach((s, k) => {
    const worked = /Worked Example/.test(s.h), p = polish(s.html, worked);
    toc.push(`<a href="#s${k + 1}" data-sec="${k + 1}"><span class="n">${k + 1}</span><span class="tt">${esc(s.h)}</span>${k in checks ? '<span class="tag">Quick check</span>' : ''}</a>`);
    parts.push(`<section class="sec" id="s${k + 1}" data-sec="${k + 1}" aria-labelledby="h${k + 1}">
<h2 id="h${k + 1}"><span class="n">${k + 1}</span><span>${esc(s.h)}</span></h2>${s.sub ? `<p class="sub">${esc(s.sub)}</p>` : ''}
<div class="body${p.steps >= 3 ? ' worked' : ''}">${p.html}</div>
</section>`);
    if (fig && fig.after === k) parts.push(fig.html);
    if (k in checks) parts.push(`<aside class="qcheck" data-q="${checks[k]}" aria-label="Quick check"><p class="qc-label">Quick check</p><div class="qbox"></div></aside>`);
  });
  if (code) toc.push(`<a href="#code"><span class="n">✎</span><span class="tt">Practise in Python</span><span class="tag">~${t.p} min</span></a>`);
  toc.push(`<a href="#recap"><span class="n">★</span><span class="tt">Key ideas</span></a>`);
  toc.push(`<a href="#review"><span class="n">?</span><span class="tt">Review quiz</span><span class="tag">${reviewQs.length} questions</span></a>`);
  if (code) parts.push(`<section class="part" id="code" aria-labelledby="hcode">
<p class="part-kicker">Practise · about ${t.p} min</p>
<h2 id="hcode">${esc(code.title)}</h2>
<p class="part-intro">${code.desc} Fill in the part marked TODO, press Run to see what it prints, then Check to test it.</p>
<div class="code">
  <div class="code-head"><span class="file">exercise.py</span><span>Python runs in your browser</span></div>
  <label class="sr" for="editor">Your Python code</label>
  <textarea id="editor" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea>
  <div class="code-actions"><button class="btn primary" type="button" data-run="run">▶ Run</button><button class="btn" type="button" data-run="check">✓ Check</button><span class="spacer"></span><button class="btn quiet" type="button" data-run="solution">Solution</button><button class="btn quiet" type="button" data-run="reset">Reset</button></div>
  <div class="out" id="out" aria-live="polite">Press Run to see the output, or Check to test your code.</div>
</div>
</section>`);
  parts.push(`<section class="part" id="recap" aria-labelledby="hrecap">
<p class="part-kicker">Recap</p>
<h2 id="hrecap">Key ideas</h2>
<ul class="points">${c.keyPoints.map(k => `<li><b>${esc(k.title)}</b><span>${k.html}</span></li>`).join('')}</ul>
<div class="caution"><b>Watch out</b><p>${c.watchOut}</p></div>
</section>`);
  parts.push(`<section class="part" id="review" aria-labelledby="hreview">
<p class="part-kicker">Review · about ${t.q} min</p>
<h2 id="hreview">Review quiz</h2>
<p class="part-intro">${reviewQs.length} questions, including ${reviewQs.filter(q => q.from).length ? 'two from earlier chapters so they stay fresh' : 'a mix of ideas from the chapter'}. Each answer is explained. Score 80% or more to mark the chapter done.</p>
<div class="quiz" id="quiz"></div>
</section>`);
  const link = (id, dir, cls) => id ? `<a class="${cls}" href="${id}.html"><span class="dir">${dir}</span><span class="t">${esc(byId[id].label)}</span><span class="m">About ${times(byId[id]).all} min</span></a>` : '<span></span>';
  const qs = c.questions.map(q => ({ q: q.q, opts: q.opts, ans: q.ans, exp: q.exp }));
  const data = { id: c.id, build: BUILD, store: STORE, sections: c.sections.map(s => s.h), harness: J.harness, questions: qs, review: reviewQs.map(q => ({ q: q.q, opts: q.opts, ans: q.ans, exp: q.exp, from: q.from || null })), code: code ? { template: code.template, solution: code.solution, tests: code.tests } : null };
  const builds = prereqs.length ? `<div class="builds"><p class="hd-label">Builds on</p><ul>${prereqs.map(p => `<li><a href="${p.id}.html"><b>${+num(p.id)} · ${esc(byId[p.id].label)}</b></a><span>${p.html}</span></li>`).join('')}</ul></div>` : `<div class="builds"><p class="hd-label">Builds on</p><p class="none">Nothing. Start here.</p></div>`;
  return head(`${c.label} · The Machine Learning Handbook`, shortDef(c.defText), c.color, `<link rel="stylesheet" href="${KATEX}" crossorigin="anonymous">\n`) + `
<header class="bar"><div class="bar-in">
  <a class="bar-btn" href="./">${icon.list}Chapters</a>
  <span class="bar-title" aria-hidden="true">${esc(c.label)}</span>
  <span class="bar-count">${num(c.id)} / ${String(order.length).padStart(2, '0')}</span>
</div><div class="bar-progress"></div></header>
<main class="wrap">
<header class="head">
<p class="eyebrow">Chapter ${+num(c.id)} · ${esc(groupOf(c.id))}</p>
<h1>${esc(c.label)}</h1>
<p class="lede">${c.definition}</p>
<p class="meta">About ${t.all} min: ${t.r} reading${code ? `, ${t.p} Python` : ''}, ${t.q} quiz</p>
<div class="outcomes"><p class="hd-label">By the end you can</p><ul>${(OUTCOMES[c.id] || []).map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
${builds}
<details class="toc-wrap" open><summary>In this chapter</summary><nav class="toc" aria-label="In this chapter">${toc.join('')}</nav></details>
<p class="resume-here" id="resume-here" hidden></p>
</header>
${parts.join('\n')}
<nav class="next" aria-label="Other chapters">
<div class="next-row">${link(prev, '← Previous', '')}${link(next, 'Next →', 'r')}</div>
</nav>
</main>
<script>window.CHAPTER=${JSON.stringify(data).replace(/</g, '\\u003c')};</script>
<script>${chapterJs}</script>
${fig ? `<script>${kit}</script><script>${read(fig.file)}</script>` : ''}
</body></html>
`;
}

function contentsPage() {
  const meta = Object.fromEntries(order.map(id => { const c = byId[id], cks = placeChecks(c); return [id, { label: num(id) + ' · ' + c.label, secs: c.sections.map(s => s.h), code: !!c.code[0], review: c.questions.length - Object.keys(cks).length + Math.min(2, new Set(connections(c).map(p => p.id)).size) }]; }));
  const groups = J.groups.map(g => `<section class="group" aria-labelledby="g-${g.ids[0]}">
<h2 id="g-${g.ids[0]}">${esc(g.title)}</h2>
${g.ids.map(id => { const c = byId[id]; return `<a class="chap" href="${id}.html" style="--c:${c.color}" data-id="${id}"><span class="num">${num(id)}</span><span class="mid"><span class="tt">${esc(c.label)}</span><span class="dd">${esc(shortDef(c.defText))}</span><span class="marks"><span class="mk" data-k="read">Read</span>${c.code[0] ? '<span class="mk" data-k="code">Code</span>' : ''}<span class="mk" data-k="quiz">Quiz</span><span class="time">${times(c).all} min</span></span></span></a>`; }).join('\n')}
</section>`).join('\n');
  return head('The Machine Learning Handbook', 'Twelve short chapters on core machine learning. Each one builds on the last, with quick checks, interactive figures, Python you can run and a review quiz.', '#1A5C3D') + `
<header class="bar"><div class="bar-in"><span class="bar-btn" aria-hidden="true"></span><span class="bar-title" aria-hidden="true">The Machine Learning Handbook</span><span class="bar-count"></span></div><div class="bar-progress"></div></header>
<main class="wrap">
<header class="home-head">
<h1>The Machine Learning Handbook</h1>
<p class="lede">Twelve short chapters that build on each other, from what a model is to ensembles. Each one explains the idea, checks your understanding as you go, works an example step by step, has Python you can run and ends with a review quiz.</p>
<a class="resume" id="resume" href="${order[0]}.html"><span><span class="l" id="resume-l">Start here</span><br><span class="t" id="resume-t">${num(order[0])} · ${esc(byId[order[0]].label)}</span></span><span class="go" aria-hidden="true">→</span></a>
<div class="overall" id="overall" hidden><div class="track"><i id="overall-bar"></i></div><p id="overall-t"></p></div>
</header>
<section class="how" aria-labelledby="how-h">
<h2 id="how-h">How each chapter works</h2>
<ol>
<li><b>Read in short sections.</b> Each chapter lists what you will be able to do and which earlier chapters it builds on.</li>
<li><b>Answer a quick check</b> after the main sections, so you know the idea landed before moving on.</li>
<li><b>Play with a figure</b> where one helps, and step through a worked example one step at a time.</li>
<li><b>Write a little Python</b> in the page, with tests that tell you when it works.</li>
<li><b>Take the review quiz.</b> It mixes in questions from earlier chapters. Score 80% to mark the chapter done.</li>
</ol>
</section>
${groups}
<p class="foot">Python runs in your browser, so there is nothing to install. Your progress stays on this device.</p>
</main>
<script>
(function(){
  var KEY=${JSON.stringify(STORE)},M=${JSON.stringify(meta)},ORDER=${JSON.stringify(order)};
  // Old links used #chapter-id on a single page; send them to the chapter's own page.
  var h=location.hash.slice(1);if(h&&M[h]){location.replace(h+'.html');return;}
  var s={};try{s=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}
  var bar=document.querySelector('.bar'),h1=document.querySelector('h1');
  var t=false;addEventListener('scroll',function(){if(t)return;t=true;requestAnimationFrame(function(){t=false;bar.classList.toggle('scrolled',scrollY>4);bar.classList.toggle('titled',h1.getBoundingClientRect().bottom<0);});},{passive:true});
  var done=0,steps=0,total=0;
  document.querySelectorAll('.chap').forEach(function(a){
    var id=a.dataset.id,m=s[id]||{},info=M[id];
    var st={read:!!m.read,code:!!m.passed,quiz:m.bestPct!==undefined&&m.bestPct>=80};
    a.querySelectorAll('.mk').forEach(function(x){var k=x.dataset.k,on=st[k];x.classList.toggle('on',on);
      if(k==='quiz'&&m.bestPct!==undefined)x.textContent='Quiz '+m.bestPct+'%';
      x.setAttribute('aria-label',(k==='read'?'Read':k==='code'?'Code exercise':'Review quiz')+(on?', done':', not done yet'));});
    var parts=['read','quiz'].concat(info.code?['code']:[]);
    parts.forEach(function(k){total++;if(st[k])steps++;});
    if(st.read&&st.quiz&&(!info.code||st.code)){done++;a.classList.add('done');}
  });
  if(steps>0){var o=document.getElementById('overall');o.hidden=false;document.getElementById('overall-bar').style.width=Math.round(100*steps/total)+'%';document.getElementById('overall-t').textContent=done+' of '+ORDER.length+' chapters done · '+Math.round(100*steps/total)+'% of all steps';}
  var last=s.lastId&&M[s.lastId]?s.lastId:null;
  if(last){
    var m=s[last]||{},r=document.getElementById('resume'),info=M[last];
    var fin=m.read&&m.bestPct>=80&&(!info.code||m.passed);
    var nx=ORDER[ORDER.indexOf(last)+1];
    if(fin&&nx){r.href=nx+'.html';document.getElementById('resume-l').textContent='Up next';document.getElementById('resume-t').textContent=M[nx].label;}
    else{var at=m.at&&m.at>1?m.at:0;r.href=last+'.html'+(at?'#s'+at:'');document.getElementById('resume-l').textContent='Continue reading';document.getElementById('resume-t').textContent=M[last].label+(at&&info.secs[at-1]?' · '+info.secs[at-1]:'');}
  }
})();
</script>
</body></html>
`;
}

fs.mkdirSync(OUT, { recursive: true });
for (const id of order) fs.writeFileSync(path.join(OUT, id + '.html'), chapterPage(byId[id]));
fs.writeFileSync(path.join(OUT, 'index.html'), contentsPage());
fs.writeFileSync(path.join(OUT, 'version.json'), JSON.stringify({ build: BUILD }) + '\n');
console.log('built', order.length, 'chapters, build', BUILD);
for (const id of order) { const c = byId[id], ck = placeChecks(c); console.log(' ', id, 'checks after', Object.keys(ck).map(k => +k + 1).join(','), '· builds on', connections(c).map(p => +num(p.id)).join(',') || '-'); }
