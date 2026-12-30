// P0 专项验证：新手引导 → 听音找物任务 → 音频包/回退 → 球体拾取 → 动态分辨率 → PWA 离线
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'tools', 'shots');
fs.mkdirSync(OUT, { recursive: true });
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL_BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  window.__spoken = [];
  try {
    const s = window.speechSynthesis;
    if (s) {
      const orig = s.speak.bind(s);
      s.speak = (u) => { try { window.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); } catch (e) { /* ignore */ } try { return orig(u); } catch (e) { /* ignore */ } };
    }
  } catch (e) { /* ignore */ }
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

const results = [];
const check = (name, ok, extra = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  -> ' + extra : ''}`);
};
const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });
const wait = (ms) => page.waitForTimeout(ms);

// 等相机停稳（位置连续两次采样几乎不变），无头低帧率下相机阻尼收敛较慢
async function waitCamSettled(timeoutMs = 9000) {
  const t0 = Date.now();
  let last = null;
  while (Date.now() - t0 < timeoutMs) {
    const c = await page.evaluate(() => { const p = window.__fairy.camera.position; return [p.x, p.y, p.z]; });
    if (last && Math.hypot(c[0] - last[0], c[1] - last[1], c[2] - last[2]) < 0.03) return;
    last = c;
    await wait(300);
  }
}

async function goNear(item) {
  const x = item.baseX !== undefined ? item.baseX : item.x;
  const z = item.baseZ !== undefined ? item.baseZ : item.z;
  // 依次尝试目标四周的机位，选一个“相机停稳后目标投影中心不被其他物体挡住”的位置（例如奶奶南侧有大树遮挡）
  const offsets = [[0, 3.4], [3.4, 0], [-3.4, 0], [0, -3.4]];
  for (const [dx, dz] of offsets) {
    await page.evaluate(([px, pz]) => {
      const a = window.__fairy.avatar;
      a.setPosition(px, pz);
      a.heading = Math.PI; a.targetHeading = Math.PI; a.root.rotation.y = Math.PI;
    }, [x + dx, z + dz]);
    await waitCamSettled();
    const clear = await page.evaluate(() => {
      const F = window.__fairy;
      const THREE = F.THREE;
      // 引导阶段检查引导目标，任务阶段检查任务目标；都没有时直接用第一个机位
      const it = F.quest.active ? F.quest.targetItem : (F.tutorial.active ? F.tutorial.targetItem : null);
      if (!it) return true;
      const v = it.center.clone().project(F.camera);
      if (Math.abs(v.x) > 0.85 || Math.abs(v.y) > 0.8) return false;
      const rc = new THREE.Raycaster();
      rc.setFromCamera(new THREE.Vector2(v.x, v.y), F.camera);
      const hits = rc.intersectObjects(F.world.holderRoot.children, true);
      for (const h of hits) {
        let o = h.object;
        let owner = null;
        while (o) {
          if (o.userData && (o.userData.owner || o.userData.item)) { owner = o.userData.owner || o.userData.item; break; }
          o = o.parent;
        }
        if (owner) return owner === it;
      }
      return false;
    });
    if (clear) return;
  }
}

async function targetPoint() {
  return page.evaluate(() => {
    const F = window.__fairy;
    const it = F.quest.targetItem;
    if (!it) return null;
    const v = it.center.clone().project(F.camera);
    return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, word: it.data.word, inView: Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.85 };
  });
}

