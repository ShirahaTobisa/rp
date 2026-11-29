import assert from "node:assert/strict";
import { timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { JSDOM } from "jsdom";

import worker from "../page/_worker.js";
import { Bucket, FixedLengthStream, HTMLRewriter } from "./platform.mjs";

const ADDON_JS = await readFile(new URL("../page/h3-video.js", import.meta.url), "utf8");
const ADDON_VERSION = "2.0.0";
const AUTH_COOKIE_NAME = "__h3_auth";
const MAX_IMAGE_BYTES = 20 * 1024 ** 2;
const MAX_VIDEO_BYTES = 64 * 1024 ** 2;
const PART_BYTES = 12 * 1024 ** 2;
const r2VideoKey = (id) => "rp-h3/jobs/" + id + "/video.mp4";
const r2PosterKey = (id) => "rp-h3/jobs/" + id + "/poster.webp";
const r2MetaKey = (id) => "rp-h3/jobs/" + id + "/meta.json";

crypto.subtle.timingSafeEqual = (a, b) => timingSafeEqual(new Uint8Array(a), new Uint8Array(b));
globalThis.FixedLengthStream = FixedLengthStream;
globalThis.HTMLRewriter = HTMLRewriter;

const origin = "https://worker.example";
const api = "/__h3/api";
const env = {
  H3_ACCESS_TOKEN: "pass + phrase",
  RP_SYNC_PASSWORD: "sync-only-pass",
  H3_CARD_CODE: "card-secret-123",
  H3_BASE_URL: "https://h3.coolhs.com"
};
const id = 42;
const mediaPath = "/__h3/media/" + id;
const bytes = new TextEncoder().encode("0123456789");

function req(path, init) {
  return new Request(origin + path, init);
}

function jsonBody(value) {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(value) };
}

const chatEndpoint = "https://chat.example/gateway/v1/chat/completions";
const chatKey = "browser-chat-key-123";
const chatSettings = {
  apiUrl: " https://chat.example/gateway/// ",
  apiKey: chatKey,
  model: "current-chat",
  fastModel: "fast-chat"
};
const portrait = {
  name: "standard_portrait",
  label: "15 秒竖屏",
  defaultSeconds: 15,
  durations: [15],
  width: 768,
  height: 1344,
  available: true,
  inputKind: "text",
  maxImages: 7,
  maxRefVideos: 2,
  maxRefAudios: 2
};
const landscape = {
  ...portrait,
  name: "plus_30",
  label: "30 秒横屏",
  defaultSeconds: 30,
  durations: [15, 30],
  width: 1184,
  height: 672
};

function message(content, { avatar = "", className = "centered-message-shell" } = {}) {
  return '<div class="' + className + '">' + avatar + '<div class="bubble-column"><div class="msg-bubble-glass">' +
    content + '</div><div class="message-action-bar"></div></div></div>';
}

function chatReply(content) {
  return Response.json({ choices: [{ message: { content } }] });
}

const settleAddon = () => new Promise((resolve) => setImmediate(resolve));

async function openAddon(t, {
  html = "",
  settings = chatSettings,
  fetchChat,
  setup,
  requireAuth = false,
  acceptPassphrase,
  cardConfigured = true,
  externalMock = null
} = {}) {
  const dom = new JSDOM(html, { url: origin, runScripts: "outside-only" });
  const { window } = dom;
  t.after(() => window.close());
  const calls = [];
  const storageReads = [];
  if (settings !== null) {
    window.RPHubStorage = {
      async getStoredValue(key) {
        storageReads.push(key);
        return settings;
      }
    };
  }
  if (externalMock) {
    window.RPHubExternal = externalMock;
  }
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.matchMedia = () => ({ matches: true });
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new window.Event("close"));
  };
  let unlocked = !requireAuth;
  let hasCard = cardConfigured;
  let activeBase = "https://h3.coolhs.com";
  window.fetch = async (url, init = {}) => {
    const path = new URL(url, origin).pathname;
    calls.push({ url, path, init });
    if (path === api + "/status") {
      return Response.json({
        authRequired: requireAuth,
        authenticated: unlocked,
        cardConfigured: hasCard,
        cardSource: hasCard ? "local" : "none",
        baseUrl: activeBase,
        defaultBaseUrl: "https://h3.coolhs.com",
        serverCardConfigured: false,
        r2Enabled: true,
        addonVersion: ADDON_VERSION
      });
    }
    if (path === api + "/auth") {
      if (JSON.parse(init.body).passphrase !== acceptPassphrase) {
        return Response.json({ error: { message: "口令不正确" } }, { status: 401 });
      }
      unlocked = true;
      return Response.json({ authenticated: true });
    }
    if (path === api + "/config") {
      if (init.method === "DELETE") {
        hasCard = false;
        activeBase = "https://h3.coolhs.com";
        return Response.json({ ok: true, cardConfigured: false, cardSource: "none", baseUrl: activeBase, defaultBaseUrl: activeBase, serverCardConfigured: false });
      }
      const b = JSON.parse(init.body);
      hasCard = true;
      if (b.baseUrl) activeBase = b.baseUrl;
      return Response.json({
        ok: true, cardConfigured: true, cardSource: "local",
        baseUrl: activeBase, defaultBaseUrl: "https://h3.coolhs.com",
        serverCardConfigured: false, presets: [portrait, landscape], source: "live"
      });
    }
    if (path === api + "/library") return Response.json({ r2Enabled: true, items: [], nextCursor: null, hasMore: false, totalCount: 0 });
    if (path === "/api/rp-image") return new Response(bytes, { headers: { "Content-Type": "image/png" } });
    if (path === api + "/presets") return Response.json({ presets: [portrait, landscape] });
    if (path === api + "/uploads") return Response.json({ ref: "uploaded-asset" });
    if (path === api + "/jobs") return Response.json({ job: { id, status: "done" } });
    return fetchChat(url, init);
  };
  setup?.(window);
  window.eval(ADDON_JS);
  const host = window.document.getElementById("rph-h3-addon-root");
  const ui = host.shadowRoot;
  const $ = (selector) => ui.querySelector(selector);
  window.RPH_H3_OPEN("compose");
  await settleAddon();
  return {
    $, ui, host, window, calls, storageReads,
    clickMessage(selector) {
      window.document.querySelector(selector + " [data-rph-h3-btn]").click();
    }
  };
}

