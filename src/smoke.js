// Loads every built page in jsdom and exercises its interactive parts.
// Usage: node smoke.js <builtDir>
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || '/tmp/v4out';
const order = require('./chapters.json').groups.flatMap(g => g.ids);
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('  FAIL', msg); } };
const ctx2d = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ width: 10 }), set: (t, k, v) => (t[k] = v, true) });
function load(f, storage) {
  const errs = [];
  const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(e.message)); vc.on('error', e => errs.push(String(e)));
  const html = fs.readFileSync(path.join(DIR, f), 'utf8').replace(/<link[^>]*katex[^>]*>/, '');
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'https://x.test/h/' + f,
    beforeParse(w) {
      w.HTMLCanvasElement.prototype.getContext = ctx2d;
      Object.defineProperty(w.HTMLCanvasElement.prototype, 'clientWidth', { get: () => 600 });
      w.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 600, height: 400 });
      w.matchMedia = () => ({ matches: false, addEventListener() {} });
      w.fetch = () => Promise.resolve({ ok: false });
      w.confirm = () => true;
      if (storage) w.localStorage.setItem('mlHandbook.v3', storage);
    } });
  return { dom, w: dom.window, d: dom.window.document, errs };
}
let storage = null;
for (const id of order) {
  const { w, d, errs } = load(id + '.html', storage);
  const ids = [...d.querySelectorAll('[id]')].map(e => e.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  ok(!dup.length, id + ' duplicate ids ' + dup);
  ok(d.querySelectorAll('.outcomes li').length === 3, id + ' outcomes');
  ok(d.querySelector('.builds'), id + ' builds-on block');
  d.querySelectorAll('.builds a').forEach(a => ok(fs.existsSync(path.join(DIR, a.getAttribute('href'))), id + ' builds link ' + a.getAttribute('href')));
  // Quick checks
  const qcs = [...d.querySelectorAll('.qcheck')];
  ok(qcs.length >= 2, id + ' quick checks ' + qcs.length);
  qcs.forEach(q => { const o = q.querySelectorAll('.opt'); ok(o.length >= 2, id + ' check options'); o[0].click(); ok(q.querySelector('.why'), id + ' check explanation'); ok(q.querySelectorAll('.opt:disabled').length === o.length, id + ' check locks'); });
  // Worked example reveal
  const ctl = d.querySelector('.step-ctl');
  ok(ctl, id + ' step controls');
  if (ctl) {
    const hiddenBefore = d.querySelectorAll('.body.worked > [hidden]').length;
    ok(hiddenBefore > 0, id + ' steps hidden at first');
    ctl.querySelector('.btn.primary').click();
    ok(d.querySelectorAll('.body.worked > [hidden]').length < hiddenBefore, id + ' next step reveals');
    d.querySelector('.step-ctl .btn.quiet')?.click();
    ok(d.querySelectorAll('.body.worked > [hidden]').length === 0 && !d.querySelector('.step-ctl'), id + ' show all');
  }
  // Review quiz: answer every question correctly
  const R = w.CHAPTER.review;
  for (let i = 0; i < R.length; i++) {
    const right = [...d.querySelectorAll('#quiz .opt')].find(b => +b.dataset.oi === R[i].ans);
    ok(right, id + ' review option ' + i); if (!right) break;
    if (R[i].from) ok(d.querySelector('#quiz .q-from')?.textContent === R[i].from, id + ' from label');
    right.click(); d.querySelector('#quiz [data-act=next]').click();
  }
  ok(/of/.test(d.querySelector('#quiz .result .big')?.textContent || ''), id + ' review result');
  ok(R.filter(q => q.from).length === Math.min(2, new Set(R.filter(q => q.from).map(q => q.from)).size) && (id === 'what-is-ml' || R.some(q => q.from)), id + ' borrowed questions');
  // Code
  const ed = d.getElementById('editor');
  ok(ed && ed.value.length > 20, id + ' editor has starter code');
  d.querySelector('[data-run=solution]').click(); ok(ed.value === w.CHAPTER.code.solution, id + ' solution loads');
  d.querySelector('[data-run=reset]').click(); ok(ed.value === w.CHAPTER.code.template, id + ' reset');
  // Figures
  const fig = d.querySelector('.figure');
  if (fig) {
    const ro = fig.querySelector('.readout');
    fig.querySelectorAll('.seg button').forEach(b => b.click());
    fig.querySelectorAll('input[type=range]').forEach(r => { r.value = r.max; r.dispatchEvent(new w.Event('input')); });
    fig.querySelectorAll('[data-act]').forEach(b => { for (let k = 0; k < 12; k++) b.click(); });
    fig.querySelector('canvas').dispatchEvent(new w.MouseEvent('click', { clientX: 300, clientY: 150, bubbles: true }));
    ok(ro.textContent.trim().length > 20, id + ' figure readout: ' + ro.textContent.slice(0, 60));
    console.log('  fig', fig.id, '→', ro.textContent.replace(/\s+/g, ' ').slice(0, 110));
  }
  // Pretend the reader finished the recap so the contents page shows marks.
  const st = JSON.parse(w.localStorage.getItem('mlHandbook.v3'));
  ok(st[id] && st[id].bestPct === 100 && Object.keys(st[id].checks).length === qcs.length, id + ' progress saved');
  st[id].read = true; st[id].passed = true; storage = JSON.stringify(st);
  ok(!errs.length, id + ' errors ' + errs.join(' | '));
  console.log(id, 'checks', qcs.length, 'review', R.length, 'steps', d.querySelectorAll('.sb-item.step').length, errs.length ? 'ERRORS' : 'ok');
}
{
  const s = JSON.parse(storage); s.lastId = 'knn'; s.knn.bestPct = 50; s.knn.at = 3;
  const { d, errs } = load('index.html', JSON.stringify(s));
  ok(d.querySelectorAll('.chap').length === 12, 'contents rows');
  ok(d.querySelectorAll('.mk.on').length >= 30, 'contents marks ' + d.querySelectorAll('.mk.on').length);
  ok(d.querySelectorAll('.chap.done').length === 11, 'done chapters ' + d.querySelectorAll('.chap.done').length);
  console.log('contents resume', d.getElementById('resume').getAttribute('href'), '|', d.getElementById('resume-t').textContent, '|', d.getElementById('overall-t').textContent);
  ok(d.getElementById('resume').getAttribute('href') === 'knn.html#s3', 'resume to section');
  ok(!errs.length, 'contents errors ' + errs);
}
{ const { w } = load('index.html'); }
console.log(fails ? fails + ' FAILURES' : 'ALL PASSED');
process.exit(fails ? 1 : 0);