await page.goto(URL_BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
await wait(800);
await page.click('#btnStart');
await wait(700);
await page.click('#btnGo');
await wait(1800);

// ============================================================ 1. 新手引导
const t0 = await page.evaluate(() => ({ active: window.__fairy.tutorial.active, step: window.__fairy.tutorial.step, hintFaded: document.getElementById('hint').classList.contains('fade'), tutShown: !document.getElementById('tutorial').classList.contains('hidden') }));
check('首次进入自动开启 3 步引导', t0.active && t0.step === 1 && t0.tutShown && t0.hintFaded, JSON.stringify(t0));
await shot('61-p0-tutorial-step1');

// 推摇杆走一段（低帧率环境多按一会儿）
const joyBox = await page.locator('#joystick').boundingBox();
const jx = joyBox.x + joyBox.width / 2;
const jy = joyBox.y + joyBox.height / 2;
await page.mouse.move(jx, jy);
await page.mouse.down();
await page.mouse.move(jx, jy - 45, { steps: 3 });
let step2 = false;
for (let i = 0; i < 12; i++) {
  await wait(700);
  step2 = await page.evaluate(() => window.__fairy.tutorial.step === 2);
  if (step2) break;
}
await page.mouse.up();
await wait(900);
const t2 = await page.evaluate(() => ({ step: window.__fairy.tutorial.step, text: document.getElementById('tutText').textContent, ptr: !document.getElementById('pointer').classList.contains('hidden') }));
check('引导第 1 步：推摇杆走路后进入第 2 步', step2 && t2.step === 2 && t2.ptr, JSON.stringify(t2));
await shot('62-p0-tutorial-step2');

// 点击引导目标物品（等待角色停稳后重算投影，最多重试 3 次）
async function waitStill() {
  for (let i = 0; i < 12; i++) {
    const v = await page.evaluate(() => Math.hypot(window.__fairy.velocity.x, window.__fairy.velocity.z));
    if (v < 0.05) break;
    await wait(450);
  }
}
async function clickTutTarget() {
  for (let attempt = 0; attempt < 4; attempt++) {
    await waitStill();
    const pt = await page.evaluate(() => {
      const F = window.__fairy;
      const it = F.tutorial.targetItem;
      if (!it) return null;
      const v = it.center.clone().project(F.camera);
      return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, inView: Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.85 };
    });
    if (!pt) return;
    if (!pt.inView) {
      const base = await page.evaluate(() => { const it = window.__fairy.tutorial.targetItem; return { x: it.baseX, z: it.baseZ }; });
      await goNear(base);
      continue;
    }
    await page.mouse.click(pt.x, pt.y);
    await wait(1400);
    if (await page.evaluate(() => window.__fairy.tutorial.step !== 2)) return;
  }
}
await clickTutTarget();
const t3 = await page.evaluate(() => ({ step: window.__fairy.tutorial.step, text: document.getElementById('tutText').textContent, target: window.__fairy.tutorial.targetItem && window.__fairy.tutorial.targetItem.data.word }));
check('引导第 2 步：点击物品后进入第 3 步（双击人物）', t3.step === 3 && /双击/.test(t3.text), JSON.stringify(t3));
await shot('63-p0-tutorial-step3');

// 双击引导目标人物
let dlgShownAtFinish = false;
const npcTarget = await page.evaluate(() => { const it = window.__fairy.tutorial.targetItem; return it ? { x: it.baseX, z: it.baseZ } : null; });
if (npcTarget) {
  await goNear(npcTarget);
  const np = await page.evaluate(() => {
    const F = window.__fairy;
    const it = F.tutorial.targetItem;
    const v = it.center.clone().project(F.camera);
    return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, word: it.data.word };
  });
  await page.mouse.click(np.x, np.y);
  await wait(150);
  await page.mouse.click(np.x, np.y);
  // 对话卡出现后 1.1 秒会自动开始听音找物并收起对话卡，这里快速轮询确认它确实弹出过
  for (let i = 0; i < 14; i++) {
    await wait(60);
    if (await page.evaluate(() => document.getElementById('dialogue').classList.contains('show'))) { dlgShownAtFinish = true; break; }
  }
  await wait(1500);
}
const tDone = await page.evaluate(() => ({ active: window.__fairy.tutorial.active, tutHidden: document.getElementById('tutorial').classList.contains('hidden'), questActive: window.__fairy.quest.active }));
check('引导第 3 步：双击人物弹出对话并结束引导', !tDone.active && dlgShownAtFinish && tDone.tutHidden, JSON.stringify({ ...tDone, dlgShownAtFinish }));
await shot('64-p0-tutorial-done');

// ============================================================ 2. 听音找物任务
// 引导结束后会自动开始第一轮
let questOn = false;
for (let i = 0; i < 8; i++) {
  await wait(700);
  questOn = await page.evaluate(() => window.__fairy.quest.active);
  if (questOn) break;
}
const q0 = await page.evaluate(() => ({
  active: window.__fairy.quest.active, queue: window.__fairy.quest.queue, target: window.__fairy.quest.targetWord,
  barShown: !document.getElementById('questBar').classList.contains('hidden'),
  last: window.__fairy.audio.lastPlayed,
}));
check('引导结束后自动开始听音找物', q0.active && q0.queue.length === 3 && q0.barShown && !!q0.target, JSON.stringify({ queue: q0.queue, target: q0.target }));
check('任务出题播放 Find the ... 音频', q0.last && /^find\/.+\.mp3$/.test(q0.last.path) && /^Find the /.test(q0.last.text), JSON.stringify(q0.last));
await wait(500);
await shot('65-p0-quest-start');