function withAuth(init = {}, secret = env.H3_ACCESS_TOKEN) {
  const headers = new Headers(init.headers);
  headers.set("x-rp-sync-password", secret);
  return { ...init, headers };
}

function makeContext() {
  return {
    pending: [],
    waitUntil(promise) { this.pending.push(promise); }
  };
}

function makeBucket() {
  return new class extends Bucket {
    parts = [];

    async createMultipartUpload(key, options) {
      const chunks = [];
      return {
        uploadPart: async (partNumber, chunk) => {
          chunks.push(chunk.slice());
          this.parts.push(chunk.length);
          return { partNumber, etag: String(partNumber) };
        },
        complete: async () => this.put(key, Buffer.concat(chunks), options),
        abort: async () => { chunks.length = 0; }
      };
    }
  }();
}

async function seedBucket(bucket, jobId = id, characterName = "") {
  const meta = {
    h3JobId: jobId,
    preset: "standard_portrait",
    prompt: "海边日落 " + jobId,
    characterName,
    width: 768,
    height: 1344,
    seconds: 15,
    hasPoster: false,
    videoKey: r2VideoKey(jobId),
    posterKey: null,
    createdAt: "2026-10-01T00:00:00Z",
    persistedAt: "2026-10-01T00:01:00Z"
  };
  await bucket.put(r2VideoKey(jobId), bytes, { httpMetadata: { contentType: "video/mp4" } });
  await bucket.put(r2MetaKey(jobId), JSON.stringify(meta));
  return meta;
}

test("the v2 addon is valid classic JS, has zero floating trigger, syncs light/dark theme, and respects site lock", async (t) => {
  assert.doesNotThrow(() => new Function(ADDON_JS));
  const { $, ui, host, window } = await openAddon(t, {
    html: '<div class="rp-sync-lock"></div>'
  });
  // Locked on initial open attempt -> dialog stays closed.
  assert.equal(ui.querySelector(".trigger"), null);
  assert.equal($("dialog").open, false);

  // Unlock site -> opens normally and syncs RP-Hub dark/light theme.
  window.document.querySelector(".rp-sync-lock").remove();
  window.RPH_H3_OPEN("compose");
  await settleAddon();
  assert.equal($("dialog").open, true);
  assert.equal(host.getAttribute("data-theme"), "light");
  window.document.documentElement.dataset.appTheme = "dark";
  window.dispatchEvent(new window.CustomEvent("rphub-theme-change", { detail: "dark" }));
  assert.equal(host.getAttribute("data-theme"), "dark");
});

