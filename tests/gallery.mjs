// 图库前端回归：加载真实 gallery.html + 真实 gallery.js，经 Worker 仿真走
// 认证门、分组渲染、限量、搜索、查看器、选择删除（乐观更新 + 15/批分块）。
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import worker from '../page/_worker.js';
const require = createRequire(import.meta.url);
const { JSDOM, VirtualConsole } = require('jsdom'), idb = require('fake-indexeddb');
const { Bucket, FixedLengthStream, context } = require('./platform.mjs');
globalThis.FixedLengthStream = FixedLengthStream;

const bucket = new Bucket(), ctx = context();
const env = { RP_SYNC_R2: bucket, RP_SYNC_PASSWORD: 'gallery-test' };
const hex = i => 'a'.repeat(62) + String(i).padStart(2, '0');
const seed = async (name, count) => {
    for (let i = 0; i < count; i++) await bucket.put(`rp-images/characters/${name}/${hex(i)}`, new Uint8Array([i + 1]), { httpMetadata: { contentType: 'image/png' } });
};

const html = await readFile(new URL('../page/gallery.html', import.meta.url), 'utf8');
const dom = new JSDOM(html, { url: 'https://test.local/image', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
const w = dom.window;
const requests = [];
let storageUnavailable = false, storageOverride = null;
for (const name of ['IDBFactory', 'IDBDatabase', 'IDBObjectStore', 'IDBCursor', 'IDBTransaction', 'IDBKeyRange']) w[name] = idb[name];
Object.assign(w, { indexedDB: new idb.IDBFactory(), TextEncoder, TextDecoder, AbortController, confirm: () => true, fetch: async (path, init) => {
    const request = new Request(new URL(path, 'https://test.local'), init);
    requests.push(request);
    if (storageUnavailable && new URL(request.url).pathname === '/api/rp-storage') return new Response(null, { status: 503 });
    if (storageOverride && new URL(request.url).pathname === '/api/rp-storage') return Response.json(storageOverride);
    return worker.fetch(request, env, ctx);
} });
Object.defineProperty(w, 'crypto', { value: globalThis.crypto });
const $ = id => w.document.getElementById(id);
const settle = () => new Promise(r => setTimeout(r, 30));
const until = async (probe, label) => { for (let i = 0; i < 100; i++) { const v = probe(); if (v) return v; await settle(); } throw new Error('timeout: ' + label); };

let checks = 0;
const check = (ok, label) => { assert.ok(ok, label); checks++; };

// 1. 无密码：锁卡出现，错误密码被拒，正确密码进入。
await seed('星野', 3); await seed('绫地', 2);
await bucket.put('rp-sync/v2/manifest.json', new Uint8Array(4));
await bucket.put('rp-h3/jobs/1/video.mp4', new Uint8Array(5));
w.eval(await readFile(new URL('../page/gallery.js', import.meta.url), 'utf8'));
await until(() => !$('auth').classList.contains('hidden'), 'auth card');
check($('app').classList.contains('hidden'), 'unauthenticated app hidden');
$('password').value = 'wrong';
$('login').click();
check((await until(() => $('authMsg').textContent, 'auth error')) === '密码不正确。', 'wrong password message');
check(!$('auth').classList.contains('hidden'), 'wrong password stays on auth card');
$('password').value = 'gallery-test';
$('login').click();
await until(() => !$('app').classList.contains('hidden'), 'app visible');

// 2. 分组渲染与统计（星野 3 + 绫地 2 = 5 张，桌面限量 8 → 全显）。
await until(() => w.document.querySelectorAll('.album').length === 2, 'albums');
check(w.document.querySelectorAll('.album').length === 2, 'two character groups');
check(w.document.querySelectorAll('.photo').length === 5, 'all tiles rendered under limit');
check($('stats').textContent.startsWith('5 张图片'), 'stats count');
check(w.document.querySelector('.album-title').textContent === '星野', 'group order by name');
await until(() => !$('storageStats').classList.contains('hidden'), 'storage stats');
check($('storageStats').textContent === 'R2 总占用 14 B / 10 GB（0% · 同步 4 B / 图片 5 B / 视频 5 B）', 'storage breakdown');
const storageRequest = requests.find(request => new URL(request.url).pathname === '/api/rp-storage');
check(storageRequest?.method === 'GET' && storageRequest.headers.get('x-rp-sync-password') === env.RP_SYNC_PASSWORD, 'storage request uses the sync password');
const pills = [...$('charJump').querySelectorAll('.char-pill')];
check(!$('charJump').classList.contains('hidden') && pills.map(pill => pill.textContent).join(', ') === '星野 (3), 绫地 (2)', 'two character jump pills');
let jump;
const secondAlbum = w.document.querySelector('section.album[data-character="绫地"]');
secondAlbum.scrollIntoView = options => { jump = options; };
pills[1].click();
check(jump?.behavior === 'smooth' && jump.block === 'start', 'pill scrolls to its character album');

// 3. 搜索过滤。
$('filter').value = '绫地';
$('filter').dispatchEvent(new w.Event('input', { bubbles: true }));
await settle();
check(w.document.querySelectorAll('.album').length === 1 && w.document.querySelector('.album-title').textContent === '绫地', 'search filters groups');
check($('charJump').classList.contains('hidden'), 'one character hides jump bar');
$('filter').value = '';
$('filter').dispatchEvent(new w.Event('input', { bubbles: true }));
await settle();

// 4. 查看器：打开、计数、键盘翻页环绕、Esc 关闭。
const firstPhoto = w.document.querySelector('.photo');
firstPhoto.click();
await until(() => !$('viewer').classList.contains('hidden'), 'viewer open');
check($('viewerCount').textContent === '1 / 5', 'viewer position');
const original = new URL($('viewerImage').src);
check($('sendToH3').getAttribute('href') === `/#h3Image=${encodeURIComponent(firstPhoto.dataset.key)}&h3Char=${encodeURIComponent('星野')}`, 'H3 link uses fragment handoff to keep image key out of upstream proxy query');
let blob, download, revoked;
w.URL.createObjectURL = value => { blob = value; return 'blob:original'; };
w.URL.revokeObjectURL = url => { revoked = url; };
w.HTMLAnchorElement.prototype.click = function () { download = { href: this.href, name: this.download }; };
$('downloadImage').click();
await until(() => revoked, 'download object URL revoked');
check(requests.some(request => request.url === original.href && request.method === 'GET'), 'download fetches the original');
check(blob instanceof Blob && blob.type === 'image/png' && blob.size === 1, 'download uses the original image blob');
check(download?.href === 'blob:original' && download.name === '星野-aaaaaaaa.png', 'download anchor has the character, short hash and extension');
check(revoked === 'blob:original' && !w.document.querySelector('a[download]'), 'download cleans up the anchor and object URL');
for (let i = 0; i < 5; i++) w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
await settle();
check($('viewerCount').textContent === '1 / 5', 'viewer wraps around');
w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
await settle();
check($('viewer').classList.contains('hidden') && !$('viewerImage').getAttribute('src'), 'escape closes and clears');

// 5. 选择删除：两张一批（<15），乐观更新即时生效，墓碑落 R2，选中态复位。
$('deleteMode').click();
await settle();
for (const tile of w.document.querySelectorAll('.photo')) tile.click();
await settle();
check($('selectionCount').textContent === '已选 5 张', 'selection counter');
$('deleteSelected').click();
await until(() => w.document.querySelectorAll('.photo').length === 0, 'optimistic removal');
check($('stats').textContent.startsWith('0 张图片'), 'stats after delete');
check(w.document.body.classList.contains('delete-mode') === false, 'delete mode exits after success');
check([...bucket.objects.keys()].filter(k => k.startsWith('rp-images/_deleted/')).length === 5, 'tombstones written');
check($('notice').textContent === '删除完成。', 'success notice');
await until(() => requests.some(request => new URL(request.url).pathname === '/api/rp-storage' && new URL(request.url).search === '?fresh=1'), 'storage refresh after delete');

// 6. 限量渲染 + 显示更多 + 大批量删除按 15/批分块（免费版子请求上限）。
await seed('批量角色', 20);
storageUnavailable = true;
$('refresh').click();
await until(() => w.document.querySelectorAll('.photo').length === 8, 'initial page renders 8 of 20 (desktop limit)');
await until(() => $('storageStats').classList.contains('hidden'), 'storage stats hidden after a failed request');
storageUnavailable = false;
// P2-7: 当 /api/rp-storage 返回 truncated=true 时，图库容量条需对字节和占比标注下界「至少」。
await until(() => !$('refresh').disabled, 'refresh enabled');
storageOverride = {
    ok: true, quotaBytes: 10 * 1024 ** 3, totalBytes: 1024 ** 3, totalHuman: '1.0 GB', percent: 10, warning: false, truncated: true,
    breakdown: { sync: { bytes: 0, human: '0 B', count: 0 }, images: { bytes: 1024 ** 3, human: '1.0 GB', count: 1 }, videos: { bytes: 0, human: '0 B', count: 0 } }
};
$('refresh').click();
await until(() => $('storageStats').textContent.includes('至少 1.0 GB') && $('storageStats').textContent.includes('至少 10%'), 'truncated gallery storage qualified as lower bound');
await until(() => !$('refresh').disabled, 'refresh enabled after truncated storage check');
storageOverride = null;
for (let round = 0; round < 3 && w.document.querySelectorAll('.photo').length < 20; round++) {
    const more = w.document.querySelector('.album-more');
    if (!more) break;
    more.click();
    await settle();
}
await until(() => w.document.querySelectorAll('.photo').length === 20, 'show-more expands to all');
$('deleteMode').click();
await settle();
for (const tile of w.document.querySelectorAll('.photo')) tile.click();
const before = bucket.calls.delete;
$('deleteSelected').click();
await until(() => w.document.querySelectorAll('.photo').length === 0, 'bulk removal');
check(bucket.calls.delete - before >= 2, 'bulk delete split into batches');
check([...bucket.objects.keys()].filter(k => k.startsWith('rp-images/_deleted/') && k.includes('批量角色')).length === 20, 'all bulk tombstones');

w.close(); await ctx.drain();
console.log(`gallery: ${checks} auth, storage, render, jump, viewer, download, selection-delete and batch-split checks passed`);