// 逐题作答：把角色传到目标附近再点击
let learnedNew = 0;
for (let q = 0; q < 3; q++) {
  const state = await page.evaluate(() => {
    const F = window.__fairy;
    return { active: F.quest.active, index: F.quest.index, target: F.quest.targetWord, locked: F.quest.locked, learnedBefore: F.learned.has(F.quest.targetWord) };
  });
  if (!state.active) break;
  const tItem = await page.evaluate(() => window.__fairy.quest.targetItem);
  await goNear(tItem);
  const pt = await targetPoint();
  if (q === 0) {
    // 第一题：先故意点错一次，检查温柔提示
    const wrongPt = await page.evaluate(() => {
      const F = window.__fairy;
      const w = innerWidth, h = innerHeight;
      let best = null;
      for (const it of F.world.items) {
        if (it.data.word === F.quest.targetWord || it.data.word === 'water' || it.data.kind === 'npc') continue;
        const v = it.center.clone().project(F.camera);
        if (Math.abs(v.x) > 0.75 || Math.abs(v.y) > 0.7) continue;
        const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
        if (sy < 140 || sy > h - 200) continue;
        const d = Math.hypot(sx - w / 2, sy - h * 0.5);
        if (!best || d < best.d) best = { x: sx, y: sy, d, word: it.data.word };
      }
      return best;
    });
    if (wrongPt) {
      await page.mouse.click(wrongPt.x, wrongPt.y);
      await wait(800);
      const wr = await page.evaluate(() => ({ wrong: window.__fairy.quest.wrong, sub: document.getElementById('qbSub').textContent, active: window.__fairy.quest.active }));
      check('点错物品：温柔提示且不结束任务', wr.active && wr.wrong >= 1 && /不是这个|这边/.test(wr.sub), JSON.stringify({ wrong: wr.wrong, sub: wr.sub }));
      await shot('66-p0-quest-wrong');
    }
    await wait(400);
  }
  const pt2 = await targetPoint();
  await page.mouse.click(pt2.x, pt2.y);
  await wait(700);
  const after = await page.evaluate(([word, wasLearned]) => {
    const F = window.__fairy;
    const p = F.progress[word];
    return {
      learned: F.learned.has(word), isNew: !wasLearned, right: p && p.right, level: p && p.level, dueFuture: !!(p && p.due > Date.now()),
      last: F.audio.lastPlayed, sub: document.getElementById('qbSub').textContent, locked: F.quest.locked,
    };
  }, [state.target, state.learnedBefore]);
  if (q === 0) {
    check('点对目标：奖励反馈 + 间隔重复进度更新', after.learned && after.right >= 1 && after.level >= 1 && after.dueFuture && /找到啦/.test(after.sub), JSON.stringify({ right: after.right, level: after.level, due: after.dueFuture, sub: after.sub }));
    await shot('67-p0-quest-correct');
  }
  if (after.isNew) learnedNew++;
  await wait(2100); // 等待进入下一题
}

const qDone = await page.evaluate(() => ({
  doneShown: !document.getElementById('questDone').classList.contains('hidden'),
  sub: document.getElementById('qdSub').textContent,
  stickers: document.querySelectorAll('#qdStickers .qd-sticker').length,
  active: window.__fairy.quest.active,
  barHidden: document.getElementById('questBar').classList.contains('hidden'),
}));
check('完成 3 题弹出奖励弹窗', qDone.doneShown && qDone.stickers === 3 && !qDone.active && qDone.barHidden, JSON.stringify(qDone));
await shot('68-p0-quest-done');

// 再来一轮 + 关闭任务
await page.click('#qdAgain');
await wait(900);
const again = await page.evaluate(() => ({ active: window.__fairy.quest.active, queue: window.__fairy.quest.queue.length, doneHidden: document.getElementById('questDone').classList.contains('hidden'), bar: !document.getElementById('questBar').classList.contains('hidden') }));
check('“再来一轮”重新开始任务', again.active && again.queue === 3 && again.doneHidden && again.bar, JSON.stringify(again));
await page.click('#qbClose');
await wait(600);
const stopped = await page.evaluate(() => ({ active: window.__fairy.quest.active, bar: document.getElementById('questBar').classList.contains('hidden'), ptr: document.getElementById('pointer').classList.contains('hidden') }));
check('任务条 ✕ 可结束任务', !stopped.active && stopped.bar && stopped.ptr, JSON.stringify(stopped));
// 🎯 按钮重新开始
await page.click('#btnQuest');
await wait(900);
const restarted = await page.evaluate(() => ({ active: window.__fairy.quest.active, bar: !document.getElementById('questBar').classList.contains('hidden') }));
check('右下角 🎯 按钮可重新开始任务', restarted.active && restarted.bar, JSON.stringify(restarted));
await page.click('#qbClose');
await wait(500);