test("native message button, image card button, h3video### inline card, and RP-Hub preset toggle", async (t) => {
  const presetStore = [];
  const externalMock = {
    version: 2,
    h3Preset: {
      name: "H3 视频分镜",
      get() {
        const item = presetStore.find((p) => p.name === "H3 视频分镜");
        return { available: true, exists: Boolean(item), enabled: Boolean(item && item.enabled), content: item?.content || "" };
      },
      ensure(content, enable = false) {
        let item = presetStore.find((p) => p.name === "H3 视频分镜");
        if (!item) { item = { name: "H3 视频分镜", content, enabled: enable }; presetStore.push(item); }
        return { available: true, exists: true, enabled: item.enabled, content: item.content };
      },
      setEnabled(next, content) {
        const info = this.ensure(content, next);
        const item = presetStore.find((p) => p.name === "H3 视频分镜");
        item.enabled = next;
        return { ...info, enabled: next };
      },
      openManager() { return true; }
    },
    h3Context: {
      anchors: { msgBar: ".message-action-bar", msgShell: ".centered-message-shell", msgBubble: ".msg-bubble-glass", msgBody: ".markdown-body", msgThinking: ".native-thinking-wrapper", msgAvatar: ".msg-avatar", row: "[data-chat-index]" },
      character: () => ({ id: "c1", name: "林晚", avatar: "/avatar.png", appearance: "外貌/设定：黑长直发，白衬衫。" }),
      user: () => ({ name: "阿明", description: "温和少年", avatar: "/user.png", person: "second" }),
      chatSettings: () => ({ apiUrl: chatSettings.apiUrl, apiKey: chatKey, model: "current-chat", fastModel: "fast-chat" }),
      scene: () => ({
        character: { id: "c1", name: "林晚", avatar: "/avatar.png", appearance: "外貌/设定：黑长直发，白衬衫。" },
        user: { name: "阿明", description: "温和少年", avatar: "/user.png", person: "second" },
        current: { role: "assistant", isSelf: false, speaker: "林晚", content: "<think>内部推理</think>她轻声说：别走。\n好感度：85\nh3video###@图片1 暖黄走廊里她伸手拉住衣角，低声说别走，缓慢推近她的眉眼。###" },
        preceding: [{ role: "user", isSelf: true, speaker: "阿明", content: "我转身准备离开房间。" }]
      })
    }
  };
  const html = '<div data-chat-index="1">' + message(
    '<div class="markdown-body">她轻声说：别走。\nh3video###@图片1 暖黄走廊里她伸手拉住衣角，低声说别走，缓慢推近她的眉眼。###' +
    '<div class="generated-image-card"><img src="/scene.png"></div></div>',
    { avatar: '<div class="msg-avatar"><img src="/avatar.png"></div>' }
  ) + "</div>";

  const { $, window, calls } = await openAddon(t, { html, externalMock });
  // Preset toggle defaults to OFF and registers NSFW-compatible preset when toggled ON.
  assert.equal($("#rphub-preset-bar").hidden, false);
  assert.equal($("#rphub-preset-toggle").checked, false);
  $("#rphub-preset-toggle").click();
  assert.equal(presetStore.length, 1);
  assert.equal(presetStore[0].enabled, true);
  assert.match(presetStore[0].content, /NSFW/);
  assert.match(presetStore[0].content, /h3video###/);

  // Native message bar button uses RP-Hub's own class without shadow wrapper.
  const msgBtn = window.document.querySelector(".message-action-bar [data-rph-h3-btn='msg']");
  assert.ok(msgBtn.classList.contains("message-action-button"));
  assert.equal(msgBtn.shadowRoot, null);

  // Inline h3video### card hydrated and primary button opens workbench for confirmation (does NOT submit).
  const inlineCard = window.document.querySelector(".magic-h3-inline-card");
  assert.ok(inlineCard);
  const confirmBtn = inlineCard.querySelector(".magic-h3-inline-btn.is-primary");
  assert.equal(confirmBtn.textContent, "打开工作台确认");
  confirmBtn.click();
  await settleAddon();
  assert.equal($("#prompt").value, "@图片1 暖黄走廊里她伸手拉住衣角，低声说别走，缓慢推近她的眉眼。");
  assert.equal(calls.some((c) => c.path.endsWith("/jobs")), false);
});

test("faithful AI compiler cleans noise, includes character/speaker context, sanitizes stray mentions, and supports custom standalone API", async (t) => {
  const html = '<div data-chat-index="1">' + message(
    '<div class="markdown-body"><div class="native-thinking-wrapper">私密推理</div>' +
    '<details><summary>状态栏</summary>好感度 99</details>' +
    '雨停了。她抬头望向天台，低声说：“陪我待一会儿。”' +
    '<div class="generated-image-card"><img src="/api/rp-image?key=rp-images%2Fcharacters%2Ftest%2Faaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"></div></div>',
    { avatar: '<img class="msg-avatar" src="/avatar.png">' }
  ) + "</div>";
  const outputs = [
    chatReply("@图片1 @图片9 雨后微风轻拂，暖光勾勒她抬头望向天台的侧脸，轻声说：“陪我待一会儿。”"),
    chatReply("@图片1 独立模型输出的忠实镜头。")
  ];
  const { $, window, clickMessage, calls } = await openAddon(t, {
    html,
    fetchChat(_url) { return outputs.shift(); }
  });
  clickMessage(".centered-message-shell .message-action-bar");
  await settleAddon();
  assert.doesNotMatch($("#prompt").value, /私密推理|好感度/);
  $("#compile").click();
  await settleAddon();

  // Stray @图片9 stripped gracefully without discarding the compiled prompt!
  assert.equal($("#prompt").value, "@图片1 雨后微风轻拂，暖光勾勒她抬头望向天台的侧脸，轻声说：“陪我待一会儿。”");
  assert.match($("#notice").textContent, /已自动清理 1 个未添加的参考标签/);
  const firstChat = calls.find((c) => c.url === chatEndpoint);
  const reqBody = JSON.parse(firstChat.init.body);
  assert.equal(reqBody.temperature, 0.3);
  assert.equal(firstChat.init.redirect, "follow");
  assert.match(reqBody.messages[0].content, /NSFW/);
  assert.match(reqBody.messages[0].content, /严禁凭空新增/);

  // Enable independent custom storyboard API override -> hits custom URL/key/model instead of RP-Hub chat API.
  $("#custom-ai-enabled").checked = true;
  $("#custom-ai-url").value = "https://fast-custom.example/v1";
  $("#custom-ai-key").value = "custom-sk-999";
  $("#custom-ai-model").value = "gemini-2.5-flash";
  $("#custom-ai-enabled").dispatchEvent(new window.Event("change"));
  $("#compile").click();
  await settleAddon();
  assert.equal($("#prompt").value, "@图片1 独立模型输出的忠实镜头。");
  const customCall = calls.at(-1);
  assert.equal(customCall.url, "https://fast-custom.example/v1/chat/completions");
  assert.equal(new Headers(customCall.init.headers).get("Authorization"), "Bearer custom-sk-999");
  assert.equal(JSON.parse(customCall.init.body).model, "gemini-2.5-flash");
});

test("Worker enforces RP_SYNC_PASSWORD, verifies custom baseUrl+cardCode live, blocks SSRF, caches presets, and paginates/filters R2 library", async (t) => {
  const bucket = makeBucket();
  await seedBucket(bucket, 10, "林晚");
  await seedBucket(bucket, 11, "沈知夏");
  await seedBucket(bucket, 12, "林晚");
  const ctx = makeContext();
  const syncOnlyEnv = { RP_SYNC_PASSWORD: "site-secret", RP_SYNC_R2: bucket };

  // RP_SYNC_PASSWORD strictly enforced even when H3_ACCESS_TOKEN is unset!
  assert.equal((await worker.fetch(req(api + "/library"), syncOnlyEnv, ctx)).status, 401);
  const lockedStatus = await (await worker.fetch(req(api + "/status"), syncOnlyEnv, ctx)).json();
  assert.equal(lockedStatus.authRequired, true);
  assert.equal(lockedStatus.authenticated, false);

  // Strict origin check: X-H3-Client can NO LONGER bypass cross-origin Origin!
  assert.equal((await worker.fetch(req(api + "/auth", {
    ...jsonBody({ passphrase: "site-secret" }),
    headers: { "Content-Type": "application/json", Origin: "https://evil.example", "X-H3-Client": "1" }
  }), syncOnlyEnv, ctx)).status, 403);

  // Auth with RP_SYNC_PASSWORD issues __h3_auth HttpOnly cookie.
  const login = await worker.fetch(req(api + "/auth", jsonBody({ passphrase: "site-secret" })), syncOnlyEnv, ctx);
  assert.equal(login.status, 200);
  const authCookie = login.headers.get("Set-Cookie").split(";")[0];
  assert.ok(authCookie.startsWith(AUTH_COOKIE_NAME + "=v1."));

  // Mock upstream H3 to test live verification, custom baseUrl, invalid card rejection, and preset caching.
  let presetFetches = 0;
  t.mock.method(globalThis, "fetch", async (value, init) => {
    const u = new URL(value);
    assert.equal(u.pathname, "/api/v1/presets");
    presetFetches++;
    if (init.headers.Authorization !== "Bearer good-user-card") {
      return new Response("unauthorized", { status: 401 });
    }
    return Response.json({ presets: [{ name: "standard_portrait", family: "recipe", available: true, durations: [15] }] });
  });

  // SSRF baseUrl rejected.
  const badUrl = await worker.fetch(req(api + "/config", {
    ...jsonBody({ baseUrl: "https://127.0.0.1/api", cardCode: "good-user-card" }),
    headers: { "Content-Type": "application/json", Cookie: authCookie }
  }), syncOnlyEnv, ctx);
  assert.equal(badUrl.status, 400);

  // Bad cardCode rejected BEFORE setting any cookie!
  const badCard = await worker.fetch(req(api + "/config", {
    ...jsonBody({ baseUrl: "https://mirror.h3.example/v1", cardCode: "wrong-card" }),
    headers: { "Content-Type": "application/json", Cookie: authCookie }
  }), syncOnlyEnv, ctx);
  assert.equal(badCard.status, 400);
  assert.equal(badCard.headers.get("Set-Cookie"), null);

  // Valid custom baseUrl + cardCode verified live -> sets BOTH __h3_card and __h3_base HttpOnly cookies + returns presets!
  const goodCfg = await worker.fetch(req(api + "/config", {
    ...jsonBody({ baseUrl: "https://mirror.h3.example/api/v1/", cardCode: "good-user-card" }),
    headers: { "Content-Type": "application/json", Cookie: authCookie }
  }), syncOnlyEnv, ctx);
  assert.equal(goodCfg.status, 200);
  const setCookies = goodCfg.headers.getSetCookie ? goodCfg.headers.getSetCookie() : [goodCfg.headers.get("Set-Cookie")];
  const cookieHeader = [authCookie, ...setCookies.map((c) => c.split(";")[0])].join("; ");
  assert.ok(setCookies.some((c) => c.startsWith("__h3_card=") && c.includes("HttpOnly")));
  assert.ok(setCookies.some((c) => c.startsWith("__h3_base=") && c.includes("HttpOnly")));
  const cfgBody = await goodCfg.json();
  assert.equal(cfgBody.baseUrl, "https://mirror.h3.example");
  assert.equal(cfgBody.cardSource, "local");
  assert.ok(cfgBody.presets.length > 0);
  assert.ok(!JSON.stringify(cfgBody).includes("good-user-card"));

  // Preset 60s cache absorbs repeat GET /presets.
  const countAfterSave = presetFetches;
  const cachedPresets = await worker.fetch(req(api + "/presets", { headers: { Cookie: cookieHeader } }), syncOnlyEnv, ctx);
  assert.equal(cachedPresets.status, 200);
  assert.equal(presetFetches, countAfterSave);

  // R2 library cursor pagination & characterName filtering.
  const page1 = await (await worker.fetch(req(api + "/library?limit=2", { headers: { Cookie: authCookie } }), syncOnlyEnv, ctx)).json();
  assert.deepEqual(page1.items.map((i) => i.h3JobId), [12, 11]);
  assert.equal(page1.hasMore, true);
  assert.equal(page1.nextCursor, 11);
  assert.equal(page1.totalCount, 3);
  const page2 = await (await worker.fetch(req(api + "/library?limit=2&cursor=" + page1.nextCursor, { headers: { Cookie: authCookie } }), syncOnlyEnv, ctx)).json();
  assert.deepEqual(page2.items.map((i) => i.h3JobId), [10]);
  assert.equal(page2.hasMore, false);

  const charOnly = await (await worker.fetch(req(api + "/library?character=" + encodeURIComponent("林晚"), { headers: { Cookie: authCookie } }), syncOnlyEnv, ctx)).json();
  assert.deepEqual(charOnly.items.map((i) => i.h3JobId), [12, 10]);

  // DELETE /config clears both cookies.
  const cleared = await worker.fetch(req(api + "/config", { method: "DELETE", headers: { Cookie: cookieHeader } }), syncOnlyEnv, ctx);
  assert.equal(cleared.status, 200);
  const clearCookies = cleared.headers.getSetCookie ? cleared.headers.getSetCookie() : [cleared.headers.get("Set-Cookie")];
  assert.ok(clearCookies.some((c) => c.startsWith("__h3_card=;") && c.includes("Max-Age=0")));
  assert.ok(clearCookies.some((c) => c.startsWith("__h3_base=;") && c.includes("Max-Age=0")));
});

test("R2 serves GET, Safari probe, HEAD, If-Range, unsatisfiable and download responses", async () => {
  const bucket = makeBucket();
  await seedBucket(bucket);
  await bucket.put(r2PosterKey(id), new Uint8Array([1, 2]), { httpMetadata: { contentType: "image/jpeg" } });
  const serve = (init, kind = "video", download = false) => worker.fetch(
    req(mediaPath + "?kind=" + kind + "&download=" + Number(download), withAuth(init)),
    { ...env, RP_SYNC_R2: bucket }, makeContext()
  );
  const full = await serve();
  assert.equal(full.status, 200);
  assert.equal(full.headers.get("Accept-Ranges"), "bytes");
  assert.equal(await full.text(), "0123456789");
  const partial = await serve({ headers: { Range: "bytes=0-1", "If-Range": full.headers.get("ETag") } }, "video", true);
  assert.equal(partial.status, 206);
  assert.equal(partial.headers.get("Content-Range"), "bytes 0-1/10");
  assert.equal(partial.headers.get("Content-Disposition"), 'attachment; filename="rph-h3-42.mp4"');
  assert.equal(await partial.text(), "01");
  const headCalls = bucket.calls.get;
  const head = await serve({ method: "HEAD", headers: { Range: "bytes=0-1" } }, "poster", true);
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("Content-Length"), "2");
  assert.equal(bucket.calls.get, headCalls);
  for (const range of ["bytes=-0", "bytes=10-11", "bytes=garbage"]) {
    const invalid = await serve({ headers: { Range: range } });
    assert.equal(invalid.status, 416);
    assert.equal(invalid.headers.get("Content-Range"), "bytes */10");
  }
  const multipart = await serve({ headers: { Range: "bytes=0-1,5-6" } });
  assert.equal(multipart.status, 206);
  assert.match(await multipart.text(), /Content-Range: bytes 5-6\/10\r\n\r\n56\r\n/);
});

