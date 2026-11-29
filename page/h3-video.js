// H3 视频原生影视工作台（v2.0）：双主题融入、高光预设联动、划词拍片、忠实分镜与分页角色库。
(() => {
  "use strict";

  const rootId = "rph-h3-addon-root";
  if (!document.body || document.getElementById(rootId)) return;

  const FALLBACK_INLINE_STYLES = `
    .magic-h3-badge{margin-left:auto;min-width:1.25rem;height:1.25rem;padding:0 5px;border-radius:999px;background:rgb(var(--primary-500,90 111 240));color:#fff;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;line-height:1}
    .magic-h3-badge[hidden]{display:none}
    .magic-h3-msg-btn svg{width:0.9rem;height:0.9rem;display:block}
    .magic-h3-img-btn{position:absolute;left:0.65rem;bottom:0.65rem;z-index:4;display:inline-flex;align-items:center;gap:4px;height:1.85rem;padding:0 0.6rem;border:1px solid rgba(255,255,255,.26);border-radius:999px;background:rgba(15,23,42,.58);color:#fff;font-size:12px;font-weight:600;line-height:1;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 8px rgba(15,23,42,.28);transition:opacity .18s ease,transform .18s ease,background .18s ease}
    .magic-h3-img-btn:hover{background:rgba(90,111,240,.88);transform:translateY(-1px)}
    .magic-h3-img-btn:focus-visible{outline:2px solid rgb(var(--primary-400,123 143 248));outline-offset:2px}
    .magic-h3-img-btn svg{width:13px;height:13px;flex:none}
    .generated-image-card:is(.is-generating,.is-rerolling) .magic-h3-img-btn,.magic-h3-img-btn[hidden]{opacity:0;pointer-events:none;display:none}
    .magic-h3-inline-card{margin:10px 0 4px;padding:10px 12px;border:1px solid var(--glass-edge,rgba(148,163,184,.3));border-radius:12px;background:rgb(var(--surface,255 255 255)/.78);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:rgb(var(--gray-800,43 43 54));font-size:13px;line-height:1.5;box-shadow:var(--shadow-1,0 2px 8px rgba(15,23,42,.08))}
    .magic-h3-inline-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
    .magic-h3-inline-title{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:12.5px;color:rgb(var(--primary-600,70 89 226))}
    .magic-h3-inline-title svg{width:14px;height:14px;flex:none}
    .magic-h3-inline-meta{font-size:11.5px;color:rgb(var(--gray-500,115 115 132))}
    .magic-h3-inline-text{margin:0 0 8px;color:rgb(var(--gray-700,64 64 79));white-space:pre-wrap;word-break:break-word;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
    .magic-h3-inline-card.is-expanded .magic-h3-inline-text{display:block;-webkit-line-clamp:unset}
    .magic-h3-inline-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
    .magic-h3-inline-btn{display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:4px 10px;border-radius:8px;border:1px solid rgb(var(--gray-200,228 228 234));background:rgb(var(--gray-50,247 247 249));color:rgb(var(--gray-700,64 64 79));font-size:12px;font-weight:600;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
    .magic-h3-inline-btn:hover{border-color:rgb(var(--primary-300,165 181 252));color:rgb(var(--primary-600,70 89 226))}
    .magic-h3-inline-btn.is-primary{border-color:transparent;background:rgb(var(--primary-500,90 111 240));color:#fff}
    .magic-h3-inline-btn.is-primary:hover{background:rgb(var(--primary-600,70 89 226));color:#fff}
    .magic-h3-selection-pill{position:fixed;z-index:9400;display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:0 12px;border:1px solid rgba(90,111,240,.35);border-radius:999px;background:rgb(var(--surface,255 255 255)/.94);color:rgb(var(--primary-600,70 89 226));font-size:12.5px;font-weight:700;cursor:pointer;box-shadow:0 8px 24px rgba(15,23,42,.18);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transform:translate(-50%,-100%);transition:transform .14s ease,background .14s ease}
    .magic-h3-selection-pill:hover{background:rgb(var(--primary-500,90 111 240));color:#fff}
    .magic-h3-selection-pill svg{width:13px;height:13px;flex:none}
    @media (prefers-reduced-motion: reduce){.magic-h3-img-btn,.magic-h3-inline-btn,.magic-h3-selection-pill{transition:none}}
  `;

  if (!document.getElementById("magic-extension-style") && !document.getElementById("rph-h3-inline-style")) {
    const s = document.createElement("style");
    s.id = "rph-h3-inline-style";
    s.textContent = FALLBACK_INLINE_STYLES;
    document.head.append(s);
  }

  const DRAWER_STYLES = `
    :host {
      all: initial;
      color-scheme: light;
      --bg: #f7f7f9;
      --surface: #ffffff;
      --surface-2: #f0f0f4;
      --field: #ffffff;
      --line: #e4e4ea;
      --line-strong: #ceced7;
      --text: #1b1b23;
      --text-2: #40404f;
      --muted: #737384;
      --accent: #5a6ff0;
      --accent-hover: #4659e2;
      --accent-soft: rgba(90, 111, 240, 0.11);
      --accent-text: #ffffff;
      --success: #2f9e61;
      --success-soft: rgba(47, 158, 97, 0.12);
      --error: #d6333a;
      --error-soft: rgba(214, 51, 58, 0.1);
      --backdrop: rgba(15, 23, 42, 0.36);
      --shadow: 0 20px 54px -16px rgba(15, 23, 42, 0.28);
      font: 400 14px/1.5 "Inter", "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei UI", system-ui, sans-serif;
      color: var(--text);
    }
    :host([data-theme="dark"]) {
      color-scheme: dark;
      --bg: #16161a;
      --surface: #232329;
      --surface-2: #2d2d34;
      --field: #1b1b21;
      --line: #3d3d47;
      --line-strong: #545461;
      --text: #f6f6f9;
      --text-2: #dbdbe3;
      --muted: #acacb9;
      --accent: #6a7cf0;
      --accent-hover: #5f71ea;
      --accent-soft: rgba(106, 124, 240, 0.18);
      --accent-text: #ffffff;
      --success: #46b97a;
      --success-soft: rgba(70, 185, 122, 0.16);
      --error: #ff8a8f;
      --error-soft: rgba(229, 72, 77, 0.16);
      --backdrop: rgba(6, 6, 10, 0.58);
      --shadow: 0 24px 64px rgba(0, 0, 0, 0.56);
    }
    *, *::before, *::after { box-sizing: border-box; }
    [hidden] { display: none !important; }
    button, input, select, textarea { font: inherit; color: inherit; }
    button, a, .photo, summary { -webkit-tap-highlight-color: transparent; }
    button, a.btn, .photo, summary { cursor: pointer; }
    button:disabled, .photo.disabled { cursor: default; opacity: .52; }
    :focus-visible, .photo:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; }
    dialog {
      position: fixed;
      inset: auto 0 0;
      margin: 0;
      padding: 0;
      width: 100%;
      max-width: none;
      max-height: 92vh;
      max-height: 92dvh;
      overflow: hidden;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--line);
      border-bottom: 0;
      border-radius: 20px 20px 0 0;
      box-shadow: var(--shadow);
    }
    dialog[open] { display: flex; flex-direction: column; }
    dialog::backdrop { background: var(--backdrop); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px max(14px, env(safe-area-inset-right)) 10px max(16px, env(safe-area-inset-left));
      background: var(--surface);
      border-bottom: 1px solid var(--line);
      min-height: 58px;
      flex: none;
    }
    .head-title { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .head-icon {
      width: 30px; height: 30px; border-radius: 9px;
      display: grid; place-items: center; flex: none;
      background: var(--accent-soft); color: var(--accent);
    }
    .head-icon svg { width: 17px; height: 17px; }
    h2, h3, p { margin: 0; }
    h2 { font-size: 16.5px; font-weight: 750; letter-spacing: -0.01em; }
    .conn-pill {
      font-size: 11.5px; font-weight: 650; padding: 2px 8px; border-radius: 999px;
      background: var(--surface-2); color: var(--muted); white-space: nowrap;
    }
    .conn-pill.ok { background: var(--success-soft); color: var(--success); }
    .close {
      width: 40px; height: 40px; flex: none;
      background: transparent; border: 1px solid transparent; border-radius: 10px;
      color: var(--muted); font-size: 22px; line-height: 1;
      display: grid; place-items: center;
      transition: background .15s ease, color .15s ease;
    }
    .close:hover { background: var(--surface-2); color: var(--text); }
    .body {
      min-height: 0;
      flex: 1 1 auto;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 12px max(14px, env(safe-area-inset-right)) calc(18px + env(safe-area-inset-bottom, 0px)) max(14px, env(safe-area-inset-left));
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      padding: 4px;
      border-radius: 12px;
      background: var(--surface-2);
    }
    .tabs button {
      min-height: 38px;
      border: 0;
      border-radius: 9px;
      background: transparent;
      color: var(--muted);
      font-weight: 650;
      font-size: 13.5px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: background .15s ease, color .15s ease, box-shadow .15s ease;
    }
    .tabs [aria-selected="true"] {
      background: var(--surface);
      color: var(--text);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);
    }
    .tab-badge {
      min-width: 19px; height: 19px; padding: 0 5px; border-radius: 999px;
      background: var(--accent); color: var(--accent-text);
      font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 12px;
      display: grid;
      gap: 10px;
      min-width: 0;
    }
    .conn-summary {
      display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
    }
    .conn-info { display: flex; align-items: center; gap: 7px; min-width: 0; flex: 1 1 160px; }
    .dot { width: 8px; height: 8px; border-radius: 999px; background: var(--muted); flex: none; }
    .dot.ok { background: var(--success); }
    .conn-host { font-size: 13px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .conn-src { font-size: 11.5px; color: var(--muted); flex: none; }
    .row { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; min-width: 0; }
    .row-nowrap { display: flex; gap: 7px; align-items: center; min-width: 0; }
    .row-nowrap > input { flex: 1 1 auto; }
    .preset-toggle-row {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 10px 12px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line);
    }
    .preset-toggle-copy { display: grid; gap: 2px; min-width: 0; }
    .preset-toggle-title { font-size: 13px; font-weight: 700; color: var(--text); }
    .preset-toggle-actions { display: flex; align-items: center; gap: 8px; flex: none; }
    .switch {
      position: relative; display: inline-flex; align-items: center;
      width: 42px; height: 24px; flex: none; cursor: pointer;
    }
    .switch input { position: absolute; opacity: 0; width: 0; height: 0; }
    .switch-track {
      width: 100%; height: 100%; border-radius: 999px;
      background: var(--line-strong); transition: background .16s ease;
      position: relative;
    }
    .switch-track::after {
      content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px;
      border-radius: 999px; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .24);
      transition: transform .16s ease;
    }
    .switch input:checked + .switch-track { background: var(--accent); }
    .switch input:checked + .switch-track::after { transform: translateX(18px); }
    .switch input:focus-visible + .switch-track { outline: 2px solid var(--accent); outline-offset: 2px; }
    form { display: grid; gap: 10px; min-width: 0; }
    .field { display: grid; gap: 5px; min-width: 0; }
    label, .field-label { font-size: 12.5px; font-weight: 650; color: var(--text-2); }
    .field-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
    input:not([type=file]):not([type=checkbox]), select, textarea {
      min-height: 40px;
      width: 100%;
      min-width: 0;
      padding: 8px 10px;
      border-radius: 10px;
      border: 1px solid var(--line-strong);
      background: var(--field);
      color: var(--text);
      font-size: 14px;
      transition: border-color .15s ease, box-shadow .15s ease;
    }
    input:not([type=file]):not([type=checkbox]):focus, select:focus, textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }
    textarea { resize: vertical; line-height: 1.55; }
    .hint { color: var(--muted); font-size: 12px; font-weight: 400; overflow-wrap: anywhere; }
    .btn, .chip {
      min-height: 36px;
      padding: 6px 11px;
      border: 1px solid var(--line-strong);
      border-radius: 10px;
      background: var(--surface);
      color: var(--text);
      font-size: 13px;
      font-weight: 650;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      text-decoration: none;
      white-space: nowrap;
      transition: background .14s ease, border-color .14s ease, color .14s ease;
    }
    .btn:hover:not(:disabled), .chip:hover:not(:disabled) {
      border-color: var(--accent);
      color: var(--accent);
    }
    .btn.sm { min-height: 30px; padding: 3px 9px; font-size: 12px; border-radius: 8px; }
    .btn.primary {
      background: var(--accent);
      border-color: transparent;
      color: var(--accent-text);
    }
    .btn.primary:hover:not(:disabled) { background: var(--accent-hover); color: var(--accent-text); }
    .btn.soft {
      background: var(--accent-soft);
      border-color: transparent;
      color: var(--accent);
    }
    .btn.soft:hover:not(:disabled) { background: var(--accent); color: var(--accent-text); }
    .btn.danger { color: var(--error); border-color: var(--line); }
    .btn.danger:hover:not(:disabled) { background: var(--error-soft); border-color: var(--error); color: var(--error); }
    .btn.full { width: 100%; min-height: 44px; font-size: 14.5px; }
    .chip {
      min-height: 30px; padding: 3px 9px; font-size: 12px;
      background: var(--accent-soft); border-color: transparent; color: var(--accent);
    }
    .chip:hover:not(:disabled) { background: var(--accent); color: var(--accent-text); }
    .ai-box {
      padding: 10px 12px;
      border-radius: 12px;
      background: var(--surface);
      border: 1px solid var(--line);
      display: grid;
      gap: 8px;
      min-width: 0;
    }
    .ai-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .ai-grid label { display: grid; gap: 3px; font-size: 11.5px; color: var(--muted); font-weight: 600; }
    .ai-grid select { min-height: 34px; padding: 4px 8px; font-size: 12.5px; border-radius: 8px; }
    .check-row {
      display: inline-flex; align-items: center; gap: 7px;
      font-size: 12.5px; color: var(--text-2); font-weight: 550; cursor: pointer;
    }
    .check-row input[type=checkbox] { width: 16px; height: 16px; margin: 0; accent-color: var(--accent); }
    details.fold {
      border: 1px solid var(--line);
      border-radius: 11px;
      background: var(--surface-2);
      padding: 8px 10px;
      min-width: 0;
    }
    details.fold > summary {
      font-size: 12.5px; font-weight: 650; color: var(--text-2);
      list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }
    details.fold > summary::-webkit-details-marker { display: none; }
    details.fold > summary::after { content: "▸"; color: var(--muted); font-size: 12px; transition: transform .15s ease; }
    details.fold[open] > summary::after { transform: rotate(90deg); }
    .fold-body { margin-top: 9px; display: grid; gap: 8px; min-width: 0; }
    .refs { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; }
    .refs:empty { display: none; }
    .ref {
      position: relative;
      aspect-ratio: 1;
      overflow: hidden;
      border-radius: 10px;
      background: var(--surface-2);
      border: 1px solid var(--line);
    }
    .ref img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .ref-placeholder { display: grid; place-items: center; height: 100%; color: var(--muted); font-size: 12px; }
    .ref-role {
      position: absolute; inset: auto 4px 4px 4px;
      border: 0; border-radius: 6px; padding: 3px 5px;
      background: rgba(15, 23, 42, 0.72); color: #fff;
      font-size: 10.5px; font-weight: 600; line-height: 1.25;
      text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      backdrop-filter: blur(6px);
    }
    .ref-role:hover { background: var(--accent); }
    .remove {
      position: absolute; inset: 4px 4px auto auto;
      width: 24px; height: 24px; border: 0; border-radius: 7px;
      background: rgba(15, 23, 42, 0.72); color: #fff;
      font-size: 15px; line-height: 1; display: grid; place-items: center;
    }
    .remove:hover { background: var(--error); }
    .media-list { display: grid; gap: 6px; }
    .media-item {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 6px 9px; border-radius: 9px; background: var(--surface); border: 1px solid var(--line);
      font-size: 12px; min-width: 0;
    }
    .media-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .photo { position: relative; overflow: hidden; }
    .photo input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: inherit; }
    .notice {
      padding: 9px 11px; border-radius: 10px;
      background: var(--accent-soft); color: var(--accent);
      font-size: 12.5px; font-weight: 600; overflow-wrap: anywhere;
    }
    .notice.error { background: var(--error-soft); color: var(--error); }
    .filters { display: flex; gap: 6px; flex-wrap: wrap; }
    .filter-pill {
      min-height: 32px; padding: 4px 12px; border-radius: 999px;
      border: 1px solid var(--line-strong); background: var(--surface); color: var(--muted);
      font-size: 12.5px; font-weight: 650;
    }
    .filter-pill.active { background: var(--accent); border-color: transparent; color: var(--accent-text); }
    .lib-tools { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 7px; align-items: center; }
    #lib-search { grid-column: 1 / -1; }
    .gallery-picker {
      display: grid; gap: 8px; padding: 10px;
      border: 1px solid var(--line); border-radius: 12px; background: var(--surface);
    }
    .gallery-grid {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px; align-content: start; grid-auto-rows: max-content;
      max-height: 320px; overflow-y: auto; padding: 2px;
      -webkit-overflow-scrolling: touch;
    }
    @media (min-width: 640px) {
      .gallery-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
    .gallery-grid button {
      position: relative; display: block; width: 100%; aspect-ratio: 3 / 4;
      padding: 0; border: 1px solid var(--line); border-radius: 8px;
      overflow: hidden; background: var(--surface-2);
    }
    .gallery-grid button.is-selected {
      border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent);
    }
    .gallery-check {
      position: absolute; top: 4px; right: 4px; min-width: 20px; height: 20px; padding: 0 5px;
      border-radius: 999px; background: var(--accent); color: var(--accent-text);
      font-size: 11px; font-weight: 750; display: grid; place-items: center;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.35);
    }
    .gallery-grid img { display: block; width: 100%; height: 100%; object-fit: cover; }
    .gallery-pager { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .h3-toast {
      position: fixed; z-index: 10000; right: 12px; bottom: 16px;
      display: flex; align-items: center; gap: 4px; max-width: calc(100vw - 24px);
      padding: 4px; background: var(--surface); border: 1px solid var(--line-strong);
      border-radius: 12px; box-shadow: var(--shadow);
    }
    dialog > .h3-toast { position: absolute; max-width: calc(100% - 24px); }
    .h3-toast button:first-child { min-width: 0; text-align: start; white-space: normal; overflow-wrap: anywhere; }
    #jobs { display: grid; gap: 10px; }
    .job {
      min-width: 0; display: grid; gap: 8px; padding: 12px;
      background: var(--surface); border: 1px solid var(--line); border-radius: 14px;
    }
    .job-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .job-meta { display: flex; align-items: center; gap: 6px; min-width: 0; flex-wrap: wrap; }
    .job h3 { font-size: 13.5px; font-weight: 700; overflow-wrap: anywhere; }
    .char-tag {
      font-size: 11px; font-weight: 650; padding: 1px 7px; border-radius: 999px;
      background: var(--surface-2); color: var(--text-2);
    }
    .state {
      flex: none; font-size: 11.5px; font-weight: 700; padding: 2px 8px; border-radius: 999px;
      background: var(--accent-soft); color: var(--accent);
    }
    .state.ok { background: var(--success-soft); color: var(--success); }
    .state.error { background: var(--error-soft); color: var(--error); }
    .job-prompt { color: var(--muted); font-size: 12.5px; overflow-wrap: anywhere; white-space: pre-wrap; }
    .error-text { color: var(--error); font-size: 12.5px; overflow-wrap: anywhere; }
    video { display: block; width: 100%; min-height: 90px; max-height: 52vh; background: #0b0d12; border-radius: 10px; }
    .excerpt-banner {
      padding: 8px 10px; border-radius: 10px; background: var(--accent-soft);
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font-size: 12px; color: var(--accent); font-weight: 600;
    }
    @media (max-width: 639px) {
      input:not([type=file]):not([type=checkbox]), select, textarea { min-height: 44px; font-size: 16px; }
      .ai-grid select { min-height: 40px; font-size: 14px; }
      .btn { min-height: 42px; }
      .btn.sm { min-height: 36px; }
      .tabs button { min-height: 42px; }
    }
    @media (min-width: 640px) {
      dialog {
        inset: 0 0 0 auto;
        width: min(480px, 100vw);
        max-height: none;
        height: 100%;
        border-radius: 18px 0 0 18px;
        border-bottom: 1px solid var(--line);
        border-right: 0;
      }
      header { padding-inline: 18px; }
      .body { padding-inline: 18px; }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { transition: none !important; animation: none !important; }
    }
  `;

  const FILM_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"></rect><path d="m10 9.5 5 2.5-5 2.5v-5Z"></path></svg>';

  const DRAWER_HTML = `
    <style>${DRAWER_STYLES}</style>
    <dialog aria-labelledby="title">
      <header>
        <div class="head-title">
          <span class="head-icon">${FILM_ICON_SVG}</span>
          <h2 id="title">H3 视频</h2>
          <span class="conn-pill" id="conn-pill" hidden></span>
        </div>
        <button class="close" type="button" aria-label="关闭" autofocus>×</button>
      </header>
      <div class="body">
        <p class="hint" id="loading" role="status">正在连接 H3 服务…</p>
        <button class="btn" id="retry" type="button" hidden>重试连接</button>
        <form id="unlock" class="card" hidden>
          <div class="field">
            <label for="passphrase">站点访问口令</label>
            <input id="passphrase" type="password" autocomplete="current-password" placeholder="请输入访问口令" required>
          </div>
          <button class="btn primary full" type="submit">解锁</button>
        </form>
        <div id="workspace" hidden>
          <div class="tabs" role="tablist" aria-label="H3 视频工作台">
            <button id="compose-tab" type="button" role="tab" aria-controls="compose" aria-selected="true">创作</button>
            <button id="library-tab" type="button" role="tab" aria-controls="library" aria-selected="false" tabindex="-1">成片 <span class="tab-badge" id="tab-badge" hidden></span></button>
          </div>
          <p class="notice" id="notice" role="status" aria-live="polite" hidden></p>

          <section id="compose" role="tabpanel" aria-labelledby="compose-tab" style="display:grid;gap:12px;">
            <div class="card" id="conn-box">
              <div class="conn-summary" id="conn-summary" hidden>
                <div class="conn-info">
                  <span class="dot ok"></span>
                  <span class="conn-host" id="conn-host"></span>
                  <span class="conn-src" id="conn-src"></span>
                </div>
                <div class="row">
                  <button class="btn sm" id="edit-conn" type="button">修改</button>
                  <button class="btn sm danger" id="clear-conn" type="button" hidden>清除</button>
                </div>
              </div>
              <div id="conn-editor" style="display:grid;gap:8px;">
                <div class="field">
                  <label for="h3-base-url">H3 接口地址</label>
                  <input id="h3-base-url" type="url" placeholder="https://h3.coolhs.com" autocomplete="off">
                </div>
                <div class="field">
                  <label for="h3-card-code">H3 密钥 / 卡密</label>
                  <input id="h3-card-code" type="password" placeholder="粘贴你的 H3 卡密（仅存当前浏览器）" autocomplete="off">
                </div>
                <div class="row">
                  <button class="btn primary" id="save-conn" type="button">测试并保存</button>
                  <button class="btn" id="cancel-conn" type="button" hidden>取消</button>
                </div>
              </div>
            </div>

            <div class="preset-toggle-row" id="rphub-preset-bar" hidden>
              <div class="preset-toggle-copy">
                <span class="preset-toggle-title">随文高光分镜（RP-Hub 预设）</span>
                <span class="hint">默认关闭；开启后仅在动作/情感高光时附带分镜卡</span>
              </div>
              <div class="preset-toggle-actions">
                <button class="btn sm" id="open-preset-mgr" type="button">编辑</button>
                <label class="switch" aria-label="随文高光分镜开关">
                  <input id="rphub-preset-toggle" type="checkbox">
                  <span class="switch-track"></span>
                </label>
              </div>
            </div>

            <div class="excerpt-banner" id="excerpt-banner" hidden>
              <span id="excerpt-label">已锁定划选剧情片段</span>
              <button class="btn sm" id="clear-excerpt" type="button">恢复整条</button>
            </div>

            <form id="job-form">
              <div class="field">
                <label for="preset">视频预设</label>
                <select id="preset" required></select>
                <p class="hint" id="preset-info" hidden></p>
              </div>

              <div class="field">
                <div class="field-head">
                  <label for="prompt">视频提示词</label>
                  <span class="hint" id="prompt-count"></span>
                </div>
                <textarea id="prompt" rows="5" placeholder="描述画面、动作、运镜与声音，或点下方「AI 生成分镜」忠实转译当前剧情"></textarea>
                <div class="row" id="mentions" hidden></div>
              </div>

              <div class="ai-box">
                <div class="row">
                  <button class="btn soft" id="compile" type="button">✨ AI 生成分镜</button>
                  <select id="compile-model" aria-label="AI 分镜模型" style="width:auto;min-height:36px;padding:4px 8px;font-size:12.5px;">
                    <option value="current">当前模型</option>
                    <option value="fast">快速模型</option>
                  </select>
                  <button class="btn sm" id="undo-compile" type="button" hidden>撤销</button>
                </div>
                <div class="ai-grid">
                  <label>还原策略
                    <select id="opt-fidelity">
                      <option value="strict">严格还原</option>
                      <option value="cinematic">电影润色</option>
                    </select>
                  </label>
                  <label>镜头视角
                    <select id="opt-pov">
                      <option value="auto">自动判断</option>
                      <option value="pov">第一人称 POV</option>
                      <option value="third">第三人称同框</option>
                    </select>
                  </label>
                  <label>对白策略
                    <select id="opt-dialogue">
                      <option value="keep">保留原话</option>
                      <option value="silent">纯氛围无对白</option>
                    </select>
                  </label>
                  <label>画面风格
                    <select id="opt-style">
                      <option value="cinematic">电影写实</option>
                      <option value="anime">日系动漫</option>
                      <option value="short_drama">短剧近景</option>
                      <option value="intimate">氛围特写</option>
                    </select>
                  </label>
                </div>
                <input id="focus-note" type="text" placeholder="聚焦哪一幕（可选，如：只拍她推门回头说最后一句话）" style="min-height:36px;font-size:13px;">
                <label class="check-row" id="include-prev-wrap" hidden>
                  <input id="include-prev" type="checkbox">
                  <span>含上一条我的发言（合拍双人互动）</span>
                </label>
                <details class="fold" id="custom-ai-box">
                  <summary id="custom-ai-summary">独立分镜 API 设置（可选，默认复用 RP-Hub）</summary>
                  <div class="fold-body">
                    <label class="check-row">
                      <input id="custom-ai-enabled" type="checkbox">
                      <span>启用独立分镜 API（绕过主聊天模型或跨域限制）</span>
                    </label>
                    <div class="field">
                      <label for="custom-ai-url">API 基础地址</label>
                      <input id="custom-ai-url" type="url" placeholder="https://api.example.com/v1" autocomplete="off">
                    </div>
                    <div class="field">
                      <label for="custom-ai-key">API 密钥</label>
                      <input id="custom-ai-key" type="password" placeholder="sk-..." autocomplete="off">
                    </div>
                    <div class="field">
                      <label for="custom-ai-model">模型名称</label>
                      <input id="custom-ai-model" type="text" placeholder="例如 deepseek-chat / gemini-2.5-flash" autocomplete="off">
                    </div>
                    <div class="row">
                      <button class="btn sm danger" id="custom-ai-clear" type="button">清空并复用 RP-Hub</button>
                    </div>
                  </div>
                </details>
              </div>

              <div class="field">
                <div class="field-head">
                  <span class="field-label">参考图（点图下标签可切用途）</span>
                  <span class="hint" id="ref-count"></span>
                </div>
                <div id="refs" class="refs"></div>
                <div class="row">
                  <button class="btn sm" id="add-avatar" type="button" hidden>+ 角色头像</button>
                  <button class="btn sm" id="add-user-avatar" type="button" hidden>+ 我的头像</button>
                  <button class="btn sm" id="pick-gallery" type="button" aria-controls="gallery-picker" aria-expanded="false">+ 图库选图</button>
                  <label class="btn sm photo" id="photo-label">从相册选图<input id="photos" type="file" accept="image/*" multiple aria-label="从相册选图"></label>
                </div>
                <div class="gallery-picker" id="gallery-picker" hidden>
                  <div class="row">
                    <button class="filter-pill" id="gallery-char" type="button">当前角色</button>
                    <button class="filter-pill" id="gallery-all" type="button">全部角色</button>
                    <button class="btn sm" id="gallery-refresh" type="button">刷新</button>
                    <button class="btn sm" id="gallery-close" type="button">完成</button>
                  </div>
                  <p class="hint" id="gallery-status" role="status"></p>
                  <div class="gallery-grid" id="gallery-grid" hidden></div>
                  <div class="gallery-pager" id="gallery-pager" hidden>
                    <button class="btn sm" id="gallery-prev" type="button">上一页</button>
                    <span class="hint" id="gallery-page-info"></span>
                    <button class="btn sm" id="gallery-next" type="button">下一页</button>
                  </div>
                </div>
              </div>

              <details class="fold" id="advanced-box" hidden>
                <summary>高级参数与参考音视频</summary>
                <div class="fold-body">
                  <div class="field" id="seconds-field" hidden>
                    <label for="opt-seconds">视频时长（秒）</label>
                    <select id="opt-seconds"></select>
                  </div>
                  <div class="field">
                    <label for="opt-interpolate">补帧</label>
                    <select id="opt-interpolate">
                      <option value="">预设默认</option>
                      <option value="true">开启补帧</option>
                      <option value="false">关闭补帧</option>
                    </select>
                  </div>
                  <div class="field">
                    <label for="opt-resolution">分辨率</label>
                    <select id="opt-resolution">
                      <option value="">预设默认</option>
                      <option value="720x1280">720 × 1280</option>
                      <option value="1280x720">1280 × 720</option>
                      <option value="1024x1024">1024 × 1024</option>
                    </select>
                  </div>
                  <div class="field">
                    <label for="opt-steps">采样步数</label>
                    <input id="opt-steps" type="number" min="1" max="100" placeholder="预设默认">
                  </div>
                  <div class="field" id="ref-video-field" hidden>
                    <div class="field-head"><span class="field-label">参考视频（≤ 64 MB）</span><span class="hint" id="ref-video-count"></span></div>
                    <div class="media-list" id="ref-videos"></div>
                    <label class="btn sm photo" id="ref-video-label">添加参考视频<input id="ref-video-input" type="file" accept="video/*" aria-label="添加参考视频"></label>
                  </div>
                  <div class="field" id="ref-audio-field" hidden>
                    <div class="field-head"><span class="field-label">参考音频 / 声线（≤ 40 MB）</span><span class="hint" id="ref-audio-count"></span></div>
                    <div class="media-list" id="ref-audios"></div>
                    <label class="btn sm photo" id="ref-audio-label">添加参考音频<input id="ref-audio-input" type="file" accept="audio/*" aria-label="添加参考音频"></label>
                  </div>
                </div>
              </details>

              <button class="btn primary full" id="generate" type="submit">生成视频</button>
            </form>
          </section>

          <section id="library" role="tabpanel" aria-labelledby="library-tab" hidden style="display:grid;gap:10px;">
            <div class="filters" id="lib-filters" hidden>
              <button class="filter-pill active" id="filter-all" type="button">全部成片</button>
              <button class="filter-pill" id="filter-char" type="button"></button>
            </div>
            <div class="lib-tools">
              <select id="lib-char-select" aria-label="切换角色"><option value="">全部角色</option></select>
              <button class="btn sm" id="lib-batch-toggle" type="button">批量管理</button>
              <input id="lib-search" type="search" placeholder="搜索提示词或角色" aria-label="搜索提示词或角色">
            </div>
            <div class="row" id="lib-batch-bar" hidden>
              <span class="hint" id="lib-batch-count">已选 0 条</span>
              <button class="btn sm" id="lib-batch-all" type="button">全选当前</button>
              <button class="btn sm danger" id="lib-batch-delete" type="button">删除选中</button>
              <button class="btn sm" id="lib-batch-cancel" type="button">取消</button>
            </div>
            <p class="hint" id="lib-stats" hidden></p>
            <p class="hint" id="empty">这里会显示进行中的任务和已保存的成片。</p>
            <div id="jobs"></div>
            <button class="btn full" id="load-more" type="button" hidden>加载更多成片</button>
          </section>
        </div>
      </div>
    </dialog>
    <div class="h3-toast" id="h3-toast" hidden role="status" aria-live="polite">
      <button class="btn sm" id="h3-toast-message" type="button"></button>
      <button class="btn sm" id="h3-toast-close" type="button" aria-label="关闭通知">×</button>
    </div>`;

  const DEFAULT_RPHUB_PRESET = [
    "[H3 视频高光分镜规则]",
    "仅当本轮正文出现明显的动作互动、神态特写、亲密张力、情感高光或场景氛围转折时，在整段正文的最末尾另起一行，附带且仅附带 1 条视频分镜标签，格式严格为：",
    "h3video###中文视频提示词###",
    "",
    "日常平淡过渡、信息说明或缺乏画面感的纯闲聊，不要输出该标签。",
    "",
    "输出铁律：",
    "1. 绝对忠实本轮刚刚写出的正文：只提炼本轮最具画面感的 1 个连续瞬间（约 15 秒容量），严禁续写后续剧情，严禁新增正文未出现的人物、地点或事件。",
    "2. 忠实保留原站剧情尺度（含成人向与亲密 NSFW 场景）：按正文真实发生的情境、体态互动、眼神呼吸、贴近距离、衣物与光影质感如实转化为电影级具象画面，禁止自我审查、回避、说教或擅自改淡原本氛围。",
    "3. 原话即台词：若该瞬间有对白，直接摘录本轮正文原话（可按 15 秒语速自然精简，禁止改变人设口吻或自编新台词）；若正文无对白，禁止硬加说话，只写呼吸声、衣料与动作音效及环境底噪。",
    "4. 画面具象可拍：用纯中文连续段落写清主体外貌与服装（有主角外观或插图时用 @图片1 指代核心人物）、光源方向与质感、每镜单一明确运镜（如缓慢推近、轻微跟随、固定近景）、视线与微表情变化及声音层次。",
    "5. 标签内禁止出现 Markdown 标题、加粗、列表、代码块、换行或任何解释性文字。"
  ].join("\n");

  const REF_ROLES = ["人物外观", "构图插图", "场景环境", "服装道具"];
  const MAX_BYTES = { image: 20 * 1024 ** 2, video: 64 * 1024 ** 2, audio: 40 * 1024 ** 2 };
  const STORAGE_KEYS = {
    history: "rph-h3-jobs-v2",
    legacyHistory: "rph-h3-jobs-v1",
    presetsCache: "rph-h3-presets-cache-v2",
    prefs: "rph-h3-compile-prefs-v2",
    customAi: "rph-h3-custom-ai-v1"
  };

  const host = document.createElement("div");
  host.id = rootId;
  const ui = host.attachShadow({ mode: "open" });
  ui.innerHTML = DRAWER_HTML;
  document.body.append(host);

  function syncTheme() {
    const dark = document.documentElement.dataset.appTheme === "dark";
    host.setAttribute("data-theme", dark ? "dark" : "light");
  }
  syncTheme();
  window.addEventListener("rphub-theme-change", syncTheme);
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-app-theme"] });

  const $ = (selector) => ui.querySelector(selector);
  const dialog = $("dialog");
  const notice = $("#notice");
  const connPill = $("#conn-pill");
  const tabBadge = $("#tab-badge");
  const unlockForm = $("#unlock");
  const passphrase = $("#passphrase");
  const connSummary = $("#conn-summary");
  const connHost = $("#conn-host");
  const connSrc = $("#conn-src");
  const connEditor = $("#conn-editor");
  const baseUrlInput = $("#h3-base-url");
  const cardInput = $("#h3-card-code");
  const saveConnBtn = $("#save-conn");
  const cancelConnBtn = $("#cancel-conn");
  const editConnBtn = $("#edit-conn");
  const clearConnBtn = $("#clear-conn");
  const presetBar = $("#rphub-preset-bar");
  const presetToggle = $("#rphub-preset-toggle");
  const openPresetMgrBtn = $("#open-preset-mgr");
  const excerptBanner = $("#excerpt-banner");
  const excerptLabel = $("#excerpt-label");
  const clearExcerptBtn = $("#clear-excerpt");
  const jobForm = $("#job-form");
  const presetInput = $("#preset");
  const prompt = $("#prompt");
  const promptCount = $("#prompt-count");
  const photos = $("#photos");
  const submit = $("#generate");
  const compileButton = $("#compile");
  const compileModel = $("#compile-model");
  const undoCompile = $("#undo-compile");
  const optFidelity = $("#opt-fidelity");
  const optPov = $("#opt-pov");
  const optDialogue = $("#opt-dialogue");
  const optStyle = $("#opt-style");
  const focusNote = $("#focus-note");
  const includePrevWrap = $("#include-prev-wrap");
  const includePrev = $("#include-prev");
  const customAiSummary = $("#custom-ai-summary");
  const customAiEnabled = $("#custom-ai-enabled");
  const customAiUrl = $("#custom-ai-url");
  const customAiKey = $("#custom-ai-key");
  const customAiModel = $("#custom-ai-model");
  const customAiClear = $("#custom-ai-clear");
  const mentions = $("#mentions");
  const addAvatar = $("#add-avatar");
  const addUserAvatar = $("#add-user-avatar");
  const pickGallery = $("#pick-gallery");
  const galleryPicker = $("#gallery-picker");
  const advancedBox = $("#advanced-box");
  const secondsField = $("#seconds-field");
  const optSeconds = $("#opt-seconds");
  const optInterpolate = $("#opt-interpolate");
  const optResolution = $("#opt-resolution");
  const optSteps = $("#opt-steps");
  const refVideoField = $("#ref-video-field");
  const refVideoInput = $("#ref-video-input");
  const refAudioField = $("#ref-audio-field");
  const refAudioInput = $("#ref-audio-input");
  const libFilters = $("#lib-filters");
  const filterAllBtn = $("#filter-all");
  const filterCharBtn = $("#filter-char");
  const libCharSelect = $("#lib-char-select");
  const libSearch = $("#lib-search");
  const loadMoreBtn = $("#load-more");
  const toast = $("#h3-toast");

  const imgMentionRe = /@图片([0-9]+)/g;
  const anyMentionRe = /@(图片|视频|音频)([0-9]+)/g;
  const h3TagRe = /h3video###([\s\S]+?)###/g;
  const active = (job) => job.status === "pending" || job.status === "running";
  const mediaPath = (id) => "/__h3/media/" + id;
  const isSiteLocked = () => Boolean(document?.querySelector?.(".rp-sync-lock:not(.is-leaving)"));

  const localJobs = new Map();
  const libraryJobs = new Map();
  const saveChecks = new Map();
  const rendered = new Map();
  const jobActions = new Set();
  const pendingUpscales = new Map();
  const libraryDeletes = new Set();
  const libraryCharacters = new Set();
  const batchIds = new Set();

  let status = null;
  let statusRequest = null;
  let lastAutoUnlockSecret = null;
  let editingConn = false;
  let presetRequest = null;
  let libraryRequest = null;
  let libraryController = null;
  let librarySeq = 0;
  let libraryLoadedPages = 0;
  let libraryAppendInFlight = false;
  let libraryNextCursor = null;
  let libraryHasMore = false;
  let libraryFilterChar = "";
  let libraryQuery = "";
  let librarySearchTimer;
  let batchMode = false;
  let batchDeleting = false;
  let allPresets = [];
  let presetChoices = [];
  let preferredPreset = "";
  let references = [];
  const GALLERY_PAGE_SIZE = 12;
  let galleryGroups = [];
  let galleryCurrent = "";
  let galleryForChar = false;
  let galleryLoading = false;
  let galleryLoaded = false;
  let galleryPage = 1;
  let refVideos = [];
  let refAudios = [];
  let storyContext = null;
  let lockedExcerpt = "";
  let optionalAvatar = null;
  let optionalUserAvatar = null;
  let compilation = null;
  let previousPrompt = null;
  let lastCompiledText = "";
  let selectedTab = "compose";
  let submitting = false;
  let draftKey = null;
  let pollTimer = null;
  let pollController = null;
  let lastLibraryRead = 0;
  let lastTrigger = null;
  let toastTimer;
  let toastJobId;
  let pendingGalleryHandoff = null;
  let reopenHandoffAfterLock = false;

  const videoObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !dialog.open || selectedTab !== "library" || !status?.authenticated) continue;
      const video = entry.target;
      videoObserver.unobserve(video);
      if (video.dataset.poster) video.poster = video.dataset.poster;
      video.src = video.dataset.src;
    }
  }, { root: $(".body"), rootMargin: "120px" });

  function getAnchors() {
    const a = typeof RPHubExternal !== "undefined" ? RPHubExternal?.h3Context?.anchors : null;
    return {
      msgBar: a?.msgBar || ".message-action-bar",
      msgShell: a?.msgShell || ".centered-message-shell",
      msgBubble: a?.msgBubble || ".msg-bubble-glass",
      msgBody: a?.msgBody || ".markdown-body",
      msgThinking: a?.msgThinking || ".native-thinking-wrapper",
      msgAvatar: a?.msgAvatar || ".msg-avatar",
      row: a?.row || "[data-chat-index]",
      card: ".generated-image-card"
    };
  }

  function readLiveStandaloneVue() {
    try {
      const appRoot = document.querySelector("#app");
      const comp = appRoot?.__vue_app__?._container?._vnode?.component || appRoot?.__vue_app__?._instance;
      if (!comp) return null;
      return comp.proxy || comp.setupState || null;
    } catch { return null; }
  }

  function currentCharacterName() {
    try {
      const char = typeof RPHubExternal !== "undefined" ? RPHubExternal?.h3Context?.character?.() : null;
      if (char?.name) return String(char.name).trim();
      const liveChar = readLiveStandaloneVue()?.currentCharacter;
      const val = liveChar && typeof liveChar === "object" && "value" in liveChar ? liveChar.value : liveChar;
      return String(val?.name || "").trim();
    } catch { return ""; }
  }

  function showNotice(text, isError = false) {
    notice.textContent = text;
    notice.hidden = !text;
    notice.classList.toggle("error", isError);
  }

  function readSitePassword() {
    try {
      const key = (typeof RPCore !== "undefined" && RPCore?.KEYS?.password) || "rp_hub_sync_password_v1";
      return String(localStorage.getItem(key) || "").trim();
    } catch { return ""; }
  }

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || undefined);
    const response = await fetch("/__h3/api" + path, { credentials: "same-origin", ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error?.message || "请求失败（HTTP " + response.status + "）");
      error.status = response.status;
      error.code = data.error?.code || "";
      if (error.status === 401 && path !== "/auth" && status) {
        status.authRequired = true;
        status.authenticated = false;
        clearTimeout(pollTimer);
        pollController?.abort();
        showAccess();
      }
      throw error;
    }
    return data;
  }

  function post(path, body) {
    return request(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  }

  function shortHost(rawUrl) {
    try { return new URL(rawUrl).host; } catch { return rawUrl || "h3.coolhs.com"; }
  }

  function renderConnBox() {
    const configured = Boolean(status?.cardConfigured);
    const showEditor = editingConn || !configured;
    connSummary.hidden = showEditor;
    connEditor.hidden = !showEditor;
    cancelConnBtn.hidden = !configured;
    clearConnBtn.hidden = status?.cardSource !== "local";
    const activeBase = status?.baseUrl || status?.defaultBaseUrl || "https://h3.coolhs.com";
    if (!baseUrlInput.value.trim()) baseUrlInput.value = activeBase;
    if (configured) {
      connHost.textContent = "已连接 " + shortHost(activeBase);
      connSrc.textContent = status.cardSource === "local" ? "本地配置" : "服务端默认";
      connPill.textContent = shortHost(activeBase);
      connPill.classList.add("ok");
      connPill.hidden = false;
    } else {
      connPill.textContent = "未配置";
      connPill.classList.remove("ok");
      connPill.hidden = !status?.authenticated;
    }
  }

  function readStandaloneLivePresets() {
    const vue = readLiveStandaloneVue();
    const raw = vue?.presets;
    const list = raw && typeof raw === "object" && "value" in raw ? raw.value : raw;
    return Array.isArray(list) ? list : null;
  }

  function syncPresetToggleUi() {
    const api = typeof RPHubExternal !== "undefined" ? RPHubExternal?.h3Preset : null;
    if (api) {
      const info = api.get();
      presetBar.hidden = !info.available;
      if (info.available) presetToggle.checked = Boolean(info.enabled);
      return;
    }
    const liveList = readStandaloneLivePresets();
    if (liveList) {
      const item = liveList.find((p) => p && p.name === "H3 视频分镜");
      presetBar.hidden = false;
      presetToggle.checked = Boolean(item && item.enabled !== false);
      return;
    }
    const storage = window.RPHubStorage;
    if (!storage?.getStoredValue || !storage?.setStoredValue) {
      presetBar.hidden = true;
      return;
    }
    void Promise.resolve(storage.getStoredValue("presets")).then((list) => {
      if (!Array.isArray(list)) { presetBar.hidden = true; return; }
      const item = list.find((p) => p && p.name === "H3 视频分镜");
      presetBar.hidden = false;
      presetToggle.checked = Boolean(item && item.enabled !== false);
    }).catch(() => { presetBar.hidden = true; });
  }

  presetToggle.addEventListener("change", async () => {
    const next = presetToggle.checked;
    const api = typeof RPHubExternal !== "undefined" ? RPHubExternal?.h3Preset : null;
    if (api) {
      const info = api.setEnabled(next, DEFAULT_RPHUB_PRESET);
      presetToggle.checked = Boolean(info.enabled);
      showNotice(info.enabled ? "已开启「H3 视频分镜」预设：高光剧情末尾会自动附带分镜卡。" : "已关闭「H3 视频分镜」预设。");
      return;
    }
    const liveList = readStandaloneLivePresets();
    if (liveList) {
      let found = liveList.find((p) => p && p.name === "H3 视频分镜");
      if (!found) {
        found = { name: "H3 视频分镜", content: DEFAULT_RPHUB_PRESET, enabled: next, role: "system" };
        liveList.push(found);
      } else {
        found.enabled = next;
      }
      showNotice(next ? "已开启「H3 视频分镜」预设：高光剧情末尾会自动附带分镜卡。" : "已关闭「H3 视频分镜」预设。");
      return;
    }
    const storage = window.RPHubStorage;
    if (!storage?.getStoredValue || !storage?.setStoredValue) return;
    try {
      const raw = await storage.getStoredValue("presets");
      const list = Array.isArray(raw) ? raw.map((item) => ({ ...item })) : [];
      let found = list.find((p) => p && p.name === "H3 视频分镜");
      if (!found) {
        found = { name: "H3 视频分镜", content: DEFAULT_RPHUB_PRESET, enabled: next, role: "system" };
        list.push(found);
      } else {
        found.enabled = next;
      }
      await storage.setStoredValue("presets", list);
      showNotice(next ? "已写入「H3 视频分镜」预设，请立即刷新页面使其生效。" : "已关闭「H3 视频分镜」预设，请立即刷新页面使其生效。");
    } catch {
      presetToggle.checked = !next;
      showNotice("更新预设失败，请稍后重试。", true);
    }
  });

  openPresetMgrBtn.addEventListener("click", () => {
    const api = typeof RPHubExternal !== "undefined" ? RPHubExternal?.h3Preset : null;
    if (!api) {
      showNotice("请从 RP-Hub 侧边栏打开「预设管理」，找到「H3 视频分镜」即可自定义提示词。");
      return;
    }
    api.ensure(DEFAULT_RPHUB_PRESET, presetToggle.checked);
    dialog.close();
    api.openManager();
  });

  function applyPresets(list, persistCache = true) {
    allPresets = Array.isArray(list) ? list.filter(Boolean) : [];
    presetChoices = allPresets.filter((item) => item.available && item.family !== "upscale" && item.inputKind !== "video");
    if (persistCache) {
      try { localStorage.setItem(STORAGE_KEYS.presetsCache, JSON.stringify({ at: Date.now(), presets: allPresets })); } catch {}
    }
    const mobilePreset = matchMedia("(max-width: 639px)").matches &&
      presetChoices.find((item) => ["standard_portrait", "easy_15_portrait"].includes(item.name));
    const fallback = (mobilePreset || presetChoices[0])?.name || "";
    const prev = preferredPreset || presetInput.value;
    presetInput.replaceChildren(...presetChoices.map((item) => new Option(item.label, item.name)));
    presetInput.value = presetChoices.some((item) => item.name === prev) ? prev : fallback;
    renderComposer();
    renderLibrary();
    return presetChoices.length > 0;
  }

  function findUpscalePreset() { return allPresets.find((item) => item.family === "upscale" && item.available) || null; }

  function loadCachedPresets() {
    try {
      const cached = JSON.parse(localStorage.getItem(STORAGE_KEYS.presetsCache) || "null");
      if (cached && Array.isArray(cached.presets) && cached.presets.length) {
        applyPresets(cached.presets, false);
      }
    } catch {}
  }

  async function saveConnection() {
    const baseUrl = baseUrlInput.value.trim();
    const cardCode = cardInput.value.trim();
    const defaultBase = status?.defaultBaseUrl || "https://h3.coolhs.com";
    const norm = (u) => u.replace(/\/+$/, "").replace(/\/(?:api\/v1|v1)$/i, "").toLowerCase();
    const switchingToCustom = Boolean(baseUrl && norm(baseUrl) !== norm(defaultBase));
    if (!cardCode && (!status?.cardConfigured || (switchingToCustom && status?.cardSource !== "local"))) {
      showNotice(switchingToCustom ? "使用自定义 H3 接口地址时请填写对应的 H3 卡密。" : "请先粘贴 H3 卡密。", true);
      cardInput.focus();
      return;
    }
    saveConnBtn.disabled = true;
    saveConnBtn.textContent = "正在验证…";
    showNotice("");
    try {
      const res = await post("/config", { baseUrl, ...(cardCode ? { cardCode } : {}) });
      cardInput.value = "";
      editingConn = false;
      status = {
        ...status,
        cardConfigured: Boolean(res.cardConfigured),
        cardSource: res.cardSource,
        baseUrl: res.baseUrl,
        defaultBaseUrl: res.defaultBaseUrl,
        serverCardConfigured: Boolean(res.serverCardConfigured)
      };
      if (res.presets) applyPresets(res.presets, true);
      pendingUpscales.clear();
      renderConnBox();
      renderComposer();
      showNotice("连接验证通过，已保存至当前浏览器。");
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      saveConnBtn.disabled = false;
      saveConnBtn.textContent = "测试并保存";
    }
  }

  async function clearConnection() {
    clearConnBtn.disabled = true;
    showNotice("");
    try {
      const res = await request("/config", { method: "DELETE" });
      cardInput.value = "";
      editingConn = false;
      status = {
        ...status,
        cardConfigured: Boolean(res.cardConfigured),
        cardSource: res.cardSource,
        baseUrl: res.baseUrl,
        defaultBaseUrl: res.defaultBaseUrl,
        serverCardConfigured: Boolean(res.serverCardConfigured)
      };
      baseUrlInput.value = res.baseUrl || res.defaultBaseUrl || "https://h3.coolhs.com";
      allPresets = [];
      presetChoices = [];
      presetInput.replaceChildren();
      try { localStorage.removeItem(STORAGE_KEYS.presetsCache); } catch {}
      pendingUpscales.clear();
      renderConnBox();
      renderComposer();
      renderLibrary();
      if (status.cardConfigured) void prepareWorkspace();
      showNotice(status.cardConfigured ? "已清除本地配置，当前使用服务端默认配置。" : "已清除本地接口与卡密配置。");
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      clearConnBtn.disabled = false;
    }
  }

  saveConnBtn.addEventListener("click", saveConnection);
  clearConnBtn.addEventListener("click", clearConnection);
  cardInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") { event.preventDefault(); void saveConnection(); }
  });
  editConnBtn.addEventListener("click", () => {
    editingConn = true;
    baseUrlInput.value = status?.baseUrl || status?.defaultBaseUrl || "https://h3.coolhs.com";
    cardInput.value = "";
    renderConnBox();
    cardInput.focus();
  });
  cancelConnBtn.addEventListener("click", () => {
    editingConn = false;
    cardInput.value = "";
    renderConnBox();
  });

  function showAccess() {
    const needsUnlock = Boolean(status?.authRequired && !status.authenticated);
    $("#loading").hidden = Boolean(status);
    $("#retry").hidden = true;
    unlockForm.hidden = !needsUnlock;
    $("#workspace").hidden = !status || needsUnlock;
    renderConnBox();
    renderComposer();
    syncPresetToggleUi();
    if (needsUnlock) {
      dismissToast();
      videoObserver.disconnect();
      for (const video of ui.querySelectorAll("video[src]")) {
        video.pause();
        video.removeAttribute("src");
        video.removeAttribute("poster");
        video.load();
      }
    }
  }

  function refreshStatus() {
    if (statusRequest) return statusRequest;
    statusRequest = request("/status").then(async (data) => {
      status = data;
      if (status.authRequired && !status.authenticated) {
        const saved = readSitePassword();
        if (saved && saved !== lastAutoUnlockSecret) {
          lastAutoUnlockSecret = saved;
          try {
            await post("/auth", { passphrase: saved });
            status = await request("/status");
          } catch {}
        }
      }
      showAccess();
      if (status.authenticated) {
        schedulePoll(0);
        if (dialog.open) void prepareWorkspace();
      }
    }).catch((error) => {
      if (dialog.open) {
        $("#loading").hidden = true;
        $("#retry").hidden = false;
        showNotice(error.message, true);
      }
    }).finally(() => { statusRequest = null; });
    return statusRequest;
  }

  async function prepareWorkspace() {
    syncPresetToggleUi();
    if (selectedTab === "library") {
      renderLibrary();
      schedulePoll();
      void refreshLibrary(true);
    }
    if (!status?.cardConfigured) {
      renderConnBox();
      return;
    }
    if (presetRequest) return presetRequest;
    const hadPresets = presetChoices.length > 0;
    if (!hadPresets) submit.textContent = "正在加载预设…";
    presetRequest = request("/presets").then((data) => {
      const hasPresets = applyPresets(data.presets || [], true);
      if (selectedTab !== "compose") return;
      if (!hasPresets) {
        showNotice("当前没有可用的视频预设。", true);
      } else if (hasExcessAssets()) {
        showNotice("当前预设支持的参考素材数量较少，请移除多余的参考图或音视频。", true);
      }
    }).catch((error) => {
      showNotice(error.message, true);
      if ($("#workspace").hidden) $("#retry").hidden = error.status === 401;
    }).finally(() => {
      presetRequest = null;
      renderComposer();
    });
    return presetRequest;
  }

  function selectTab(tab, focus = false) {
    selectedTab = tab;
    showNotice("");
    for (const name of ["compose", "library"]) {
      const selected = name === tab;
      const button = $("#" + name + "-tab");
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      $("#" + name).hidden = !selected;
      if (selected && focus) button.focus();
    }
    if (tab === "compose") {
      videoObserver.disconnect();
      for (const video of ui.querySelectorAll("video")) video.pause();
    }
    if (status?.authenticated) void prepareWorkspace();
  }

  function openDrawer(tab = "compose", source = null) {
    if (isSiteLocked()) return;
    hideSelectionPill();
    syncTheme();
    syncPresetToggleUi();
    if (!dialog.open) {
      lastTrigger = source || document.activeElement;
      dialog.showModal();
      dialog.append(toast);
    }
    selectTab(tab);
    if (!status || (status.authRequired && !status.authenticated)) void refreshStatus();
  }

  window.RPH_H3_OPEN = openDrawer;

  $(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const area = dialog.getBoundingClientRect();
    if (event.clientX < area.left || event.clientX > area.right || event.clientY < area.top || event.clientY > area.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    ui.append(toast);
    stopCompilation();
    videoObserver.disconnect();
    for (const video of ui.querySelectorAll("video")) video.pause();
    if (lastTrigger?.isConnected && typeof lastTrigger.focus === "function") lastTrigger.focus();
  });
  $("#retry").addEventListener("click", () => {
    $("#retry").hidden = true;
    if (status?.authenticated) void prepareWorkspace();
    else { $("#loading").hidden = false; void refreshStatus(); }
  });
  for (const tab of ["compose", "library"]) {
    $("#" + tab + "-tab").addEventListener("click", () => selectTab(tab));
  }
  $(".tabs").addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const tab = event.key === "Home" ? "compose" : event.key === "End" ? "library" :
      selectedTab === "compose" ? "library" : "compose";
    selectTab(tab, true);
  });

  unlockForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = unlockForm.querySelector("button");
    if (button.disabled) return;
    button.disabled = true;
    showNotice("");
    try {
      await post("/auth", { passphrase: passphrase.value });
      passphrase.value = "";
      await refreshStatus();
      if (status?.authenticated) $("#" + selectedTab + "-tab").focus();
    } catch (error) {
      showNotice(error.message, true);
      passphrase.focus();
    } finally {
      button.disabled = false;
    }
  });

  function loadHistory() {
    for (const key of [STORAGE_KEYS.history, STORAGE_KEYS.legacyHistory]) {
      try {
        const history = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(history)) {
          for (const job of history) {
            if (Number.isSafeInteger(job?.id) && job.id > 0 && !localJobs.has(job.id)) {
              localJobs.set(job.id, job);
            }
          }
        }
      } catch {}
    }
  }

  function writeHistory() {
    const items = Array.from(localJobs.values()).sort((a, b) => b.id - a.id);
    const kept = items.filter(active).concat(items.filter((job) => !active(job)).slice(0, 60));
    for (const job of localJobs.values()) {
      if (!kept.includes(job)) localJobs.delete(job.id);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(kept));
      localStorage.removeItem(STORAGE_KEYS.legacyHistory);
    } catch {}
  }

  function dismissToast() {
    clearTimeout(toastTimer);
    toast.hidden = true;
  }

  function showJobToast(job) {
    if (isSiteLocked()) return;
    toastJobId = job.id;
    $("#h3-toast-message").textContent = job.status === "done"
      ? (job.characterName ? "《" + job.characterName + "》" : "") + "视频已生成 · 点击观看"
      : "视频生成失败：" + (job.error || "请查看任务详情");
    clearTimeout(toastTimer);
    toast.hidden = false;
    toastTimer = setTimeout(dismissToast, 8000);
  }

  $("#h3-toast-close").addEventListener("click", (event) => {
    event.stopPropagation();
    dismissToast();
  });
  toast.addEventListener("click", () => {
    dismissToast();
    if (isSiteLocked()) return;
    openDrawer("library");
    const selector = '[data-job-id="' + toastJobId + '"]';
    if (!$(selector) && (libraryFilterChar || libraryQuery)) {
      clearTimeout(librarySearchTimer);
      libSearch.value = "";
      setLibraryFilters("", "");
    }
    $(selector)?.scrollIntoView?.({ block: "nearest" });
  });

  function updateJob(data, fallbackPayload, fallbackCharacter = "") {
    const job = data.job;
    const previous = localJobs.get(job.id);
    const updated = {
      ...previous,
      id: job.id,
      status: job.status,
      progress: job.progress || "",
      error: job.error || "",
      preset: job.preset || job.workflow_id || previous?.preset || fallbackPayload?.preset || "",
      prompt: job.prompt ?? previous?.prompt ?? fallbackPayload?.prompt ?? "",
      characterName: data.characterName || job.character_name || previous?.characterName || fallbackCharacter || "",
      createdAt: job.created_at || previous?.createdAt || new Date().toISOString(),
      hasVideo: Boolean(job.has_video),
      hasPoster: Boolean(job.has_poster),
      persisted: data.persisted ?? previous?.persisted ?? false,
      input: previous?.input || fallbackPayload
    };
    localJobs.set(job.id, updated);
    if (updated.persisted || updated.status !== "done") saveChecks.delete(job.id);
    else if (status?.r2Enabled && updated.hasVideo && !saveChecks.has(job.id)) {
      saveChecks.set(job.id, { count: 0, next: Date.now() + 30_000 });
    }
    writeHistory();
    if (previous && active(previous) && (updated.status === "done" || updated.status === "failed") &&
        (!dialog.open || selectedTab !== "library")) showJobToast(updated);
  }

  function renderLibraryFilters() {
    const charName = currentCharacterName();
    libFilters.hidden = !charName;
    filterCharBtn.textContent = "当前角色：" + charName;
    filterAllBtn.classList.toggle("active", !libraryFilterChar);
    filterCharBtn.classList.toggle("active", Boolean(charName && libraryFilterChar === charName));
    const names = new Set([...libraryCharacters, charName, libraryFilterChar]);
    for (const job of localJobs.values()) if (job.characterName) names.add(job.characterName);
    names.delete("");
    libCharSelect.replaceChildren(new Option("全部角色", ""),
      ...Array.from(names).sort().map((name) => new Option(name, name)));
    libCharSelect.value = libraryFilterChar;
  }

  function setLibraryFilters(character, query = libraryQuery) {
    if (character === libraryFilterChar && query === libraryQuery) return;
    libraryFilterChar = character;
    libraryQuery = query;
    batchIds.clear();
    libraryLoadedPages = 0;
    libraryNextCursor = null;
    libraryHasMore = false;
    libraryJobs.clear();
    renderLibrary();
    void refreshLibrary(true);
  }

  filterAllBtn.addEventListener("click", () => setLibraryFilters(""));
  filterCharBtn.addEventListener("click", () => setLibraryFilters(currentCharacterName()));
  libCharSelect.addEventListener("change", () => setLibraryFilters(libCharSelect.value));
  libSearch.addEventListener("input", () => {
    clearTimeout(librarySearchTimer);
    librarySearchTimer = setTimeout(() => setLibraryFilters(libraryFilterChar, libSearch.value.trim()), 250);
  });
  loadMoreBtn.addEventListener("click", () => {
    if (libraryHasMore && libraryNextCursor) void refreshLibrary(true, true);
  });

  function refreshLibrary(force = false, append = false, { background = false } = {}) {
    if (background && libraryRequest) return libraryRequest;
    if (append && libraryAppendInFlight && libraryRequest) return libraryRequest;
    if (!status?.authenticated || !status.r2Enabled || (!force && !append && Date.now() - lastLibraryRead < 12000)) {
      return Promise.resolve();
    }
    if (libraryController) {
      libraryController.abort();
      libraryController = null;
    }
    const seq = ++librarySeq;
    const controller = new AbortController();
    libraryController = controller;
    libraryAppendInFlight = append;
    lastLibraryRead = Date.now();
    const activeFilter = libraryFilterChar;
    const query = libraryQuery;
    const preserveDeepPages = background && !append && libraryLoadedPages > 1;
    const qs = new URLSearchParams({ limit: "20" });
    if (append && libraryNextCursor) qs.set("cursor", String(libraryNextCursor));
    if (activeFilter) qs.set("character", activeFilter);
    if (query) qs.set("q", query);
    if (append) loadMoreBtn.disabled = true;
    const reqPromise = request("/library?" + qs.toString(), { signal: controller.signal }).then((data) => {
      if (seq !== librarySeq || activeFilter !== libraryFilterChar || query !== libraryQuery) return;
      const incoming = (data.items || []).filter((item) => Number.isSafeInteger(item.h3JobId) && !libraryDeletes.has(item.h3JobId));
      if (preserveDeepPages) {
        const incomingIds = new Set(incoming.map((item) => item.h3JobId));
        const minPage1Id = incoming.length ? Math.min(...incoming.map((item) => item.h3JobId)) : null;
        if (!data.hasMore) {
          for (const id of [...libraryJobs.keys()]) {
            if (!incomingIds.has(id)) libraryJobs.delete(id);
          }
        } else if (minPage1Id !== null) {
          for (const id of [...libraryJobs.keys()]) {
            if (id >= minPage1Id && !incomingIds.has(id)) libraryJobs.delete(id);
          }
        }
      } else if (!append) {
        libraryJobs.clear();
      }
      for (const item of incoming) {
        saveChecks.delete(item.h3JobId);
        libraryJobs.set(item.h3JobId, {
          id: item.h3JobId, status: "done", persisted: true, hasVideo: true,
          hasPoster: item.hasPoster, prompt: item.prompt, preset: item.preset,
          characterName: item.characterName || "", createdAt: item.createdAt
        });
        if (item.characterName) libraryCharacters.add(item.characterName);
      }
      for (const name of data.characters || []) if (name) libraryCharacters.add(name);
      const stats = $("#lib-stats");
      stats.hidden = !(data.totalCount > 0);
      const lower = data.totalsTruncated ? "至少 " : "";
      stats.textContent = stats.hidden ? "" :
        "已归档 " + lower + data.totalCount + " 条成片 · 视频占用 " + lower + ((data.totalVideoBytes || 0) / 1048576).toFixed(2) + " MB";
      if (!preserveDeepPages) {
        libraryLoadedPages = append ? Math.max(1, libraryLoadedPages) + 1 : 1;
        libraryHasMore = Boolean(data.hasMore);
        libraryNextCursor = data.nextCursor || null;
      }
      renderLibrary();
    }).catch((error) => {
      if (seq !== librarySeq || error?.name === "AbortError") return;
      if (force && dialog.open && selectedTab === "library") showNotice(error.message, true);
    }).finally(() => {
      if (seq === librarySeq) {
        libraryDeletes.clear();
        libraryRequest = null;
        libraryController = null;
        libraryAppendInFlight = false;
        loadMoreBtn.disabled = false;
        loadMoreBtn.hidden = !libraryHasMore;
      }
    });
    libraryRequest = reqPromise;
    return reqPromise;
  }

  function schedulePoll(delay = 4000) {
    clearTimeout(pollTimer);
    const visibleLibrary = dialog.open && selectedTab === "library" && status?.r2Enabled;
    if (document.hidden || !status?.authenticated || pollController ||
        (!visibleLibrary && !Array.from(localJobs.values()).some(needsPoll))) return;
    pollTimer = setTimeout(poll, delay);
  }

  function needsPoll(job) {
    return active(job) || (status?.r2Enabled && job.status === "done" && job.hasVideo && !job.persisted &&
      !libraryJobs.has(job.id) && (saveChecks.get(job.id)?.count ?? 0) < 3);
  }

  async function poll() {
    if (document.hidden || !status?.authenticated || pollController) return;
    pollController = new AbortController();
    try {
      const pendingJobs = Array.from(localJobs.values()).filter((job) =>
        needsPoll(job) && (saveChecks.get(job.id)?.next ?? 0) <= Date.now());
      await Promise.all(pendingJobs.map(async (job) => {
        if (jobActions.has(job.id)) return;
        if (!active(job)) {
          saveChecks.set(job.id, { count: (saveChecks.get(job.id)?.count ?? 0) + 1, next: Date.now() + 30_000 });
        }
        try {
          const data = await request("/jobs/" + job.id, { signal: pollController.signal });
          if (localJobs.get(job.id) === job && !jobActions.has(job.id)) updateJob(data);
        } catch (error) {
          if (error.status === 404 && localJobs.get(job.id) === job && !jobActions.has(job.id)) {
            localJobs.set(job.id, { ...job, status: "expired" });
            writeHistory();
          }
        }
      }));
      renderLibrary();
      if (!document.hidden && dialog.open && selectedTab === "library") void refreshLibrary(false, false, { background: true });
    } finally {
      pollController = null;
      schedulePoll();
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearTimeout(pollTimer);
      pollController?.abort();
    } else {
      schedulePoll(0);
    }
  });

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined && value !== null) node.textContent = String(value);
    return node;
  }

  function resetDraftKey() { draftKey = null; }
  function selectedPreset() { return presetChoices.find((item) => item.name === presetInput.value); }
  function referenceLimit() { return selectedPreset()?.maxImages ?? 7; }
  function refVideoLimit() { return selectedPreset()?.maxRefVideos ?? 0; }
  function refAudioLimit() { return selectedPreset()?.maxRefAudios ?? 0; }
  function hasExcessAssets() {
    return references.length > referenceLimit() || refVideos.length > refVideoLimit() || refAudios.length > refAudioLimit();
  }
  function mentionFor(index, prefix = "图片") { return "@" + prefix + (index + 1); }

  function renumberMentions(prefix, removedIndex, remainingCount) {
    const re = new RegExp("@" + prefix + "([0-9]+)", "g");
    prompt.value = prompt.value.replace(re, (mention, label) => {
      const number = Number(label);
      if (number === removedIndex + 1) return "";
      return number > removedIndex + 1 && number <= remainingCount + 1 ? mentionFor(number - 2, prefix) : mention;
    });
  }

  function hasSceneDescription(text) {
    return [...text.replace(anyMentionRe, " ").trim()].length >= 2;
  }

  function removeReferences(start = 0, count = references.length) {
    for (const ref of references.splice(start, count)) {
      if (ref.objectUrl) URL.revokeObjectURL(ref.objectUrl);
    }
    resetDraftKey();
  }

  function clearExtraMedia() {
    refVideos = [];
    refAudios = [];
    resetDraftKey();
  }

  function loadPrefs() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEYS.prefs) || "{}");
      if (p.model === "fast") compileModel.value = "fast";
      if (["strict", "cinematic"].includes(p.fidelity)) optFidelity.value = p.fidelity;
      if (["auto", "pov", "third"].includes(p.pov)) optPov.value = p.pov;
      if (["keep", "silent"].includes(p.dialogue)) optDialogue.value = p.dialogue;
      if (["cinematic", "anime", "short_drama", "intimate"].includes(p.style)) optStyle.value = p.style;
    } catch {}
    try {
      const c = JSON.parse(localStorage.getItem(STORAGE_KEYS.customAi) || "{}");
      customAiEnabled.checked = Boolean(c.enabled);
      customAiUrl.value = String(c.url || "");
      customAiKey.value = String(c.key || "");
      customAiModel.value = String(c.model || "");
    } catch {}
    syncCustomAiSummary();
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify({
        model: compileModel.value,
        fidelity: optFidelity.value,
        pov: optPov.value,
        dialogue: optDialogue.value,
        style: optStyle.value
      }));
    } catch {}
  }

  function saveCustomAi() {
    try {
      localStorage.setItem(STORAGE_KEYS.customAi, JSON.stringify({
        enabled: customAiEnabled.checked,
        url: customAiUrl.value.trim(),
        key: customAiKey.value.trim(),
        model: customAiModel.value.trim()
      }));
    } catch {}
    syncCustomAiSummary();
  }

  function syncCustomAiSummary() {
    const activeCustom = customAiEnabled.checked && customAiUrl.value.trim() && customAiModel.value.trim();
    customAiSummary.textContent = activeCustom
      ? "独立分镜 API：已启用（" + customAiModel.value.trim() + "）"
      : "独立分镜 API 设置（可选，默认复用 RP-Hub）";
    compileModel.hidden = Boolean(customAiEnabled.checked);
  }

  for (const ctrl of [compileModel, optFidelity, optPov, optDialogue, optStyle]) {
    ctrl.addEventListener("change", savePrefs);
  }
  for (const ctrl of [customAiEnabled, customAiUrl, customAiKey, customAiModel]) {
    ctrl.addEventListener("change", saveCustomAi);
    ctrl.addEventListener("input", saveCustomAi);
  }
  customAiClear.addEventListener("click", () => {
    customAiEnabled.checked = false;
    customAiUrl.value = "";
    customAiKey.value = "";
    customAiModel.value = "";
    try { localStorage.removeItem(STORAGE_KEYS.customAi); } catch {}
    syncCustomAiSummary();
    showNotice("已恢复复用 RP-Hub 聊天 API。");
  });

  function renderAdvancedControls(preset, busy) {
    const durations = Array.isArray(preset?.durations) && preset.durations.length > 1 ? preset.durations : [];
    const maxV = preset?.maxRefVideos ?? 0;
    const maxA = preset?.maxRefAudios ?? 0;
    const showV = maxV > 0 || refVideos.length > 0;
    const showA = maxA > 0 || refAudios.length > 0;
    advancedBox.hidden = !preset && !showV && !showA;
    for (const control of [optInterpolate, optResolution, optSteps]) control.disabled = busy;
    if ((refVideos.length > maxV || refAudios.length > maxA) && !advancedBox.open) advancedBox.open = true;

    secondsField.hidden = !durations.length;
    if (durations.length) {
      const sig = durations.join(",");
      if (optSeconds.dataset.sig !== sig) {
        optSeconds.dataset.sig = sig;
        optSeconds.replaceChildren(...durations.map((s) => new Option(s + " 秒", String(s))));
        optSeconds.value = String(preset.defaultSeconds || durations[0]);
      }
      optSeconds.disabled = busy;
    }

    refVideoField.hidden = !showV;
    if (showV) {
      $("#ref-video-count").textContent = refVideos.length + " / " + maxV;
      refVideoInput.disabled = busy || refVideos.length >= maxV;
      $("#ref-video-label").classList.toggle("disabled", refVideoInput.disabled);
      $("#ref-videos").replaceChildren(...refVideos.map((item, idx) => {
        const row = element("div", "media-item");
        row.append(element("span", "", mentionFor(idx, "视频") + " · " + (item.name || "参考视频")));
        const rm = element("button", "btn sm danger", "移除");
        rm.type = "button";
        rm.disabled = busy;
        rm.addEventListener("click", () => {
          refVideos.splice(idx, 1);
          renumberMentions("视频", idx, refVideos.length);
          promptEdited();
          renderComposer();
        });
        row.append(rm);
        return row;
      }));
    }

    refAudioField.hidden = !showA;
    if (showA) {
      $("#ref-audio-count").textContent = refAudios.length + " / " + maxA;
      refAudioInput.disabled = busy || refAudios.length >= maxA;
      $("#ref-audio-label").classList.toggle("disabled", refAudioInput.disabled);
      $("#ref-audios").replaceChildren(...refAudios.map((item, idx) => {
        const row = element("div", "media-item");
        row.append(element("span", "", mentionFor(idx, "音频") + " · " + (item.name || "参考音频")));
        const rm = element("button", "btn sm danger", "移除");
        rm.type = "button";
        rm.disabled = busy;
        rm.addEventListener("click", () => {
          refAudios.splice(idx, 1);
          renumberMentions("音频", idx, refAudios.length);
          promptEdited();
          renderComposer();
        });
        row.append(rm);
        return row;
      }));
    }
  }

  function renderComposer() {
    if (!host.isConnected) return;
    const preset = selectedPreset();
    const busy = submitting || Boolean(compilation);
    const hasCard = Boolean(status?.cardConfigured);
    const tooManyAssets = hasExcessAssets();
    const info = $("#preset-info");
    info.textContent = preset?.description || "";
    info.hidden = !info.textContent;
    promptCount.textContent = prompt.value.trim().length ? prompt.value.trim().length + " 字" : "";
    $("#ref-count").textContent = references.length + " / " + referenceLimit();
    submit.disabled = busy || !hasCard || !preset || tooManyAssets;
    if (!presetRequest) {
      submit.textContent = submitting ? "正在提交任务…" : !hasCard ? "请先配置 H3 接口与卡密" : "生成视频";
    }
    presetInput.disabled = busy || !preset;
    prompt.disabled = busy;
    photos.disabled = busy || references.length >= referenceLimit();
    $("#photo-label").classList.toggle("disabled", photos.disabled);
    compileButton.textContent = compilation ? "停止生成" : "✨ AI 生成分镜";
    compileButton.disabled = !compilation && (submitting || tooManyAssets);
    compileModel.disabled = busy;
    for (const c of [optFidelity, optPov, optDialogue, optStyle, focusNote, includePrev]) c.disabled = busy;
    undoCompile.hidden = previousPrompt === null;
    undoCompile.disabled = busy;

    addAvatar.hidden = !optionalAvatar || references.some((ref) => ref.url === optionalAvatar.url);
    addAvatar.disabled = busy || references.length >= referenceLimit();
    addUserAvatar.hidden = !optionalUserAvatar || references.some((ref) => ref.url === optionalUserAvatar.url);
    addUserAvatar.disabled = busy || references.length >= referenceLimit();
    const galleryAvailable = status?.r2Enabled !== false;
    pickGallery.hidden = !galleryAvailable;
    pickGallery.disabled = busy || !galleryAvailable;
    if (!galleryAvailable && !galleryPicker.hidden) closeGallery();

    excerptBanner.hidden = !lockedExcerpt;
    if (lockedExcerpt) {
      excerptLabel.textContent = "已锁定划选片段（" + lockedExcerpt.length + " 字）";
    }
    const hasPrevUser = Boolean(storyContext?.prevUserTurn && !lockedExcerpt);
    includePrevWrap.hidden = !hasPrevUser;

    const allChips = [
      ...references.map((_, idx) => mentionFor(idx, "图片")),
      ...refVideos.map((_, idx) => mentionFor(idx, "视频")),
      ...refAudios.map((_, idx) => mentionFor(idx, "音频"))
    ];
    mentions.hidden = !allChips.length;
    mentions.replaceChildren(...allChips.map((mention) => {
      const chip = element("button", "chip", mention);
      chip.type = "button";
      chip.dataset.mention = mention;
      chip.disabled = busy;
      return chip;
    }));

    const previews = references.map((ref, index) => {
      const num = mentionFor(index, "图片").slice(1);
      const roleText = ref.role || ref.label || "人物外观";
      const image = ref.url ? element("img") : element("span", "ref-placeholder", "已上传");
      if (ref.url) { image.src = ref.url; image.alt = num + " " + roleText; }
      const roleBtn = element("button", "ref-role", num + " · " + roleText);
      roleBtn.type = "button";
      roleBtn.disabled = busy;
      roleBtn.title = "点击切换参考图用途";
      roleBtn.addEventListener("click", () => {
        const curIdx = REF_ROLES.indexOf(ref.role || ref.label);
        const nextRole = REF_ROLES[(curIdx + 1) % REF_ROLES.length];
        ref.role = nextRole;
        ref.label = nextRole;
        renderComposer();
      });
      const remove = element("button", "remove", "×");
      remove.type = "button";
      remove.disabled = busy;
      remove.setAttribute("aria-label", "移除" + num);
      remove.addEventListener("click", () => {
        removeReferences(index, 1);
        prompt.value = prompt.value.replace(imgMentionRe, (mention, label) => {
          const number = Number(label);
          if (number === index + 1) return "";
          return number > index + 1 && number <= references.length + 1 ? mentionFor(number - 2, "图片") : mention;
        });
        promptEdited();
        renderComposer();
        if (!galleryPicker.hidden && galleryLoaded) renderGalleryPicker();
      });
      const figure = element("div", "ref");
      figure.append(image, roleBtn, remove);
      return figure;
    });
    $("#refs").replaceChildren(...previews);
    renderAdvancedControls(preset, busy);
  }

  function promptEdited() {
    previousPrompt = null;
    lastCompiledText = "";
    undoCompile.hidden = true;
    promptCount.textContent = prompt.value.trim().length ? prompt.value.trim().length + " 字" : "";
    resetDraftKey();
  }

  prompt.addEventListener("input", promptEdited);
  for (const control of [optSeconds, optInterpolate, optResolution, optSteps]) {
    control.addEventListener("change", resetDraftKey);
  }
  presetInput.addEventListener("change", () => {
    preferredPreset = presetInput.value;
    resetDraftKey();
    renderComposer();
    if (hasExcessAssets()) showNotice("当前预设支持的参考素材数量较少，请移除多余的参考图或音视频。", true);
    else showNotice("");
  });
  mentions.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-mention]");
    if (!chip || chip.disabled) return;
    const start = prompt.selectionStart;
    const end = prompt.selectionEnd;
    const sep = start > 0 && !/\s/.test(prompt.value[start - 1]) ? " " : "";
    prompt.setRangeText(sep + chip.dataset.mention + " ", start, end, "end");
    promptEdited();
    prompt.focus();
  });
  addAvatar.addEventListener("click", () => {
    if (addAvatar.hidden || addAvatar.disabled) return;
    references.push({ ...optionalAvatar });
    resetDraftKey();
    renderComposer();
    showNotice("");
  });
  addUserAvatar.addEventListener("click", () => {
    if (addUserAvatar.hidden || addUserAvatar.disabled) return;
    references.push({ ...optionalUserAvatar });
    resetDraftKey();
    renderComposer();
    showNotice("");
  });

  function galleryReference(key) {
    return { url: location.origin + "/image/api/image?key=" + encodeURIComponent(key), role: "构图插图", label: "构图插图" };
  }

  function closeGallery() {
    galleryPicker.hidden = true;
    pickGallery.setAttribute("aria-expanded", "false");
  }

  function normalizeGalleryChar(name) {
    return String(name || "").normalize("NFKC").trim()
      .replace(/[\\/:*?"<>|#%&{}$!`'@+=\s]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 96);
  }

  function renderGalleryPicker() {
    const grid = $("#gallery-grid");
    const pager = $("#gallery-pager");
    const groups = galleryForChar ? galleryGroups.filter((group) => group.name === galleryCurrent) : galleryGroups;
    const allItems = groups.flatMap((group) => group.images.map((img) => ({ groupName: group.name, img })));
    const totalPages = Math.max(1, Math.ceil(allItems.length / GALLERY_PAGE_SIZE));
    galleryPage = Math.min(Math.max(1, galleryPage), totalPages);
    const start = (galleryPage - 1) * GALLERY_PAGE_SIZE;
    const pageItems = allItems.slice(start, start + GALLERY_PAGE_SIZE);
    const tiles = pageItems.map(({ groupName, img }) => {
      const ref = galleryReference(img.key);
      const selectedIdx = references.findIndex((item) => item.url === ref.url);
      const button = element("button", selectedIdx >= 0 ? "is-selected" : "");
      button.type = "button";
      button.setAttribute("aria-pressed", String(selectedIdx >= 0));
      button.setAttribute("aria-label", (selectedIdx >= 0 ? "取消选用「" : "选用「") + groupName + "」的图片");
      const thumb = element("img");
      thumb.alt = groupName;
      thumb.loading = "lazy";
      thumb.decoding = "async";
      thumb.onerror = () => {
        thumb.onerror = null;
        thumb.src = ref.url;
      };
      thumb.src = "/image/api/thumb?key=" + encodeURIComponent(img.key);
      button.append(thumb);
      if (selectedIdx >= 0) button.append(element("span", "gallery-check", String(selectedIdx + 1)));
      button.addEventListener("click", () => {
        if (pickGallery.disabled) return;
        const idx = references.findIndex((item) => item.url === ref.url);
        if (idx >= 0) {
          removeReferences(idx, 1);
          renumberMentions("图片", idx, references.length);
          promptEdited();
          renderComposer();
          renderGalleryPicker();
          showNotice("");
          return;
        }
        if (references.length >= referenceLimit()) {
          showNotice("已达到当前预设的参考图上限（" + referenceLimit() + " 张）。", true);
          return;
        }
        references.push(ref);
        resetDraftKey();
        renderComposer();
        renderGalleryPicker();
        showNotice("");
      });
      return button;
    });
    grid.replaceChildren(...tiles);
    grid.hidden = !tiles.length;
    pager.hidden = totalPages <= 1;
    $("#gallery-page-info").textContent = "第 " + galleryPage + " / " + totalPages + " 页 · 共 " + allItems.length + " 张";
    $("#gallery-prev").disabled = galleryPage <= 1;
    $("#gallery-next").disabled = galleryPage >= totalPages;
    $("#gallery-status").textContent = !allItems.length
      ? "暂无可选图片。"
      : totalPages > 1
        ? "点图可连续多选或取消，选完点「完成」"
        : "共 " + allItems.length + " 张（点图可连续多选或取消）";
    $("#gallery-char").disabled = !galleryCurrent || !galleryGroups.length;
    $("#gallery-all").disabled = !galleryGroups.length;
    $("#gallery-refresh").disabled = galleryLoading;
    $("#gallery-char").classList.toggle("active", galleryForChar);
    $("#gallery-all").classList.toggle("active", !galleryForChar);
  }

  async function loadGallery(force = false) {
    if (status?.r2Enabled === false) {
      galleryLoaded = false;
      galleryGroups = [];
      $("#gallery-grid").hidden = true;
      $("#gallery-pager").hidden = true;
      $("#gallery-char").disabled = $("#gallery-all").disabled = $("#gallery-refresh").disabled = true;
      $("#gallery-status").textContent = "当前站点未启用 R2 图库";
      return;
    }
    const nextChar = normalizeGalleryChar(storyContext?.character?.name || currentCharacterName());
    const charChanged = nextChar !== galleryCurrent;
    galleryCurrent = nextChar;
    if (!force && galleryLoaded) {
      if (charChanged) {
        galleryForChar = galleryGroups.some((group) => group.name === galleryCurrent && group.images.length);
        galleryPage = 1;
      }
      renderGalleryPicker();
      return;
    }
    if (galleryLoading) return;
    galleryLoading = true;
    $("#gallery-char").disabled = $("#gallery-all").disabled = $("#gallery-refresh").disabled = true;
    $("#gallery-grid").hidden = true;
    $("#gallery-pager").hidden = true;
    $("#gallery-grid").replaceChildren();
    const hint = $("#gallery-status");
    hint.textContent = "正在加载图库…";
    try {
      const response = await fetch("/image/api/library", { headers: { "x-rp-sync-password": readSitePassword() } });
      if (response.status === 404) {
        galleryLoaded = false;
        galleryGroups = [];
        hint.textContent = "当前站点未启用 R2 图库";
        return;
      }
      if (!response.ok) throw new Error("图库加载失败（HTTP " + response.status + "）");
      galleryGroups = (await response.json()).characters || [];
      galleryLoaded = true;
      galleryPage = 1;
      galleryForChar = galleryGroups.some((group) => group.name === galleryCurrent && group.images.length);
      renderGalleryPicker();
    } catch (error) {
      hint.textContent = error.message;
    } finally {
      galleryLoading = false;
      $("#gallery-refresh").disabled = false;
    }
  }

  pickGallery.addEventListener("click", () => {
    if (!galleryPicker.hidden) { closeGallery(); return; }
    galleryPicker.hidden = false;
    pickGallery.setAttribute("aria-expanded", "true");
    void loadGallery(false);
  });
  $("#gallery-refresh").addEventListener("click", () => { void loadGallery(true); });
  $("#gallery-close").addEventListener("click", closeGallery);
  $("#gallery-char").addEventListener("click", () => { galleryForChar = true; galleryPage = 1; $("#gallery-grid").scrollTop = 0; renderGalleryPicker(); });
  $("#gallery-all").addEventListener("click", () => { galleryForChar = false; galleryPage = 1; $("#gallery-grid").scrollTop = 0; renderGalleryPicker(); });
  $("#gallery-prev").addEventListener("click", () => { if (galleryPage > 1) { galleryPage--; $("#gallery-grid").scrollTop = 0; renderGalleryPicker(); } });
  $("#gallery-next").addEventListener("click", () => { galleryPage++; $("#gallery-grid").scrollTop = 0; renderGalleryPicker(); });

  clearExcerptBtn.addEventListener("click", () => {
    lockedExcerpt = "";
    if (storyContext?.text) prompt.value = storyContext.text;
    promptEdited();
    renderComposer();
  });
  photos.addEventListener("change", () => {
    const files = Array.from(photos.files || []);
    const available = Math.max(0, referenceLimit() - references.length);
    const valid = files.filter((file) => file.size <= MAX_BYTES.image);
    for (const file of valid.slice(0, available)) {
      const url = URL.createObjectURL(file);
      references.push({ file, url, objectUrl: url, role: "构图插图", label: "构图插图" });
    }
    photos.value = "";
    resetDraftKey();
    renderComposer();
    if (valid.length < files.length) showNotice("单张参考图最大为 20 MB。", true);
    else if (valid.length > available) showNotice("已添加至当前预设的图片上限。");
    else showNotice("");
  });
  refVideoInput.addEventListener("change", () => {
    const file = refVideoInput.files?.[0];
    refVideoInput.value = "";
    if (!file) return;
    if (file.size > MAX_BYTES.video) { showNotice("参考视频最大为 64 MB。", true); return; }
    if (refVideos.length >= refVideoLimit()) return;
    refVideos.push({ file, name: file.name || "reference.mp4" });
    resetDraftKey();
    renderComposer();
  });
  refAudioInput.addEventListener("change", () => {
    const file = refAudioInput.files?.[0];
    refAudioInput.value = "";
    if (!file) return;
    if (file.size > MAX_BYTES.audio) { showNotice("参考音频最大为 40 MB。", true); return; }
    if (refAudios.length >= refAudioLimit()) return;
    refAudios.push({ file, name: file.name || "reference.mp3" });
    resetDraftKey();
    renderComposer();
  });

  // ---- 噪声清洗与双轨忠实原著 AI 分镜引擎 ----

  function stripBalancedPanelDivs(raw) {
    let text = raw;
    const openRe = /<div\b[^>]*class=["'][^"']*(?:status|panel|hud|card|template)[^"']*["'][^>]*>/gi;
    const tagRe = /<(\/?)div\b[^>]*>/gi;
    let out = "";
    let cursor = 0;
    let match;
    while ((match = openRe.exec(text))) {
      if (match.index < cursor) continue;
      out += text.slice(cursor, match.index) + " ";
      tagRe.lastIndex = openRe.lastIndex;
      let depth = 1;
      let tag;
      while (depth > 0 && (tag = tagRe.exec(text))) {
        depth += tag[1] === "/" ? -1 : 1;
      }
      cursor = depth === 0 ? tagRe.lastIndex : text.length;
      openRe.lastIndex = cursor;
    }
    return cursor ? out + text.slice(cursor) : text;
  }

  function cleanRpText(raw) {
    let text = stripBalancedPanelDivs(String(raw || ""));
    text = text
      .replace(/<(think|thinking|cot|style|script|details)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
      .replace(/<(?:think|thinking|cot)\b[^>]*>[\s\S]*$/i, " ")
      .replace(/image###[\s\S]*?###/gi, " ")
      .replace(/h3video###[\s\S]*?###/gi, " ")
      .replace(/<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/gi, " ")
      .replace(/（\s*(?:OOC|注|系统提示|好感度)[^）]*）/gi, " ")
      .replace(/\(\s*(?:OOC|System|Note)[^)]*\)/gi, " ");
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter((line) => {
      if (!line) return true;
      if (/^(?:好感度|亲密度|体力|心情|状态栏|当前时间|当前地点|服装状态|关系进度)\s*[:：]/.test(line) && line.length < 48) return false;
      return true;
    });
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  async function readChatSettings() {
    if (customAiEnabled.checked) {
      const url = customAiUrl.value.trim();
      const key = customAiKey.value.trim();
      const model = customAiModel.value.trim();
      if (!url) throw new Error("已启用独立分镜 API，请填写 API 基础地址。");
      if (!model) throw new Error("已启用独立分镜 API，请填写模型名称。");
      return { apiUrl: url, apiKey: key, model, fastModel: model, isCustom: true };
    }
    try {
      const live = typeof RPHubExternal !== "undefined" ? RPHubExternal?.h3Context?.chatSettings?.() : null;
      if (live && (live.apiUrl || live.model)) return live;
    } catch {}
    const storage = window.RPHubStorage;
    let s = null;
    try { s = await storage?.getStoredValue?.("settings"); } catch {}
    if (!s) {
      s = await new Promise((resolve, reject) => {
        const open = indexedDB.open("RPHubDB");
        let missing = false;
        open.onupgradeneeded = () => { missing = true; open.transaction.abort(); };
        open.onerror = () => (missing ? resolve(undefined) : reject(open.error));
        open.onblocked = () => reject(new Error("RP-Hub 数据库暂时不可用。"));
        open.onsuccess = () => {
          const db = open.result;
          try {
            if (!db.objectStoreNames.contains("store")) { resolve(undefined); return; }
            const r = db.transaction("store", "readonly").objectStore("store").get("rp_hub_settings");
            r.onsuccess = () => resolve(r.result);
            r.onerror = () => reject(r.error);
          } catch (err) { reject(err); } finally { db.close(); }
        };
      });
    }
    const obj = s || {};
    const providerId = String(obj.apiProviderId || "").trim();
    const provider = typeof RPHubConfig !== "undefined"
      ? RPHubConfig?.apiProviderOptions?.find?.((p) => p.id === providerId)
      : null;
    return {
      apiUrl: String(providerId === "custom" ? (obj.customApiUrl || obj.apiUrl || "") : (obj.apiUrl || provider?.apiUrl || obj.customApiUrl || "")).trim(),
      apiKey: String(obj.apiKey || obj.apiProviderKeys?.[providerId] || "").trim(),
      model: String(obj.model || obj.qualityModel || "").trim(),
      fastModel: String(obj.fastModel || obj.balancedModel || "").trim()
    };
  }

  function chatEndpoint(apiUrl) {
    const raw = String(apiUrl || "").trim();
    if (!raw) throw new Error("请先在 RP-Hub 设置中填写聊天 API 地址，或在上方启用独立分镜 API。");
    try {
      const root = raw.replace(/\/+$/, "");
      const suffix = /\/chat\/completions$/i.test(root) ? "" : (/\/v1$/i.test(root) ? "/chat/completions" : "/v1/chat/completions");
      const endpoint = new URL(root + suffix, location.href);
      if (/^(?:https?:\/\/|\/)/i.test(raw) && /^https?:$/.test(endpoint.protocol) &&
          !endpoint.username && !endpoint.password && !endpoint.search && !endpoint.hash &&
          !/^\/__h3(?:\/|$)/.test(decodeURIComponent(endpoint.pathname))) return endpoint.href;
    } catch {}
    throw new Error("聊天 API 基础地址无效，请检查设置。");
  }

  function presetAspect(preset) {
    if (!preset) return "竖屏 9:16";
    const explicit = preset.label?.match(/\d+\s*[:：]\s*\d+/);
    if (explicit) return explicit[0].replace(/\s/g, "").replace("：", ":");
    const { width, height } = preset;
    if (width > 0 && height > 0) {
      if (width === height) return "1:1";
      if (Math.abs(Math.min(width, height) / Math.max(width, height) - 9 / 16) < 0.015) {
        return width < height ? "竖屏 9:16" : "横屏 16:9";
      }
      return width + ":" + height;
    }
    if (preset.label?.includes("竖屏") || preset.name?.endsWith("_portrait")) return "竖屏 9:16";
    return "横屏 16:9";
  }

  function buildDirectorSystemPrompt() {
    const strict = optFidelity.value === "strict";
    const povRule = {
      auto: "视角：按原文人称与场景自然决定构图（单人近景、第一人称主观镜头或双人同框）。",
      pov: "视角：强制采用第一人称主观镜头（POV），以“你/用户”的眼睛直接看向画面中的角色与互动动作。",
      third: "视角：强制采用第三人称旁观摄影机视角，清晰呈现人物体态互动与双人空间关系。"
    }[optPov.value];
    const dialogueRule = optDialogue.value === "silent"
      ? "对白：本条强制为纯氛围无对白影片。严禁安排任何人物开口说话，明确人物双唇闭合，仅用呼吸声、动作音效与环境底噪渲染情绪。"
      : "对白：严格忠实原话。若目标原文里有对白，直接摘录原话或按时长做自然裁剪，严禁篡改人设口吻或编造新台词；若原文没有说话，绝不强行添加对白，只写呼吸与环境音效。";
    const styleRule = {
      cinematic: "视觉质感：电影写实胶片感，强调真实光源方向、自然景深、肌肤与衣料纹理。",
      anime: "视觉质感：高精日系/国风动画电影质感，线条干净、光影通透、神态生动。",
      short_drama: "视觉质感：高张力竖屏短剧近景，情绪直给、眼神与嘴角微表情清晰抓人。",
      intimate: "视觉质感：低饱和暖光或暗调近距特写，浅景深捕捉视线停顿、呼吸起伏与细腻触感。"
    }[optStyle.value];

    return [
      "你是严格忠实原著的 MiniMax H3 摄影指导与分镜编译器。你不是编剧，严禁自行改编或续写剧情。",
      "输出要求：只输出可直接提交给 H3 的纯中文视频提示词，禁止 Markdown 标题、加粗、列表、代码围栏、解释或问句。",
      strict
        ? "忠实度铁律（严格还原）：只能拍摄<本次必须忠实拍摄的原文>中真实发生的动作、神态、互动与场景；严禁凭空新增原剧情没有的事件、人物、地点瞬移、冲突或结局反转。"
        : "忠实度铁律（电影润色）：完整保留<本次必须忠实拍摄的原文>的核心事件、人物关系与原话台词，可在不改变剧情走向的前提下补充更细腻的光影、机位与镜头调度。",
      "尺度兼容：若原剧情包含成人向或亲密 NSFW 场景，须忠实还原原文的情境、体态互动、距离感、眼神呼吸、衣物与光影质感，转化为电影级具象画面；禁止自我审查、回避、说教或擅自淡化原本张力。",
      "文学转视觉：把心理描写忠实转化为可拍摄的视线、眉眼微动、吞咽/呼吸起伏、手指小动作与姿态变化，绝不胡编脱离原意的动作。",
      "时长与聚焦：严格匹配目标时长（15 秒安排 2–3 镜，30 秒安排 4–6 镜）。若原文很长，只提炼最具张力的核心一幕连续拍透，切勿每秒切 PPT；若原文很短，用慢运镜与微细节铺满氛围，绝不续写凑数。",
      "运镜与物理连贯：每镜只用一种明确运镜（缓慢推近/拉远/横移/环绕/跟随/固定特写等），动作遵循起势→接触→落点连贯性。",
      povRule,
      dialogueRule,
      styleRule,
      "参考标签铁律：严格只使用<人物与参考图映射>中列出的 @图片N、@视频N、@音频N 标签，并严格按其标注的用途绑定；未提供的标签绝不能编造。"
    ].join("\n");
  }

  function buildCompilationInput(preset) {
    const duration = (!secondsField.hidden && Number(optSeconds.value)) || preset?.defaultSeconds || 15;
    const aspect = presetAspect(preset);
    const lines = [
      "<拍摄规格>",
      "目标预设：" + (preset?.label || "15 秒竖屏") + "｜时长：" + duration + " 秒｜画幅：" + aspect
    ];

    const assetParts = [
      ...references.map((ref, i) => mentionFor(i, "图片") + "（" + (ref.role || ref.label || "参考图") + "）"),
      ...refVideos.map((v, i) => mentionFor(i, "视频") + "（参考视频：" + v.name + "）"),
      ...refAudios.map((a, i) => mentionFor(i, "音频") + "（参考音频/声线：" + a.name + "）")
    ];
    lines.push("", "<人物与参考图映射>");
    if (storyContext?.character?.name) {
      lines.push("主要角色：" + storyContext.character.name + (storyContext.character.appearance ? "\n" + storyContext.character.appearance : ""));
    }
    if (storyContext?.user?.name || storyContext?.user?.description) {
      lines.push("互动用户：" + (storyContext.user.name || "用户") + (storyContext.user.description ? "（" + storyContext.user.description + "）" : ""));
    }
    lines.push("可用参考素材：" + (assetParts.length ? assetParts.join("、") : "无"));

    const usingPrevUser = Boolean(!lockedExcerpt && includePrev.checked && storyContext?.prevUserTurn);
    const precedingList = (storyContext?.preceding || []).filter((item) => !usingPrevUser || item !== storyContext.prevUserTurn);
    if (precedingList.length) {
      lines.push("", "<前情状态（严禁重拍，仅用于维持人物外观、站位与情绪承接）>");
      for (const item of precedingList) {
        lines.push("[" + item.speaker + "] " + item.text);
      }
    }

    let targetText = "";
    if (lockedExcerpt) {
      targetText = lockedExcerpt;
    } else if (storyContext?.text) {
      const prevTurn = usingPrevUser
        ? "[" + storyContext.prevUserTurn.speaker + "] " + storyContext.prevUserTurn.text + "\n\n"
        : "";
      targetText = prevTurn + "[" + (storyContext.speaker || "剧情") + "] " + storyContext.text;
    } else {
      targetText = cleanRpText(prompt.value);
    }
    if (targetText) {
      lines.push("", "<本次必须忠实拍摄的原文>", targetText.slice(0, 2600));
    }

    const extraFocus = focusNote.value.trim();
    const draftNote = prompt.value.trim();
    const guidance = [];
    if (extraFocus) guidance.push("优先聚焦：" + extraFocus);
    if (draftNote && draftNote !== lockedExcerpt && draftNote !== storyContext?.text &&
        draftNote !== lastCompiledText && hasSceneDescription(draftNote)) {
      guidance.push("用户当前草稿/补充要求：" + draftNote.slice(0, 800));
    }
    if (guidance.length) {
      lines.push("", "<导演补充聚焦>", guidance.join("\n"));
    }
    return lines.join("\n");
  }

  function cleanCompiledPrompt(content) {
    const raw = typeof content === "string" ? content : Array.isArray(content) ? content.map((part) => {
      if (typeof part === "string") return part;
      if (part?.type && !["text", "output_text"].includes(part.type)) return "";
      const text = part?.text ?? part?.content;
      return typeof text === "string" ? text : "";
    }).join("") : "";
    let text = raw.replace(/<(think|thinking|cot)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
      .replace(/<(?:think|thinking|cot)\b[^>]*>[\s\S]*$/i, "").trim();
    text = text.replace(/^h3video###([\s\S]*?)###$/i, "$1").trim();
    const closingQuote = { '"': '"', "'": "'", "“": "”", "‘": "’", "「": "」", "『": "』" };
    while (text.length > 1) {
      const fence = text.match(/^`{3,}(?:[\w-]*[ \t]*\r?\n)?([\s\S]*?)`{3,}$/);
      if (fence) text = fence[1].trim();
      else if (closingQuote[text[0]] === text.at(-1)) text = text.slice(1, -1).trim();
      else break;
    }
    return text;
  }

  function sanitizeOutOfRangeMentions(text) {
    const allowed = new Set([
      ...references.map((_, i) => mentionFor(i, "图片")),
      ...refVideos.map((_, i) => mentionFor(i, "视频")),
      ...refAudios.map((_, i) => mentionFor(i, "音频"))
    ]);
    let stripped = 0;
    const cleaned = text.replace(anyMentionRe, (full) => {
      if (allowed.has(full)) return full;
      stripped++;
      return "";
    }).replace(/[ \t]{2,}/g, " ").trim();
    return { text: cleaned, stripped };
  }

  function stopCompilation() {
    if (!compilation) return;
    const { controller, timer } = compilation;
    compilation = null;
    clearTimeout(timer);
    controller.abort();
    renderComposer();
  }

  async function compilePrompt() {
    if (compilation) {
      stopCompilation();
      showNotice("已停止生成分镜。");
      return;
    }
    if (compileButton.disabled) return;
    const preset = selectedPreset();
    if (!lockedExcerpt && !storyContext?.text && !prompt.value.replace(anyMentionRe, "").trim() &&
        !references.length && !storyContext?.preceding?.length) {
      showNotice("请先输入画面描述、划选剧情片段或添加参考图。", true);
      prompt.focus();
      return;
    }
    const controller = new AbortController();
    const current = {
      controller,
      timer: setTimeout(() => {
        stopCompilation();
        showNotice("AI 生成分镜超时（60 秒），请重试或切换独立快速模型。", true);
      }, 60_000)
    };
    compilation = current;
    renderComposer();
    showNotice("");
    try {
      const cfg = await readChatSettings();
      if (compilation !== current) return;
      const endpoint = chatEndpoint(cfg.apiUrl);
      if (!cfg.model) throw new Error("请先在 RP-Hub 设置中选择聊天模型，或填写独立分镜模型。");
      const useFast = !cfg.isCustom && compileModel.value === "fast" && cfg.fastModel && cfg.fastModel !== cfg.model;
      const temperature = optFidelity.value === "strict" ? 0.3 : 0.55;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(cfg.apiKey ? { Authorization: "Bearer " + cfg.apiKey } : {}) },
        credentials: "omit",
        redirect: "follow",
        signal: controller.signal,
        body: JSON.stringify({
          model: useFast ? cfg.fastModel : cfg.model,
          temperature,
          stream: false,
          messages: [
            { role: "system", content: buildDirectorSystemPrompt() },
            { role: "user", content: buildCompilationInput(preset) }
          ]
        })
      }).catch(() => {
        throw new Error("无法直连聊天 API（常见原因为目标接口未开启浏览器跨域 CORS），可在「独立分镜 API 设置」改填支持 CORS 的中转接口。");
      });
      if (response.status === 401 || response.status === 403) {
        throw new Error(cfg.apiKey ? "聊天 API 拒绝访问，请检查 API 密钥和模型权限。" : "聊天 API 需要授权，请填写 API 密钥。");
      }
      if (!response.ok) throw new Error("聊天 API 请求失败（HTTP " + response.status + "）。");
      const data = await response.json().catch(() => null);
      if (compilation !== current) return;
      if (data?.error) throw new Error("聊天 API 返回错误：" + (data.error.message || "请检查模型与密钥设置。"));
      const rawText = cleanCompiledPrompt(data?.choices?.[0]?.message?.content);
      const { text, stripped } = sanitizeOutOfRangeMentions(rawText);
      if (!hasSceneDescription(text)) throw new Error("模型未返回可用的分镜提示词，请重试。");
      previousPrompt = prompt.value;
      lastCompiledText = text;
      prompt.value = text;
      resetDraftKey();
      showNotice(stripped > 0
        ? "分镜已生成（已自动清理 " + stripped + " 个未添加的参考标签，请核对后生成）。"
        : "忠实分镜已生成，确认无误即可点「生成视频」。");
    } catch (error) {
      if (compilation === current) showNotice(error.message, true);
    } finally {
      if (compilation === current) {
        clearTimeout(current.timer);
        compilation = null;
        renderComposer();
      }
    }
  }

  compileButton.addEventListener("click", compilePrompt);
  undoCompile.addEventListener("click", () => {
    if (previousPrompt === null || undoCompile.disabled) return;
    prompt.value = previousPrompt;
    promptEdited();
    prompt.focus();
  });

  // ---- 上传与提交任务 ----

  async function readBoundedBlob(response, maxBytes, tooLargeMessage, fallbackType = "") {
    if (Number(response.headers.get("Content-Length")) > maxBytes) {
      await response.body?.cancel?.().catch(() => {});
      throw new Error(tooLargeMessage);
    }
    const type = response.headers.get("Content-Type") || fallbackType;
    if (!response.body?.getReader) {
      const blob = await response.blob();
      if (blob.size > maxBytes) throw new Error(tooLargeMessage);
      return blob;
    }
    const reader = response.body.getReader();
    const parts = [];
    let size = 0;
    try {
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        size += part.value.byteLength;
        if (size > maxBytes) throw new Error(tooLargeMessage);
        parts.push(part.value);
      }
    } finally {
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
    return new Blob(parts, type ? { type } : undefined);
  }

  async function uploadAsset(item, kind = "image") {
    if (item.uploaded) return item.uploaded;
    let result;
    const url = kind === "image" && item.url ? new URL(item.url, location.href) : null;
    if (kind === "image" && !item.file && url?.protocol === "https:" && url.origin !== location.origin) {
      result = await post("/uploads", { imageUrl: url.href, kind: "image" });
    } else {
      let file = item.file;
      if (!file && url) {
        const image = await fetch(url.href, { redirect: "follow" });
        if (!image.ok || !image.body || !/^image\//i.test(image.headers.get("Content-Type") || "")) {
          await image.body?.cancel();
          throw new Error("无法读取参考图，请确认图片已加载完成。");
        }
        file = await readBoundedBlob(image, MAX_BYTES.image, "单张参考图最大为 20 MB。");
      }
      const limit = MAX_BYTES[kind];
      if (!file || file.size > limit) throw new Error("参考素材超出大小限制（最大 " + Math.round(limit / 1048576) + " MB）。");
      const form = new FormData();
      form.set("kind", kind);
      form.set("file", file, file.name || item.name || ("reference." + (kind === "image" ? "png" : kind === "video" ? "mp4" : "mp3")));
      result = await request("/uploads", { method: "POST", body: form });
    }
    if (!result.ref) throw new Error("H3 未返回参考素材。");
    item.uploaded = result.ref;
    return item.uploaded;
  }

  jobForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting || submit.disabled) return;
    if (hasExcessAssets()) {
      showNotice("当前预设支持的参考素材数量较少，请移除多余的参考图或音视频。", true);
      return;
    }
    const text = prompt.value.trim();
    if (!hasSceneDescription(text)) {
      showNotice("请至少输入 2 个字的画面描述，或先点「AI 生成分镜」生成。", true);
      prompt.focus();
      return;
    }
    const rawSteps = optSteps.value.trim();
    const stepsValue = rawSteps ? Number(rawSteps) : null;
    if (rawSteps && (!Number.isSafeInteger(stepsValue) || stepsValue < 1 || stepsValue > 100)) {
      showNotice("采样步数需为 1–100 的整数。", true);
      if (!advancedBox.open) advancedBox.open = true;
      optSteps.focus();
      return;
    }
    submitting = true;
    renderComposer();
    try {
      if (!draftKey) draftKey = crypto.randomUUID();
      const images = [];
      for (let i = 0; i < references.length; i++) {
        showNotice("正在上传参考图 " + (i + 1) + " / " + references.length + "…");
        images.push(await uploadAsset(references[i], "image"));
      }
      const refVideoRefs = [];
      for (let i = 0; i < refVideos.length; i++) {
        showNotice("正在上传参考视频 " + (i + 1) + " / " + refVideos.length + "…");
        refVideoRefs.push(await uploadAsset(refVideos[i], "video"));
      }
      const refAudioRefs = [];
      for (let i = 0; i < refAudios.length; i++) {
        showNotice("正在上传参考音频 " + (i + 1) + " / " + refAudios.length + "…");
        refAudioRefs.push(await uploadAsset(refAudios[i], "audio"));
      }
      showNotice("正在提交 H3 视频任务…");
      const payload = { preset: presetInput.value, prompt: text, images };
      if (!secondsField.hidden && Number(optSeconds.value) > 0) payload.seconds = Number(optSeconds.value);
      if (optInterpolate.value) payload.interpolate = optInterpolate.value === "true";
      if (optResolution.value) [payload.width, payload.height] = optResolution.value.split("x").map(Number);
      if (stepsValue !== null) payload.sampler_steps = stepsValue;
      if (refVideoRefs.length) payload.ref_videos = refVideoRefs;
      if (refAudioRefs.length) payload.ref_audios = refAudioRefs;
      const charName = storyContext?.character?.name || currentCharacterName();
      const data = await post("/jobs", {
        ...payload,
        idempotencyKey: draftKey,
        ...(charName ? { characterName: charName } : {})
      });
      updateJob(data, payload, charName);
      if (data.job.status === "done" && status?.r2Enabled) {
        void request("/jobs/" + data.job.id).then((result) => {
          if (!localJobs.has(data.job.id) || jobActions.has(data.job.id)) return;
          updateJob(result, null, charName);
          renderLibrary();
        }).catch(() => {});
      }
      resetDraftKey();
      renderLibrary();
      if (dialog.open) selectTab("library");
      showNotice("任务已提交，正在后台生成。");
      schedulePoll(2500);
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      submitting = false;
      renderComposer();
    }
  });

  function populateComposer(text, refs, preset, source, { context = null, avatar = null, userAvatar = null, excerpt = "", keepReferences = false } = {}) {
    openDrawer("compose", source);
    if (submitting) {
      showNotice("请等待当前任务提交完成。");
      return;
    }
    stopCompilation();
    closeGallery();
    removeReferences();
    clearExtraMedia();
    if (preset && presetChoices.some((item) => item.name === preset)) presetInput.value = preset;
    preferredPreset = preset || presetInput.value;
    prompt.value = text || "";
    promptEdited();
    storyContext = context;
    lockedExcerpt = excerpt || "";
    optionalAvatar = avatar;
    optionalUserAvatar = userAvatar;
    includePrev.checked = false;
    focusNote.value = "";
    const limit = referenceLimit();
    references = keepReferences ? refs : refs.slice(0, limit);
    renderComposer();
    if (!keepReferences && refs.length > limit) showNotice("已添加至当前预设的图片上限。");
  }

  function recompose(job, source) {
    const refs = (job.input?.images || []).map((uploaded) => ({ uploaded, role: "构图插图", label: "构图插图" }));
    populateComposer(job.input?.prompt ?? job.prompt, refs, job.input?.preset || job.preset, source);
  }

  function waitForVideo(video, event, timeoutMs = 15_000) {
    if (video.error) return Promise.reject(new Error("无法读取视频画面。"));
    return new Promise((resolve, reject) => {
      const controller = new AbortController();
      const timer = setTimeout(() => {
        controller.abort();
        reject(new Error("读取视频画面超时，请稍后重试。"));
      }, timeoutMs);
      video.addEventListener(event, () => { clearTimeout(timer); controller.abort(); resolve(); }, { signal: controller.signal });
      video.addEventListener("error", () => {
        clearTimeout(timer);
        controller.abort();
        reject(new Error("无法读取视频画面。"));
      }, { signal: controller.signal });
    });
  }

  async function captureVideoFrame(card, job, button) {
    const video = card.querySelector("video");
    button.disabled = true;
    try {
      if (!video.paused) video.pause();
      video.preload = "auto";
      if (!video.hasAttribute("src")) video.src = video.dataset.src;
      if (video.readyState < 2) await waitForVideo(video, "loadeddata");
      if (video.currentTime <= 0.05 && Number.isFinite(video.duration) && video.duration > 0.25) {
        const seeked = waitForVideo(video, "seeked");
        video.currentTime = Math.max(0, video.duration - 0.15);
        await seeked;
      }
      if (!video.videoWidth || !video.videoHeight) throw new Error("无法截取视频画面。");
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d").drawImage(video, 0, 0);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
      if (!blob) throw new Error("无法截取视频画面。");
      const name = "frame-" + job.id + ".jpg";
      const file = typeof File === "function" ? new File([blob], name, { type: blob.type }) : Object.assign(blob, { name });
      if (isSiteLocked()) return;
      if (submitting) { showNotice("请等待当前任务提交完成。"); return; }
      const objectUrl = URL.createObjectURL(file);
      const context = job.characterName ? { character: { name: job.characterName } } : null;
      populateComposer("@图片1 承接上一幕画面，", [{ file, url: objectUrl, objectUrl, name, role: "构图插图", label: "构图插图" }],
        job.preset, button, { context, keepReferences: true });
      showNotice("已截取视频画面作为 @图片1，可继续编写下一幕剧情。");
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      button.disabled = false;
    }
  }

  function removeJob(id) {
    if (libraryRequest) libraryDeletes.add(id);
    localJobs.delete(id);
    libraryJobs.delete(id);
    saveChecks.delete(id);
    batchIds.delete(id);
    pendingUpscales.delete(id);
  }

  function renderBatchBar() {
    $("#lib-batch-bar").hidden = !batchMode;
    $("#lib-batch-toggle").disabled = batchMode;
    $("#lib-batch-count").textContent = "已选 " + batchIds.size + " 条";
    $("#lib-batch-all").disabled = batchDeleting || !$("#jobs input[type=checkbox]:enabled");
    $("#lib-batch-delete").disabled = batchDeleting || !batchIds.size;
    $("#lib-batch-cancel").disabled = batchDeleting;
  }

  $("#lib-batch-toggle").addEventListener("click", () => { batchMode = true; renderLibrary(); });
  $("#lib-batch-cancel").addEventListener("click", () => {
    batchMode = false;
    batchIds.clear();
    renderLibrary();
  });
  $("#lib-batch-all").addEventListener("click", () => {
    for (const checkbox of ui.querySelectorAll("#jobs input[type=checkbox]:enabled")) {
      checkbox.checked = true;
      batchIds.add(Number(checkbox.closest(".job").dataset.jobId));
    }
    renderBatchBar();
  });
  $("#lib-batch-delete").addEventListener("click", async () => {
    if (batchDeleting) return;
    const ids = [...batchIds].filter((id) => !jobActions.has(id));
    if (!ids.length || !confirm("删除选中的 " + ids.length + " 条任务及成片？")) return;
    batchDeleting = true;
    for (const id of ids) jobActions.add(id);
    renderLibrary();
    showNotice("正在删除选中的任务…");
    let deletedCount = 0;
    const failed = [];
    for (let i = 0; i < ids.length; i += 12) {
      const chunk = ids.slice(i, i + 12);
      try {
        const data = await post("/jobs/batch-delete", { ids: chunk });
        for (const id of data.deleted) removeJob(id);
        deletedCount += data.deleted.length;
        failed.push(...data.failed);
      } catch (error) {
        failed.push(...chunk.map((id) => ({ id, error: error.message })));
      }
    }
    for (const id of ids) jobActions.delete(id);
    writeHistory();
    batchIds.clear();
    batchDeleting = false;
    batchMode = false;
    renderLibrary();
    schedulePoll();
    await refreshLibrary(true);
    showNotice("已删除 " + deletedCount + " 条。" + (failed.length ? " " + failed.length + " 条删除失败：" + failed[0].error : ""), Boolean(failed.length));
  });

  async function runJobAction(job, action) {
    if (jobActions.has(job.id)) return;
    if (action === "delete" && !confirm("删除这条任务及已保存的成片？")) return;
    jobActions.add(job.id);
    showNotice("");
    renderLibrary();
    try {
      if (action === "delete") {
        await request("/jobs/" + job.id, { method: "DELETE" });
        removeJob(job.id);
        writeHistory();
        showNotice("已删除。");
      } else if (action === "upscale") {
        const up = findUpscalePreset();
        if (!up) throw new Error("当前没有可用的超分预设。");
        let pending = pendingUpscales.get(job.id);
        if (!pending || pending.preset !== up.name) {
          pending = { preset: up.name, key: crypto.randomUUID(), video: null };
          pendingUpscales.set(job.id, pending);
        }
        if (!pending.video) {
          showNotice("正在上传成片以进行超分…");
          const response = await fetch(mediaPath(job.id) + "?kind=video");
          if (!response.ok) throw new Error("无法读取成片（HTTP " + response.status + "）");
          const file = await readBoundedBlob(response, MAX_BYTES.video, "超分视频最大为 64 MB。", "video/mp4");
          pending.video = await uploadAsset({ file, name: "video-" + job.id + ".mp4" }, "video");
        }
        const payload = { preset: up.name, video: pending.video, prompt: job.prompt, characterName: job.characterName };
        try {
          const created = await post("/jobs", { ...payload, idempotencyKey: pending.key });
          pendingUpscales.delete(job.id);
          updateJob(created, payload, job.characterName);
          showNotice("超分任务已提交，正在后台生成。");
        } catch (error) {
          // 明确的 4xx 业务拒绝时释放缓存（如上传引用失效），网络/5xx/408/429 保留原引用与幂等键防重扣。
          if (error?.status >= 400 && error.status < 500 && error.status !== 408 && error.status !== 429) {
            pendingUpscales.delete(job.id);
          }
          throw error;
        }
      } else {
        const body = action === "persist" && job.characterName ? { characterName: job.characterName } : {};
        const data = await post("/jobs/" + job.id + "/" + action, body);
        updateJob(data, null, job.characterName);
        showNotice(action === "persist" ? "已保存到 R2。" : "已取消该任务。");
      }
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      jobActions.delete(job.id);
      renderLibrary();
      schedulePoll();
    }
  }

  function jobCard(job) {
    const card = element("article", "job");
    card.dataset.jobId = job.id;
    const heading = element("div", "job-heading");
    const meta = element("div", "job-meta");
    const name = allPresets.find((item) => item.name === job.preset)?.label || job.preset || "视频任务";
    if (batchMode) {
      const checkbox = element("input");
      checkbox.type = "checkbox";
      checkbox.disabled = batchDeleting || jobActions.has(job.id);
      checkbox.setAttribute("aria-label", "选择任务 " + job.id);
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) batchIds.add(job.id);
        else batchIds.delete(job.id);
        renderBatchBar();
      });
      meta.append(checkbox);
    }
    meta.append(element("h3", "", name));
    if (job.characterName) meta.append(element("span", "char-tag", job.characterName));
    const labels = { pending: "排队中", running: "生成中", done: "已完成", failed: "失败", cancelled: "已取消", expired: "已过期" };
    const stateText = job.persisted ? "已存 R2" : labels[job.status] || "状态未知";
    const stateClass = job.status === "failed" ? "state error" : (job.persisted || job.status === "done") ? "state ok" : "state";
    heading.append(meta, element("span", stateClass, stateText));
    card.append(heading);
    if (job.prompt) card.append(element("p", "job-prompt", job.prompt));
    if (job.progress && active(job)) card.append(element("p", "hint", job.progress));
    if (job.error && job.status === "failed") card.append(element("p", "error-text", job.error));
    if (job.hasVideo) {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.dataset.src = mediaPath(job.id) + "?kind=video";
      if (job.hasPoster) video.dataset.poster = mediaPath(job.id) + "?kind=poster";
      video.addEventListener("error", async () => {
        const previous = localJobs.get(job.id);
        if (!status?.authenticated || jobActions.has(job.id) || !video.isConnected) return;
        try {
          const result = await request("/jobs/" + job.id);
          if (localJobs.get(job.id) === previous && !jobActions.has(job.id)) updateJob(result);
        } catch (error) {
          if (error.status === 404 && localJobs.get(job.id) === previous && !jobActions.has(job.id)) {
            libraryJobs.delete(job.id);
            localJobs.set(job.id, { ...job, status: "expired", hasVideo: false, persisted: false });
            writeHistory();
          }
        }
        renderLibrary();
      }, { once: true });
      card.append(video);
    }
    const actions = element("div", "row");
    const actionButton = (label, cls, action) => {
      const button = element("button", "btn sm " + cls, label);
      button.type = "button";
      button.disabled = jobActions.has(job.id);
      button.addEventListener("click", () => action(button));
      actions.append(button);
    };
    if (job.hasVideo) {
      const link = element("a", "btn sm", "下载");
      link.href = mediaPath(job.id) + "?kind=video&download=1";
      link.download = "";
      actions.append(link);
      if (status?.r2Enabled && !job.persisted) actionButton("存到 R2", "soft", () => runJobAction(job, "persist"));
    }
    if (job.status === "done" && job.hasVideo) {
      actionButton("截帧续拍", "", (button) => captureVideoFrame(card, job, button));
      if (findUpscalePreset()) actionButton("超分", "", () => runJobAction(job, "upscale"));
    }
    if (active(job)) actionButton("取消", "danger", () => runJobAction(job, "cancel"));
    actionButton("再来一条", "", (button) => recompose(job, button));
    actionButton("删除", "danger", () => runJobAction(job, "delete"));
    card.append(actions);
    return card;
  }

  function renderLibrary() {
    if (!host.isConnected) return;
    renderLibraryFilters();
    const entries = new Map();
    const query = libraryQuery.toLowerCase();
    const matchesQuery = (job) => !query || [job.prompt, job.characterName].some((value) => String(value || "").toLowerCase().includes(query));
    for (const [id, job] of localJobs) {
      if ((!libraryFilterChar || active(job) || job.characterName === libraryFilterChar) && matchesQuery(job)) entries.set(id, job);
    }
    for (const [id, shared] of libraryJobs) {
      if ((!libraryFilterChar || shared.characterName === libraryFilterChar) && matchesQuery(shared)) {
        entries.set(id, { ...entries.get(id), ...shared });
      }
    }
    const running = Array.from(localJobs.values()).filter(active).length;
    tabBadge.textContent = String(running);
    tabBadge.hidden = !running;
    if (typeof window.RPH_H3_SET_BADGE === "function") window.RPH_H3_SET_BADGE(running);
    else {
      for (const el of document.querySelectorAll(".magic-h3-badge")) {
        el.textContent = running > 0 ? String(running) : "";
        el.hidden = running <= 0;
      }
    }

    const emptyEl = $("#empty");
    emptyEl.hidden = entries.size > 0;
    if (!entries.size && libraryFilterChar && libraryHasMore) {
      emptyEl.textContent = "最近一批归档中暂无「" + libraryFilterChar + "」的成片，可点下方继续扫描更早记录。";
    } else if (!entries.size && libraryQuery) {
      emptyEl.textContent = libraryHasMore ? "暂无匹配结果，可点下方继续扫描更早记录。" : "未找到匹配的任务或成片。";
    } else {
      emptyEl.textContent = "这里会显示进行中的任务和已保存的成片。";
    }
    loadMoreBtn.textContent = libraryFilterChar ? "继续查找该角色更早成片" : libraryQuery ? "继续搜索更早成片" : "加载更多成片";
    loadMoreBtn.hidden = !libraryHasMore;

    const container = $("#jobs");
    for (const [id, item] of rendered) {
      if (!entries.has(id)) {
        batchIds.delete(id);
        const video = item.node.querySelector("video");
        if (video) videoObserver.unobserve(video);
        item.node.remove();
        rendered.delete(id);
      }
    }
    let position = container.firstChild;
    const sorted = Array.from(entries.values()).sort((a, b) => {
      if (active(a) !== active(b)) return active(a) ? -1 : 1;
      return b.id - a.id;
    });
    for (const job of sorted) {
      const label = allPresets.find((item) => item.name === job.preset)?.label;
      const key = JSON.stringify([job, label, jobActions.has(job.id), status?.r2Enabled, findUpscalePreset()?.name, batchMode, batchDeleting]);
      let item = rendered.get(job.id);
      if (!item || item.key !== key) {
        const node = jobCard(job);
        if (item) {
          if (position === item.node) position = node;
          const playing = item.node.querySelector("video");
          const replacement = node.querySelector("video");
          if (playing) {
            if (replacement && playing.dataset.poster === replacement.dataset.poster) replacement.replaceWith(playing);
            else videoObserver.unobserve(playing);
          }
          item.node.replaceWith(node);
        }
        item = { key, node };
        rendered.set(job.id, item);
      }
      const checkbox = item.node.querySelector("input[type=checkbox]");
      if (checkbox) checkbox.checked = batchIds.has(job.id);
      if (item.node !== position) container.insertBefore(item.node, position);
      position = item.node.nextSibling;
    }
    renderBatchBar();
    if (dialog.open && selectedTab === "library" && status?.authenticated) {
      for (const video of container.querySelectorAll("video:not([src])")) {
        videoObserver.observe(video);
      }
    }
  }

  // ---- RP-Hub 剧情抓取、DOM 原生注入、h3video### 卡片水合与划词拍片 ----

  function normalizeImageUrl(source, role) {
    if (!source) return null;
    try {
      const url = new URL(source, location.href);
      return url.protocol === "data:" || url.protocol === "blob:" || url.protocol === "https:" || url.origin === location.origin
        ? { url: url.href, role, label: role }
        : null;
    } catch { return null; }
  }

  function imageRef(image, role) {
    return normalizeImageUrl(image?.currentSrc || image?.getAttribute?.("src"), role);
  }

  function messageScope(source) {
    const a = getAnchors();
    const shell = source.closest(a.msgShell);
    if (shell) return shell;
    let scope = null;
    for (let node = source.parentElement; node && node !== document.body; node = node.parentElement) {
      const bars = node.querySelectorAll(a.msgBar).length;
      if (bars > 1) break;
      if (bars === 1) scope = node;
    }
    return scope;
  }

  function domStoryText(scope) {
    const a = getAnchors();
    const raw = Array.from(scope.querySelectorAll(a.msgBody))
      .filter((node) => !node.closest(a.msgThinking))
      .map((node) => {
        const copy = node.cloneNode(true);
        for (const junk of copy.querySelectorAll(a.msgThinking + ", .magic-h3-inline-card, .generated-image-card, [data-rph-h3-btn], details")) junk.remove();
        return (copy.innerText || copy.textContent || "").trim();
      })
      .filter(Boolean).join("\n\n");
    return cleanRpText(raw);
  }

  function domPreceding(scope) {
    const a = getAnchors();
    const items = [];
    const row = scope.closest(a.row);
    for (const start of row && row !== scope ? [scope, row] : [scope]) {
      for (let prev = start.previousElementSibling; prev && items.length < 2; prev = prev.previousElementSibling) {
        const shell = prev.matches(a.msgShell) ? prev : prev.querySelector(a.msgShell);
        if (!shell) continue;
        const text = domStoryText(shell.querySelector(a.msgBubble) || shell).replace(/\s+/g, " ").slice(0, 420).trimEnd();
        if (text) {
          const isSelf = Boolean(shell.querySelector(".msg-bubble--self"));
          items.unshift({ role: isSelf ? "user" : "assistant", speaker: isSelf ? "用户" : (currentCharacterName() || "角色"), text });
        }
      }
    }
    return items;
  }

  function messageInputs(source) {
    const a = getAnchors();
    const scope = messageScope(source);
    if (!scope) return { context: null, refs: [], avatar: null, userAvatar: null };
    const content = scope.querySelector(a.msgBubble) || scope;
    const refs = new Map();
    for (const image of content.querySelectorAll(".generated-image-card img, .has-user-images img, " + a.msgBody + " img")) {
      if (image.closest(a.msgThinking)) continue;
      const role = image.closest(".generated-image-card") ? "构图插图" : "场景环境";
      const ref = imageRef(image, role);
      if (ref && (!refs.has(ref.url) || role === "构图插图")) refs.set(ref.url, ref);
    }

    const domAvatar = Array.from(scope.querySelectorAll("img" + a.msgAvatar + ", " + a.msgAvatar + " img"))
      .filter((img) => !img.closest(a.msgThinking))
      .map((img) => imageRef(img, "人物外观")).find(Boolean) || null;

    const row = scope.closest(a.row);
    const msgIdx = row ? Number(row.dataset.chatIndex) : NaN;
    let vueScene = null;
    try {
      const api = typeof RPHubExternal !== "undefined" ? RPHubExternal?.h3Context : null;
      if (api) vueScene = Number.isInteger(msgIdx) ? api.scene(msgIdx) : { character: api.character(), user: api.user(), current: null, preceding: [] };
    } catch {}

    const charAvatar = domAvatar || (vueScene?.character?.avatar ? normalizeImageUrl(vueScene.character.avatar, "人物外观") : null);
    const userAvatar = vueScene?.user?.avatar ? normalizeImageUrl(vueScene.user.avatar, "人物外观") : null;

    const domIsSelf = Boolean(scope.querySelector(".msg-bubble--self"));
    const currentIsSelf = vueScene?.current ? Boolean(vueScene.current.isSelf) : domIsSelf;
    const text = vueScene?.current?.content ? cleanRpText(vueScene.current.content) : domStoryText(content);
    const preceding = vueScene?.preceding?.length
      ? vueScene.preceding.map((m) => ({ role: m.role, speaker: m.speaker, text: cleanRpText(m.content).slice(0, 420) })).filter((m) => m.text)
      : domPreceding(scope);
    const lastPrev = preceding.at(-1);
    const prevUserTurn = (!currentIsSelf && lastPrev?.role === "user") ? lastPrev : null;

    return {
      context: {
        text,
        speaker: vueScene?.current?.speaker || (currentIsSelf ? "用户" : (currentCharacterName() || "角色")),
        character: vueScene?.character || null,
        user: vueScene?.user || null,
        preceding,
        prevUserTurn
      },
      refs: Array.from(refs.values()),
      avatar: charAvatar,
      userAvatar
    };
  }

  function syncImgButtonVisibility(card, button) {
    const img = card.querySelector("img");
    const hasSrc = Boolean(img && (img.currentSrc || img.getAttribute("src")));
    const broken = Boolean(img && img.dataset?.rphH3Broken === "1");
    const busy = card.classList.contains("is-generating") || card.classList.contains("is-rerolling");
    button.hidden = !hasSrc || broken || busy;
  }

  function injectMsgOrImgButton(target) {
    const a = getAnchors();
    if (target.closest(a.msgThinking)) return;
    const kind = target.matches(a.msgBar) ? "msg" : "img";
    if (Array.from(target.children).some((child) => child.getAttribute("data-rph-h3-btn") === kind)) {
      if (kind === "img") {
        const existing = target.querySelector(':scope > [data-rph-h3-btn="img"]');
        if (existing) syncImgButtonVisibility(target, existing);
      }
      return;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-rph-h3-btn", kind);
    if (kind === "msg") {
      button.className = "message-action-button magic-h3-msg-btn";
      button.title = "用这条剧情生成 H3 视频";
      button.setAttribute("aria-label", "用这条消息生成 H3 视频");
      button.innerHTML = FILM_ICON_SVG;
    } else {
      button.className = "magic-h3-img-btn";
      button.title = "用这张插图生成 H3 视频";
      button.setAttribute("aria-label", "用这张图生成 H3 视频");
      button.innerHTML = FILM_ICON_SVG + "<span>动起来</span>";
      syncImgButtonVisibility(target, button);
      const img = target.querySelector("img");
      if (img) {
        img.addEventListener("load", () => {
          delete img.dataset.rphH3Broken;
          syncImgButtonVisibility(target, button);
        });
        img.addEventListener("error", () => {
          img.dataset.rphH3Broken = "1";
          syncImgButtonVisibility(target, button);
        });
      }
    }
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (isSiteLocked()) return;
      if (kind === "msg") {
        const { context, refs, avatar, userAvatar } = messageInputs(target);
        populateComposer(context?.text || "", refs.length || !avatar ? refs : [{ ...avatar }], "", button, {
          context,
          avatar,
          userAvatar
        });
      } else {
        const image = target.querySelector("img");
        const ref = image && imageRef(image, "构图插图");
        const info = messageInputs(target);
        if (ref) {
          populateComposer("@图片1 ", [ref], "", button, {
            context: info.context,
            avatar: info.avatar,
            userAvatar: info.userAvatar
          });
        } else {
          openDrawer("compose", button);
          showNotice("这张图片尚未加载完成，请稍后再试。", true);
        }
      }
    });
    target.append(button);
  }

  function createInlineStoryboardCard(promptText) {
    const card = document.createElement("div");
    card.className = "magic-h3-inline-card";
    card.setAttribute("data-rph-h3-card", "1");
    const head = element("div", "magic-h3-inline-head");
    const title = element("span", "magic-h3-inline-title");
    title.innerHTML = FILM_ICON_SVG + "<span>本幕高光分镜</span>";
    head.append(title, element("span", "magic-h3-inline-meta", "H3 视频"));
    const preview = element("p", "magic-h3-inline-text", promptText);
    const actions = element("div", "magic-h3-inline-actions");
    const openBtn = element("button", "magic-h3-inline-btn is-primary", "打开工作台确认");
    openBtn.type = "button";
    openBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (isSiteLocked()) return;
      const { context, refs, avatar, userAvatar } = messageInputs(card);
      const autoRefs = refs.length ? refs : (avatar ? [{ ...avatar }] : []);
      populateComposer(promptText, autoRefs, "", openBtn, {
        context,
        avatar,
        userAvatar
      });
      showNotice("已带入本幕高光分镜与参考图，确认无误即可点「生成视频」。");
    });
    actions.append(openBtn);
    if (promptText.length > 90) {
      const toggleBtn = element("button", "magic-h3-inline-btn", "展开全文");
      toggleBtn.type = "button";
      toggleBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const expanded = card.classList.toggle("is-expanded");
        toggleBtn.textContent = expanded ? "收起" : "展开全文";
      });
      actions.append(toggleBtn);
    }
    card.append(head, preview, actions);
    return card;
  }

  function hydrateInlineStoryboardCards(root) {
    const a = getAnchors();
    const bodies = root.matches?.(a.msgBody) ? [root] : Array.from(root.querySelectorAll?.(a.msgBody) || []);
    const skipSel = "code, pre, .magic-h3-inline-card, .generated-image-card, " + a.msgThinking;
    const blockSel = "p, li, blockquote, td, th, dd, dt, div";
    for (const body of bodies) {
      if (body.closest(a.msgThinking) || !body.textContent?.includes("h3video###")) continue;
      const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
      const groups = new Map();
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue) continue;
        const parent = node.parentElement;
        if (!parent || parent.closest(skipSel)) continue;
        const container = parent.closest(blockSel);
        const key = container && body.contains(container) ? container : body;
        let list = groups.get(key);
        if (!list) { list = []; groups.set(key, list); }
        list.push(node);
      }
      for (const textNodes of groups.values()) {
        const segments = [];
        let combined = "";
        for (const textNode of textNodes) {
          const start = combined.length;
          combined += textNode.nodeValue;
          segments.push({ node: textNode, start, end: combined.length });
        }
        if (!combined.includes("h3video###")) continue;
        h3TagRe.lastIndex = 0;
        const found = [];
        let m;
        while ((m = h3TagRe.exec(combined))) {
          const promptText = m[1].trim();
          if (promptText) found.push({ start: m.index, end: m.index + m[0].length, promptText });
        }
        if (!found.length) continue;
        const locate = (offset, isEnd) => {
          for (const seg of segments) {
            if (isEnd ? (offset > seg.start && offset <= seg.end) : (offset >= seg.start && offset < seg.end)) {
              return { node: seg.node, offset: offset - seg.start };
            }
          }
          const lastSeg = segments.at(-1);
          return { node: lastSeg.node, offset: lastSeg.end - lastSeg.start };
        };
        for (let i = found.length - 1; i >= 0; i--) {
          const item = found[i];
          const from = locate(item.start, false);
          const to = locate(item.end, true);
          if (!from.node.isConnected || !to.node.isConnected) continue;
          const range = document.createRange();
          range.setStart(from.node, from.offset);
          range.setEnd(to.node, to.offset);
          range.deleteContents();
          range.insertNode(createInlineStoryboardCard(item.promptText));
        }
      }
    }
  }

  function closeStandaloneNav() {
    try {
      const vue = readLiveStandaloneVue();
      if (typeof vue?.closeNavigation === "function") { vue.closeNavigation(); return; }
    } catch {}
    const backdrop = document.querySelector(".app-navigation-backdrop, .app-navigation-close");
    if (typeof backdrop?.click === "function") backdrop.click();
  }

  // Fallback nav installer when rp-hub-v2.js adapter isn't mounted (e.g. standalone Worker or adapter failure).
  function ensureFallbackNav() {
    if (typeof RPHubExternal !== "undefined" && RPHubExternal?.h3Context) return;
    const running = Array.from(localJobs.values()).filter(active).length;
    const grids = document.querySelectorAll(".app-navigation-grid");
    for (const grid of grids) {
      let badgeEl = grid.querySelector(".magic-h3-nav .magic-h3-badge");
      if (!grid.querySelector(".magic-h3-nav")) {
        const items = [...grid.querySelectorAll(".app-navigation-item")];
        const settingsBtn = items.find((el) => (el.textContent || "").includes("设置"));
        if (!settingsBtn) continue;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "app-navigation-item magic-h3-nav";
        btn.title = "H3 视频";
        btn.setAttribute("aria-label", "H3 视频");
        btn.innerHTML = '<span class="app-navigation-icon">' + FILM_ICON_SVG + '</span><span>H3 视频</span><span class="magic-h3-badge" hidden></span>';
        btn.addEventListener("click", () => {
          closeStandaloneNav();
          openDrawer("compose", btn);
        });
        grid.insertBefore(btn, settingsBtn);
        badgeEl = btn.querySelector(".magic-h3-badge");
      }
      if (badgeEl) {
        badgeEl.textContent = running > 0 ? String(running) : "";
        badgeEl.hidden = running <= 0;
      }
    }
  }
  document.addEventListener("click", (event) => {
    if (!event.target?.closest?.(".app-nav-trigger")) return;
    requestAnimationFrame(ensureFallbackNav);
    setTimeout(ensureFallbackNav, 220);
  }, true);

  // 划词拍这段（Highlight-to-Film）
  let selectionPill = null;
  let selectionData = null;
  let hideSelTimer = null;
  let pillPointerActive = false;

  function hideSelectionPill() {
    clearTimeout(hideSelTimer);
    hideSelTimer = null;
    pillPointerActive = false;
    if (selectionPill) selectionPill.hidden = true;
    selectionData = null;
  }

  function ensureSelectionPill() {
    if (selectionPill) return selectionPill;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "magic-h3-selection-pill";
    btn.hidden = true;
    btn.innerHTML = FILM_ICON_SVG + "<span>拍这段</span>";
    const holdSelection = (e) => {
      e.preventDefault();
      pillPointerActive = true;
      clearTimeout(hideSelTimer);
    };
    btn.addEventListener("mousedown", holdSelection);
    btn.addEventListener("pointerdown", holdSelection);
    btn.addEventListener("touchstart", holdSelection, { passive: false });
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const snapshot = selectionData;
      hideSelectionPill();
      if (!snapshot || isSiteLocked()) return;
      const { text, anchorEl } = snapshot;
      try { window.getSelection?.()?.removeAllRanges?.(); } catch {}
      const { context, refs, avatar, userAvatar } = messageInputs(anchorEl);
      const autoRefs = refs.length ? refs : (avatar ? [{ ...avatar }] : []);
      populateComposer(text, autoRefs, "", anchorEl, {
        context,
        avatar,
        userAvatar,
        excerpt: text
      });
      showNotice("已锁定划选剧情片段，可直接点「AI 生成分镜」精准拍这一幕。");
    });
    document.body.append(btn);
    selectionPill = btn;
    return btn;
  }

  function extractCleanRangeText(range, anchors) {
    const box = document.createElement("div");
    box.append(range.cloneContents());
    for (const junk of box.querySelectorAll(anchors.msgThinking + ", .magic-h3-inline-card, .generated-image-card, [data-rph-h3-btn], details")) {
      junk.remove();
    }
    return cleanRpText(box.textContent || "");
  }

  function checkSelection() {
    if (dialog.open || isSiteLocked()) { hideSelectionPill(); return; }
    const sel = window.getSelection?.();
    if (!sel || sel.isCollapsed || !sel.rangeCount) { hideSelectionPill(); return; }
    const range = sel.getRangeAt(0);
    const common = range.commonAncestorContainer;
    const el = common.nodeType === 1 ? common : common.parentElement;
    const a = getAnchors();
    if (!el || !el.closest(a.msgBody) || el.closest(a.msgThinking) || el.closest(".magic-h3-inline-card")) {
      hideSelectionPill();
      return;
    }
    const rawText = extractCleanRangeText(range, a);
    if (rawText.length < 6 || rawText.length > 1200) { hideSelectionPill(); return; }
    const rect = range.getBoundingClientRect();
    if (!rect || (!rect.width && !rect.height)) { hideSelectionPill(); return; }
    clearTimeout(hideSelTimer);
    pillPointerActive = false;
    const pill = ensureSelectionPill();
    selectionData = { text: rawText, anchorEl: el };
    const cx = Math.min(window.innerWidth - 64, Math.max(64, rect.left + rect.width / 2));
    const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
    const placeBelow = coarse && rect.bottom + 52 < window.innerHeight;
    if (placeBelow) {
      pill.style.transform = "translate(-50%, 0)";
      pill.style.top = Math.min(window.innerHeight - 44, rect.bottom + 10) + "px";
    } else {
      pill.style.transform = "translate(-50%, -100%)";
      pill.style.top = Math.max(46, rect.top - 8) + "px";
    }
    pill.style.left = cx + "px";
    pill.hidden = false;
  }

  let selTimer = null;
  const scheduleSelectionCheck = () => {
    clearTimeout(selTimer);
    selTimer = setTimeout(checkSelection, 90);
  };
  document.addEventListener("mouseup", scheduleSelectionCheck);
  document.addEventListener("touchend", scheduleSelectionCheck);
  document.addEventListener("selectionchange", () => {
    const sel = window.getSelection?.();
    if (!sel || sel.isCollapsed) {
      if (pillPointerActive) return;
      clearTimeout(hideSelTimer);
      hideSelTimer = setTimeout(() => {
        if (!pillPointerActive) hideSelectionPill();
      }, 160);
    }
  });
  window.addEventListener("scroll", hideSelectionPill, true);

  function scanDom(node) {
    if (!(node instanceof Element)) return;
    const a = getAnchors();
    const sel = a.msgBar + ", " + a.card;
    if (node.matches(sel)) injectMsgOrImgButton(node);
    for (const target of node.querySelectorAll(sel)) injectMsgOrImgButton(target);
    hydrateInlineStoryboardCards(node);
    ensureFallbackNav();
  }

  scanDom(document.body);
  new MutationObserver((records) => {
    if (!host.isConnected || !document?.documentElement) return;
    const a = getAnchors();
    const sel = a.msgBar + ", " + a.card;
    const bodiesToHydrate = new Set();
    let lockSeen = false;
    for (const record of records) {
      if (record.type === "attributes" && record.target instanceof Element) {
        if (record.target.classList.contains("rp-sync-lock")) lockSeen = true;
        if (record.target.matches(sel)) injectMsgOrImgButton(record.target);
        else if (record.attributeName === "src") {
          delete record.target.dataset?.rphH3Broken;
          const imgCard = record.target.closest?.(a.card);
          if (imgCard) injectMsgOrImgButton(imgCard);
        }
        continue;
      }
      let addedRelevant = false;
      for (const node of record.addedNodes) {
        if (node instanceof Element) {
          if (node.classList.contains("rp-sync-lock") || node.querySelector?.(".rp-sync-lock")) lockSeen = true;
          if (!node.hasAttribute("data-rph-h3-btn") && !node.hasAttribute("data-rph-h3-card") && node !== selectionPill) {
            addedRelevant = true;
            scanDom(node);
          }
        } else if (node.nodeType === Node.TEXT_NODE && node.nodeValue?.includes("h3video###")) {
          addedRelevant = true;
        }
      }
      if (addedRelevant && record.target instanceof Element) {
        const msgBody = record.target.closest?.(a.msgBody);
        if (msgBody && !msgBody.closest(a.msgThinking) && !msgBody.closest(".magic-h3-inline-card") &&
            msgBody.textContent?.includes("h3video###")) {
          bodiesToHydrate.add(msgBody);
        }
      }
    }
    for (const body of bodiesToHydrate) hydrateInlineStoryboardCards(body);
    if (lockSeen && isSiteLocked()) {
      hideSelectionPill();
      dismissToast();
      if (dialog.open) dialog.close();
    } else if ((pendingGalleryHandoff || reopenHandoffAfterLock) && !isSiteLocked()) {
      if (pendingGalleryHandoff) consumeGalleryHandoff();
      else {
        reopenHandoffAfterLock = false;
        openDrawer("compose");
      }
    }
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "src"] });

  function parseGalleryHandoff() {
    const url = new URL(location.href);
    const hashParams = new URLSearchParams(url.hash.startsWith("#") ? url.hash.slice(1) : "");
    const fromHash = hashParams.has("h3Image");
    const params = fromHash ? hashParams : url.searchParams;
    const imageKey = params.get("h3Image");
    if (!imageKey?.startsWith("rp-images/characters/")) return null;
    const name = params.get("h3Char") || "";
    params.delete("h3Image");
    params.delete("h3Char");
    if (fromHash) {
      const rest = params.toString();
      url.hash = rest ? "#" + rest : "";
    }
    return { imageKey, name, cleanUrl: url };
  }

  function consumeGalleryHandoff() {
    if (!pendingGalleryHandoff || isSiteLocked()) return;
    const { imageKey, name, cleanUrl } = pendingGalleryHandoff;
    pendingGalleryHandoff = null;
    reopenHandoffAfterLock = true;
    window.history.replaceState(window.history.state, "", cleanUrl);
    populateComposer("@图片1 ", [galleryReference(imageKey)], null, null, {
      context: name ? { character: { name } } : null,
      keepReferences: true
    });
  }

  dialog.addEventListener("close", () => {
    if (!isSiteLocked()) reopenHandoffAfterLock = false;
  });
  window.addEventListener("hashchange", () => {
    const next = parseGalleryHandoff();
    if (next) {
      pendingGalleryHandoff = next;
      consumeGalleryHandoff();
    }
  });

  loadPrefs();
  loadCachedPresets();
  loadHistory();
  renderComposer();
  renderLibrary();
  pendingGalleryHandoff = parseGalleryHandoff();
  consumeGalleryHandoff();
  void refreshStatus();
})();