// ============================================================ 3. 球体拾取（小物品）
// 从"周围较空旷"的小物品里依次尝试，传送到旁边后确认投影附近无其他物品，再点击中心偏移 20px 处
const candidates = await page.evaluate(() => {
  const F = window.__fairy;
  const items = F.world.items.filter((i) => i.data.kind !== 'npc' && i.data.word !== 'water' && i.radius <= 1.0);
  const scored = [];
  for (const it of items) {
    let minD = Infinity;
    for (const o of F.world.items) {
      if (o === it) continue;
      const d = Math.hypot(o.baseX - it.baseX, o.baseZ - it.baseZ);
      if (d < minD) minD = d;
    }
    scored.push({ x: it.baseX, z: it.baseZ, word: it.data.word, id: it.data.id, minD });
  }
  scored.sort((a, b) => b.minD - a.minD);
  return scored.slice(0, 6);
});
let pickedOk = false;
let pickInfo = '';
for (const cand of candidates) {
  await goNear(cand);
  const info = await page.evaluate((id) => {
    const F = window.__fairy;
    const w = innerWidth, h = innerHeight;
    const proj = (it) => { const v = it.center.clone().project(F.camera); return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, z: v.z }; };
    const it = F.world.items.find((i) => i.data.id === id);
    const p = proj(it);
    let minPx = Infinity;
    for (const o of F.world.items) {
      if (o === it || o.data.word === 'water') continue;
      const q = proj(o);
      if (q.z > 1 || q.z < -1) continue;
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < minPx) minPx = d;
    }
    return { x: p.x, y: p.y, minPx, r: it.radius, hitR: it.hitRadius, inView: Math.abs(p.x - w / 2) < w * 0.35 && p.y > 140 && p.y < h - 200 };
  }, cand.id);
  pickInfo = `${cand.word} minPx=${info.minPx.toFixed(0)} r=${info.r.toFixed(2)} hitR=${info.hitR.toFixed(2)}`;
  if (!info.inView || info.minPx < 80) continue;
  await page.mouse.click(info.x + 20, info.y + 12);
  await wait(900);
  const pick = await page.evaluate(() => ({ last: window.__fairy.audio.lastPlayed, card: document.getElementById('wcEn').textContent }));
  if (pick.card === cand.word && pick.last && pick.last.path === `words/${cand.word}.mp3`) {
    pickedOk = true;
    pickInfo += ` -> ${pick.card}`;
    break;
  }
  pickInfo += ` -> ${pick.card}`;
}
check('小物品点击偏移 20px 仍能命中（命中球拾取）', pickedOk, pickInfo);

// ============================================================ 4. 音频包完整性与回退
const pack = await page.evaluate(() => {
  const a = window.__fairy.audio;
  return {
    words: Object.keys(a.pack.words).length,
    find: Object.keys(a.pack.find).length,
    dlg: Object.values(a.pack.dialogues).reduce((n, arr) => n + arr.length, 0),
    wordsNormal: Object.keys(a.pack.wordsNormal || {}).length,
    letters: Object.keys(a.pack.letters || {}).length,
    quiz: Object.keys(a.pack.quiz || {}).length,
    police: a._resolvePack({ type: 'dialogue', word: 'police officer', index: 2 }),
    ice: a._resolvePack({ type: 'word', word: 'ice cream' }),
    findIce: a._resolvePack({ type: 'find', word: 'ice cream' }),
    normal: a._resolvePack({ type: 'word', word: 'apple', rate: 'normal' }),
    quizQ: a._resolvePack({ type: 'quiz', word: 'mom', part: 'q' }),
    quizR: a._resolvePack({ type: 'quiz', word: 'mom', part: 'r0' }),
  };
});
check('内置音频包完整（单词 / 正常语速 / 题目 / 对话 / 字母 / 问答）', pack.words === 312 && pack.wordsNormal === 312 && pack.find === 312 && pack.dlg === 72 && pack.letters === 26 && pack.quiz === 24 && pack.police === 'dialogues/police-officer-3.mp3' && pack.ice === 'words/ice-cream.mp3' && pack.findIce === 'find/ice-cream.mp3' && pack.normal === 'words-normal/apple.mp3' && pack.quizQ === 'quiz/mom-q.mp3' && pack.quizR === 'quiz/mom-r1.mp3', JSON.stringify(pack));