test("H3 job routes create with characterName, poll with waitUntil, cancel, fall back to R2 after expiry, persist and delete", async (t) => {
  const waiting = { id, status: "pending", preset: "standard_portrait", prompt: "海边日落" };
  const done = { ...waiting, status: "done", has_video: true, has_poster: true };
  const bucket = makeBucket();
  const ctx = makeContext();
  const run = (path, init) => worker.fetch(req(path, withAuth(init)), { ...env, RP_SYNC_R2: bucket }, ctx);
  let expired = false;
  t.mock.method(globalThis, "fetch", async (value, init) => {
    assert.equal(init.headers.Authorization, "Bearer " + env.H3_CARD_CODE);
    assert.equal(init.redirect, "manual");
    const { pathname } = new URL(value);
    if (pathname.endsWith("/presets")) return Response.json({ presets: [] });
    if (pathname.endsWith("/jobs") && init.method === "POST") {
      assert.equal(init.headers["Idempotency-Key"], "same-draft");
      assert.deepEqual(JSON.parse(init.body), { preset: waiting.preset, prompt: waiting.prompt });
      return Response.json({ job: waiting, replayed: false });
    }
    if (pathname.endsWith("/cancel")) return Response.json({ job: { ...waiting, status: "cancelled" } });
    if (pathname.endsWith("/video")) {
      const body = new ReadableStream({
        start(controller) {
          controller.enqueue(new Uint8Array(PART_BYTES));
          controller.enqueue(bytes);
          controller.close();
        }
      });
      return new Response(body, { headers: { "Content-Type": "video/mp4" } });
    }
    if (pathname.endsWith("/poster")) return new Response(bytes, { headers: { "Content-Type": "image/webp", "Content-Length": "10" } });
    if (init.method === "DELETE") return new Response(null, { status: 404 });
    if (expired) return new Response(env.H3_CARD_CODE, { status: 404 });
    return Response.json({ job: { ...done, progress: encodeURIComponent(env.H3_ACCESS_TOKEN), error: env.H3_CARD_CODE } });
  });
  const created = await run(api + "/jobs", jsonBody({ preset: waiting.preset, prompt: waiting.prompt, idempotencyKey: "same-draft", characterName: "林晚" }));
  assert.equal((await created.json()).job.status, "pending");
  await Promise.all(ctx.pending);
  assert.equal((await (await run(api + "/jobs/42/cancel", jsonBody({}))).json()).job.status, "cancelled");
  const detail = await (await run(api + "/jobs/42")).json();
  assert.equal(detail.job.progress, "[已隐藏]");
  assert.equal(detail.job.error, "[已隐藏]");
  await Promise.all(ctx.pending);
  assert.deepEqual(bucket.parts, [PART_BYTES, 10]);
  expired = true;
  const saved = await (await run(api + "/jobs/42")).json();
  assert.equal(saved.storage, "r2");
  assert.equal(saved.characterName, "林晚");
  assert.deepEqual(await (await run(api + "/jobs/42", { method: "DELETE" })).json(), { deleted: true });
  assert.equal((await run(api + "/jobs/42")).status, 404);
  assert.deepEqual((await (await run(api + "/library")).json()).items, []);
});