const fb = await page.evaluate(async () => {
  const a = window.__fairy.audio;
  a.usePack = false;
  const before = window.__spoken.length;
  a.speak('apple', { key: { type: 'word', word: 'apple' } });
  await new Promise((r) => setTimeout(r, 500));
  const added = window.__spoken.length - before;
  const last = window.__spoken[window.__spoken.length - 1];
  a.usePack = true;
  return { added, last, playedPath: a.lastPlayed && a.lastPlayed.path };
});
check('音频缺失时回退系统语音（Web Speech）', fb.added === 1 && fb.last && fb.last.text === 'apple' && fb.playedPath === null, JSON.stringify(fb));

// ============================================================ 5. 动态分辨率
const perf = await page.evaluate(() => window.__fairy.perf);
check('动态分辨率阶梯已就绪', Array.isArray(perf.steps) && perf.steps.length >= 2 && perf.steps.includes(perf.dpr) && perf.dpr <= perf.steps[0], JSON.stringify(perf));

// ============================================================ 6. PWA
const manifest = await page.evaluate(async () => {
  const r = await fetch('manifest.webmanifest');
  return r.ok ? r.json() : null;
});
check('manifest 可访问且配置正确', !!manifest && manifest.display === 'standalone' && manifest.icons.length === 3 && /童话英语/.test(manifest.name), manifest ? `${manifest.short_name} / ${manifest.icons.length} icons` : 'null');

await page.evaluate(async () => { await navigator.serviceWorker.ready; });
let cacheInfo = { keys: [], total: 0 };
for (let i = 0; i < 90; i++) {
  cacheInfo = await page.evaluate(async () => {
    const keys = await caches.keys();
    let total = 0;
    for (const k of keys) { const c = await caches.open(k); total += (await c.keys()).length; }
    return { keys, total };
  });
  if (cacheInfo.total >= 700) break;
  await wait(700);
}
const firstVisitCache = await page.evaluate(async () => {
  const keys = await caches.keys();
  const c = await caches.open(keys[0]);
  const urls = (await c.keys()).map((r) => r.url);
  return { total: urls.length, hasOven: urls.some((u) => u.includes('words/oven.mp3')), hasDress: urls.some((u) => u.includes('words/dress.mp3')), hasApple: urls.some((u) => u.includes('words/apple.mp3')) };
});
check('Service Worker 首访预缓存核心与室外音频（758 项；未进屋不下载室内音频）', cacheInfo.keys.some((k) => k.startsWith('fwl-')) && firstVisitCache.total >= 700 && firstVisitCache.total <= 800 && firstVisitCache.hasApple && !firstVisitCache.hasOven && !firstVisitCache.hasDress, JSON.stringify({ ...cacheInfo, ...firstVisitCache }));
await shot('69-p0-pwa-installed');

// 断网后重新加载并进入世界
await ctx.setOffline(true);
let offlineOk = false;
try {
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.__fairy && window.__fairy.state === 'home', null, { timeout: 20000 });
  offlineOk = true;
} catch (e) {
  offlineOk = false;
}
check('断网后仍可加载应用（Service Worker 缓存）', offlineOk);
if (offlineOk) {
  await wait(700);
  await page.click('#btnStart');
  await wait(700);
  await page.click('#btnGo');
  await wait(2000);
  const off = await page.evaluate(async () => {
    const F = window.__fairy;
    const r = await fetch('assets/audio/words/apple.mp3');
    const buf = await r.arrayBuffer();
    F.audio.speak('apple', { key: { type: 'word', word: 'apple' } });
    await new Promise((res) => setTimeout(res, 900));
    return { state: F.state, audioStatus: r.status, audioLen: buf.byteLength, last: F.audio.lastPlayed, elSrc: F.audio._el ? F.audio._el.src : null };
  });
  check('离线状态下进入世界并播放内置音频', off.state === 'world' && off.audioStatus === 200 && off.audioLen > 2000 && off.last && off.last.path === 'words/apple.mp3', JSON.stringify({ state: off.state, status: off.audioStatus, len: off.audioLen, last: off.last && off.last.path }));
  await shot('70-p0-offline-world');
}
await ctx.setOffline(false);

console.log('\n==== 汇总 ====');
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} 通过`);
if (failed.length) console.log('失败项：', failed.map((f) => f.name).join(' | '));
console.log('页面错误：', errors.length ? errors.join('\n') : '(none)');

await browser.close();
server.close();
process.exit(failed.length ? 1 : 0);