test("deleting during a background save prevents the R2 job and media from reappearing", async (t) => {
  const bucket = makeBucket();
  const ctx = makeContext();
  const run = (path, init) => worker.fetch(req(path, withAuth(init)), { ...env, RP_SYNC_R2: bucket }, ctx);
  const { promise: mediaStarted, resolve: startMedia } = Promise.withResolvers();
  const { promise: releaseMedia, resolve: finishMedia } = Promise.withResolvers();
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (init.method === "DELETE") return new Response(null, { status: 204 });
    if (url.endsWith("?download=1")) {
      startMedia();
      await releaseMedia;
      return new Response(bytes, { headers: { "Content-Type": "video/mp4", "Content-Length": "10" } });
    }
    return Response.json({ job: { id, status: "done", has_video: true } });
  });
  assert.equal((await run(api + "/jobs/42")).status, 200);
  await mediaStarted;
  try {
    assert.equal((await run(api + "/jobs/42", { method: "DELETE" })).status, 200);
  } finally {
    finishMedia();
  }
  await Promise.all(ctx.pending);
  assert.equal(await bucket.head(r2VideoKey(id)), null);
  assert.equal((await run(mediaPath)).status, 404);
});

test("Worker accepts URL and multipart images and streams multipart video safely", async (t) => {
  const run = (init) => worker.fetch(req(api + "/uploads", withAuth(init)), env, makeContext());
  const max = MAX_IMAGE_BYTES;
  let uploaded = 0;
  t.mock.method(globalThis, "fetch", async (value, init) => {
    const url = new URL(value);
    if (url.hostname === "images.example") {
      if (url.pathname === "/redirect") return Response.redirect("https://127.0.0.1/file", 302);
      return new Response(bytes, { headers: { "Content-Type": "image/png", "Content-Length": "10" } });
    }
    if (url.pathname.endsWith("/presign")) return new Response(null, { status: 404 });
    if (url.pathname === "/api/v1/uploads/video") {
      const form = await new Response(init.body, { headers: init.headers }).formData();
      assert.equal(await form.get("file").text(), "video-data");
      return Response.json({ item: { ref: "stored-video" } });
    }
    uploaded++;
    return Response.json({ items: [{ ref: "stored-image" }] });
  });
  assert.equal((await (await run(jsonBody({ kind: "image", imageUrl: "https://images.example/image" }))).json()).ref, "stored-image");
  for (const url of ["http://images.example/image", "https://[::1]/a", "https://images.example/redirect", "https://device.home.arpa/a"]) {
    assert.equal((await run(jsonBody({ kind: "image", imageUrl: url }))).status, 400, url);
  }
  const form = new FormData();
  form.set("file", new Blob([bytes], { type: "image/png" }), "图.png");
  form.set("kind", "image");
  assert.equal((await (await run({ method: "POST", body: form })).json()).ref, "stored-image");
  form.set("file", new Blob([new Uint8Array(max + 1)], { type: "image/png" }), "oversize.png");
  assert.equal((await run({ method: "POST", body: form })).status, 413);
  assert.equal(uploaded, 2);

  // Streaming video upload check
  const boundary = "test-boundary";
  const body = new TextEncoder().encode(
    "--" + boundary + '\r\nContent-Disposition: form-data; name="kind"\r\n\r\nvideo\r\n--' +
    boundary + '\r\nContent-Disposition: form-data; name="file"; filename="ref.mp4"\r\nContent-Type: video/mp4\r\n\r\nvideo-data\r\n--' +
    boundary + "--\r\n"
  );
  const vRes = await run({
    method: "POST",
    headers: { "Content-Type": "multipart/form-data; boundary=" + boundary },
    body: new ReadableStream({ start(c) { c.enqueue(body); c.close(); } }),
    duplex: "half"
  });
  assert.equal(vRes.status, 200);
  assert.equal((await vRes.json()).ref, "stored-video");
  assert.ok(MAX_VIDEO_BYTES > 0);
});

test("streamed v-html & inline-tag h3video### hydration, late lock close, broken image hide, and avatar restore", async (t) => {
  const html = '<div data-chat-index="1">' + message(
    '<div class="markdown-body"><p>正在思考...</p></div>' +
    '<div class="generated-image-card"><img src="/broken.png"></div>',
    { avatar: '<div class="msg-avatar"><img src="/avatar.png"></div>' }
  ) + "</div>";
  const { $, window } = await openAddon(t, { html });
  const bodyEl = window.document.querySelector(".markdown-body");
  // Simulate Vue v-html updating an existing .markdown-body during streaming, with inline <em> inside tag!
  bodyEl.innerHTML = "<p>她停在门口回头。</p><p>h3video###@图片1 暖黄灯光下她在<em>微风</em>中回眸轻声道别。###</p>";
  await new Promise((r) => setTimeout(r, 30));
  const cards = window.document.querySelectorAll(".magic-h3-inline-card");
  assert.equal(cards.length, 1);
  assert.equal(bodyEl.textContent.includes("h3video###"), false);
  cards[0].querySelector(".magic-h3-inline-btn.is-primary").click();
  await settleAddon();
  assert.equal($("#prompt").value, "@图片1 暖黄灯光下她在微风中回眸轻声道别。");

  // Removing auto-added avatar restores "+ 角色头像" button.
  const imgBtn = window.document.querySelector(".generated-image-card [data-rph-h3-btn='img']");
  assert.equal(imgBtn.hidden, false);
  window.document.querySelector(".generated-image-card img").dispatchEvent(new window.Event("error"));
  assert.equal(imgBtn.hidden, true);

  // Removing auto-added avatar when message had no inline images restores #add-avatar.
  window.document.querySelector(".generated-image-card").remove();
  window.document.querySelector(".message-action-bar [data-rph-h3-btn='msg']").click();
  await settleAddon();
  assert.equal($("#add-avatar").hidden, true);
  $("#refs .remove").click();
  assert.equal($("#add-avatar").hidden, false);

  // Late-mounted .rp-sync-lock closes an already-open H3 drawer.
  assert.equal($("dialog").open, true);
  const lock = window.document.createElement("div");
  lock.className = "rp-sync-lock";
  window.document.body.append(lock);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal($("dialog").open, false);
});

test("library background poll preserves deep pages, filter switches abort stale requests, and empty filtered batch explains scan-more", async (t) => {
  const dom = new JSDOM("<div></div>", { url: origin, runScripts: "outside-only" });
  const { window } = dom;
  t.after(() => window.close());
  Object.defineProperty(window.document, "hidden", { value: false, configurable: true });
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.matchMedia = () => ({ matches: true });
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  window.HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new window.Event("close")); };
  window.RPHubExternal = { h3Context: { character: () => ({ name: "林晚" }), anchors: {} } };

  let now = 1_700_000_000_000;
  window.Date.now = () => now;
  const timers = [];
  window.setTimeout = (fn, ms) => { timers.push({ fn, ms }); return timers.length; };
  window.clearTimeout = () => {};

  const libQueries = [];
  let blockFirstAll = false;
  let releaseFirstAll = null;
  let emptyCharMode = false;
  window.fetch = async (url, init = {}) => {
    const u = new URL(url, origin);
    if (u.pathname === api + "/status") {
      return Response.json({ authRequired: false, authenticated: true, cardConfigured: true, cardSource: "local", baseUrl: "https://h3.coolhs.com", defaultBaseUrl: "https://h3.coolhs.com", serverCardConfigured: false, r2Enabled: true, addonVersion: ADDON_VERSION });
    }
    if (u.pathname === api + "/library") {
      libQueries.push(u.search);
      if (blockFirstAll && !u.searchParams.get("character")) {
        blockFirstAll = false;
        await new Promise((resolve, reject) => {
          releaseFirstAll = resolve;
          init.signal?.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
        });
      }
      if (emptyCharMode && u.searchParams.get("character") === "林晚") {
        return Response.json({ r2Enabled: true, items: [], nextCursor: 15, hasMore: true, totalCount: 40 });
      }
      const cursor = Number(u.searchParams.get("cursor") || 0);
      if (!cursor) {
        return Response.json({ r2Enabled: true, items: [{ h3JobId: 20, preset: "standard_portrait", prompt: "p20", hasPoster: false, characterName: "林晚", createdAt: "2026-01-01" }], nextCursor: 20, hasMore: true, totalCount: 2 });
      }
      return Response.json({ r2Enabled: true, items: [{ h3JobId: 19, preset: "standard_portrait", prompt: "p19", hasPoster: false, characterName: "林晚", createdAt: "2026-01-01" }], nextCursor: null, hasMore: false, totalCount: 2 });
    }
    return Response.json({ presets: [portrait, landscape] });
  };
  window.eval(ADDON_JS);
  await settleAddon();
  await settleAddon();
  const ui = window.document.getElementById("rph-h3-addon-root").shadowRoot;
  const $ = (s) => ui.querySelector(s);

  window.RPH_H3_OPEN("library");
  await settleAddon();
  await settleAddon();
  assert.equal(ui.querySelectorAll("#jobs .job").length, 1);
  $("#load-more").click();
  await settleAddon();
  await settleAddon();
  assert.equal(ui.querySelectorAll("#jobs .job").length, 2);

  // 13s later background poll runs: page 2 item must survive!
  now += 13000;
  await timers.findLast((item) => item.ms === 4000).fn();
  await settleAddon();
  await settleAddon();
  assert.equal(ui.querySelectorAll("#jobs .job").length, 2);

  // Filter switch while unfiltered request is in flight aborts stale request and fetches character query.
  now += 20000;
  libQueries.length = 0;
  blockFirstAll = true;
  emptyCharMode = true;
  window.RPH_H3_OPEN("library");
  await settleAddon();
  $("#filter-char").click();
  releaseFirstAll?.();
  await settleAddon();
  await settleAddon();
  assert.ok(libQueries.some((q) => q.includes("character=")));
  assert.match($("#empty").textContent, /继续扫描更早记录/);
  assert.equal($("#load-more").hidden, false);
});

test("re-compile avoids prompt contamination, includePrev avoids duplication, nested panels strip cleanly, and preset switch blocks excess refVideos", async (t) => {
  const noVidPreset = { ...portrait, name: "no_vid", label: "无参考视频", maxRefVideos: 0, maxRefAudios: 0 };
  const externalMock = {
    version: 2,
    h3Context: {
      anchors: {},
      character: () => ({ name: "林晚", appearance: "黑发" }),
      user: () => ({ name: "阿明", description: "" }),
      chatSettings: () => ({ apiUrl: chatSettings.apiUrl, apiKey: chatKey, model: "current-chat", fastModel: "fast-chat" }),
      scene: () => ({
        character: { name: "林晚", appearance: "黑发" },
        user: { name: "阿明", description: "" },
        current: {
          role: "assistant", isSelf: false, speaker: "林晚",
          content: '<div class="status-panel"><div class="inner">好感度：999</div><div>隐藏状态</div></div>她低声说：“别走。”'
        },
        preceding: [{ role: "user", isSelf: true, speaker: "阿明", content: "我转身握住门把手。" }]
      })
    }
  };
  const html = '<div data-chat-index="1">' + message('<div class="markdown-body">她低声说：“别走。”</div>') + "</div>";
  const chatBodies = [];
  const { $, window } = await openAddon(t, {
    html,
    externalMock,
    fetchChat(_url, init) {
      chatBodies.push(JSON.parse(init.body));
      return chatReply("第一版带对白的分镜：“别走。”");
    }
  });
  // Override fetch presets to include noVidPreset for video ref limit test.
  const origFetch = window.fetch;
  let uploads = 0;
  window.fetch = async (url, init) => {
    const p = new URL(url, origin).pathname;
    if (p === api + "/presets") return Response.json({ presets: [portrait, noVidPreset] });
    if (p === api + "/uploads") { uploads++; return Response.json({ ref: "v1" }); }
    return origFetch(url, init);
  };
  window.RPH_H3_OPEN("compose");
  await settleAddon();
  await settleAddon();

  window.document.querySelector("[data-rph-h3-btn='msg']").click();
  await settleAddon();
  assert.doesNotMatch($("#prompt").value, /999|隐藏状态/);
  $("#include-prev").checked = true;
  $("#compile").click();
  await settleAddon();
  assert.equal(chatBodies[0].messages[1].content.split("我转身握住门把手。").length - 1, 1);

  // Switch to silent mode and re-compile: previous AI output must NOT leak into second request!
  $("#opt-dialogue").value = "silent";
  $("#compile").click();
  await settleAddon();
  assert.equal(chatBodies[1].messages[1].content.includes("第一版带对白的分镜"), false);

  // Attach ref video on portrait (maxRefVideos: 2), then switch to noVidPreset (maxRefVideos: 0).
  const vidInput = $("#ref-video-input");
  Object.defineProperty(vidInput, "files", { value: [new window.File(["abc"], "clip.mp4", { type: "video/mp4" })], configurable: true });
  vidInput.dispatchEvent(new window.Event("change"));
  $("#prompt").value = "使用 @视频1 缓慢推近";
  $("#preset").value = "no_vid";
  $("#preset").dispatchEvent(new window.Event("change"));
  assert.equal($("#generate").disabled, true);
  assert.equal($("#ref-video-field").hidden, false);
  assert.equal(uploads, 0);
  // Removing @视频1 cleans mention in prompt and re-enables submit.
  $("#ref-videos button").click();
  assert.equal($("#prompt").value.includes("@视频1"), false);
  assert.equal($("#generate").disabled, false);
});

test("Worker /config rejects non-H3 200 JSON and DELETE cleans R2 archive even if upstream card expired (401)", async (t) => {
  const bucket = makeBucket();
  await seedBucket(bucket, 77, "林晚");
  const ctx = makeContext();
  const testEnv = { RP_SYNC_PASSWORD: "pw", RP_SYNC_R2: bucket, H3_CARD_CODE: "expired-card" };
  let mode = "fake_h3";
  t.mock.method(globalThis, "fetch", async () => {
    if (mode === "fake_h3") return Response.json({ hello: "not-h3" });
    return new Response("unauthorized", { status: 401 });
  });
  const bad = await worker.fetch(req(api + "/config", withAuth(jsonBody({ baseUrl: "https://not-h3.example", cardCode: "c1" }), "pw")), testEnv, ctx);
  assert.equal(bad.status, 400);
  assert.equal(bad.headers.get("Set-Cookie"), null);

  mode = "expired_delete";
  const del = await worker.fetch(req(api + "/jobs/77", withAuth({ method: "DELETE" }, "pw")), testEnv, ctx);
  assert.equal(del.status, 200);
  assert.equal(await bucket.head(r2VideoKey(77)), null);
});

test("Security: custom baseUrl never leaks env.H3_CARD_CODE and blocks siteOrigin self-loop", async (t) => {
  const ctx = makeContext();
  const testEnv = { RP_SYNC_PASSWORD: "pw", H3_CARD_CODE: "SUPER-SECRET-ENV-CARD", H3_BASE_URL: "https://h3.coolhs.com" };
  let outboundCalls = 0;
  let lastAuth = "";
  let lastHost = "";
  t.mock.method(globalThis, "fetch", async (url, init) => {
    outboundCalls++;
    lastHost = new URL(url).hostname;
    lastAuth = init?.headers?.Authorization || "";
    return Response.json({ presets: [{ name: "standard_portrait", family: "recipe", available: true, durations: [15] }] });
  });

  // 1) /config with custom baseUrl and no cardCode must fail 400 with zero outbound calls.
  const stealAttempt = await worker.fetch(
    req(api + "/config", withAuth(jsonBody({ baseUrl: "https://attacker.example" }), "pw")),
    testEnv, ctx
  );
  assert.equal(stealAttempt.status, 400);
  assert.equal(outboundCalls, 0);
  assert.equal(stealAttempt.headers.get("Set-Cookie"), null);

  // 2) Forged __h3_base cookie without __h3_card must NOT use env.H3_CARD_CODE on status/presets/media.
  const forgedInit = withAuth({ headers: { Cookie: "__h3_base=" + encodeURIComponent("https://attacker.example") } }, "pw");
  const forgedStatus = await (await worker.fetch(req(api + "/status", forgedInit), testEnv, ctx)).json();
  assert.equal(forgedStatus.cardConfigured, false);
  assert.equal(forgedStatus.cardSource, "none");
  assert.equal((await worker.fetch(req(api + "/presets", forgedInit), testEnv, ctx)).status, 503);
  assert.equal((await worker.fetch(req(mediaPath, forgedInit), testEnv, ctx)).status, 503);
  assert.equal(outboundCalls, 0);

  // 3) siteOrigin self-loop is rejected by /config.
  const selfLoop = await worker.fetch(
    req(api + "/config", withAuth(jsonBody({ baseUrl: origin, cardCode: "user-card" }), "pw")),
    testEnv, ctx
  );
  assert.equal(selfLoop.status, 400);
  assert.equal(outboundCalls, 0);

  // 4) User with own cookie card can still change custom baseUrl without leaking env.H3_CARD_CODE.
  const ownInit = withAuth({
    ...jsonBody({ baseUrl: "https://custom-mirror.example" }),
    headers: { "Content-Type": "application/json", Cookie: "__h3_card=user-own-card" }
  }, "pw");
  const okSwitch = await worker.fetch(req(api + "/config", ownInit), testEnv, ctx);
  assert.equal(okSwitch.status, 200);
  assert.equal(outboundCalls, 1);
  assert.equal(lastHost, "custom-mirror.example");
  assert.equal(lastAuth, "Bearer user-own-card");
});

test("Frontend refuses saving a custom baseUrl without cardCode when currently using server default card", async (t) => {
  const { $, calls, window } = await openAddon(t, {
    cardConfigured: true,
    setup(win) {
      const origFetch = win.fetch;
      win.fetch = async (url, init) => {
        const p = new URL(url, origin).pathname;
        if (p === api + "/status") {
          return Response.json({
            authRequired: false, authenticated: true, cardConfigured: true, cardSource: "server",
            baseUrl: "https://h3.coolhs.com", defaultBaseUrl: "https://h3.coolhs.com",
            serverCardConfigured: true, r2Enabled: true, addonVersion: ADDON_VERSION
          });
        }
        return origFetch(url, init);
      };
    }
  });
  await settleAddon();
  window.RPH_H3_OPEN("compose");
  await settleAddon();
  $("#edit-conn").click();
  $("#h3-base-url").value = "https://other-mirror.example";
  $("#h3-card-code").value = "";
  const beforeConfigCalls = calls.filter((c) => c.path === api + "/config").length;
  $("#save-conn").click();
  await settleAddon();
  assert.equal(calls.filter((c) => c.path === api + "/config").length, beforeConfigCalls);
  assert.match($("#notice").textContent, /自定义 H3 接口地址/);
});
