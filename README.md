# RP Hub 魔改版（+ H3 视频）

[![License: CC BY-NC 4.0](https://img.shields.io/badge/License-CC%20BY--NC%204.0-red.svg)](LICENSE) ![NonCommercial](https://img.shields.io/badge/%E7%A6%81%E6%AD%A2%E5%95%86%E7%94%A8-NonCommercial%20Only-crimson)

> [!IMPORTANT]
> **【项目来源与非商用声明】**
> - **基座来源**：本仓库 Fork 并基于 **[cy-2-u/rp](https://github.com/cy-2-u/rp)**（提供云同步、R2 图片托管、图库、CDN 兜底与一键部署器）二次开发，在此基础上新增 H3 视频面板、R2 成片归档与对话模型分镜功能。
> - **原版前端来源**：本 Worker 反向代理的原版角色扮演前端来自 **[STA1N156/RP-Hub](https://github.com/STA1N156/RP-Hub)**，版权归原作者 **STA1N156** 所有。
> - **开源协议（严禁商用）**：本项目严格遵循 **[CC BY-NC 4.0（署名-非商业性使用 4.0 国际许可协议）](LICENSE)**。**必须署名，并明确禁止任何形式的商业化使用（包括收费服务、付费打包售卖、广告盈利等）。**

一个 Cloudflare Pages Worker 项目：反向代理 [RP-Hub](https://github.com/STA1N156/RP-Hub)（作者的酒馆类角色扮演前端），加入**云同步、R2 聊天图片托管、图片管理和 H3 视频**。

- **免服务器运维**：部署到 Cloudflare Pages 免费版即可，数据存在自己的 R2 桶里。
- **数据自主**：聊天记录、角色卡、生成图片全部保存在自己的 Cloudflare 账号。
- **不改动作者代码**：作者前端原样代理；适配作者变化的手段是更新**一个外部可执行脚本**（见下）。
- **CDN 兜底**：作者页引用的境外 CDN（jsdelivr/unpkg/tailwindcss）由 Worker 白名单代取并改写为同源路径，部分网络到 jsdelivr 的间歇性连接重置不再导致白屏。

维护者文档（适配脚本链、同步协议、测试与发布）见 [ARCHITECTURE.md](ARCHITECTURE.md)。

## 功能

### 云同步

- **上传到云端**：本机数据整体替换云端；数据按"源"组织、gzip 压缩后内容寻址上传，一次 HTTP 请求一片，未变化分片自动跳过（凭原始内容摘要，连压缩都不重复）。300MB 数据约 129 个分片。
- **后台预先准备**：差分、分片、gzip 在写入停止 8 秒后自动于后台完成（低占空比，手机不发热），点"上传"时几乎立即进入网络阶段。
- **无变化自动保存零请求**；小改动只重传受影响分片（通常 1~2 个请求完成一次同步）。
- **从云端恢复**：两遍语义（先全量校验再应用），已下载分片缓存在本地，中断重试不重复下载；恢复期间其他标签页冻结写入并显示遮罩。
- **自动保存**：1~1440 分钟间隔，仅前台计时；结果显示在面板徽标。
- **多标签页安全**：所有同步操作经浏览器 Web Locks 串行化。
- **安全边界**：整体替换语义，设计给单设备单人使用。

### 图片托管

- 聊天里的 AI 生成图片自动保存到自己的 R2，不再受图片站外链过期影响；聊天卡片恒显原图。
- **图片管理页**（`/image`）：按角色筛选、缩略图懒加载（按需回填）、查看原图、勾选删除、一键清空整个角色。
- **固定生图**：每条消息的生图参数按槽位持久化，刷新页面、切换画风后旧图仍能原样重放。
- **生图门控**：跟随作者的"自动生图"世界书开关；关闭后新消息不再生图，已有图片照常显示。
- **YNAI 中转**：生图密钥以 `YNAI-` 开头时自动走第三方中转；两个提供商共享同一内容寻址缓存，历史图片键稳定。

### H3 视频

从首页的「🎬 H3」、消息操作栏或插图的「动起来」打开视频抽屉。可带入剧情、参考图和角色头像，用 RP-Hub 已配置的当前模型或快速模型生成分镜，再提交给 H3。分镜请求从浏览器直连所选聊天 API。

生成完成后，成片和可用封面自动归档到现有 R2。H3 上游任务三天后过期，已归档的成片仍可在视频库播放和下载。也可在视频库手动保存、重跑或删除任务。

### 适配脚本链（对作者改版的应对方式）

作者前端变化时，**只需更新一个外部适配脚本**（可执行 JS，实现 `window.RPHubExternal` v2 契约），系统其余部分与接口契约保持不变：

```
1. 外部适配脚本   ← page/config.json 的 adapter.externalUrl（如 GitHub Raw）
2. 部署兜底脚本   ← page/adapter/rp-hub-v2.js（随部署发布，开箱即用）
3. R2 last-good   ← 最近一次验证通过脚本的副本（外部源故障时兜底）
→ 全部失败：主页保留变更追踪与 H3 视频入口，同步/图片显式报错
```

## 部署

### 前置要求

- 一个 Cloudflare 账号（免费版即可）。

### 一键部署（推荐）

打开[部署页](https://cy-2-u.github.io/rp/)，填入 Cloudflare API 令牌、站点密码和项目名，点「部署」：自动创建 Pages 项目与 R2 桶、绑定环境变量并发布站点。之后作者前端更新时，在部署页点「更新」即可把项目刷成仓库最新版（部署器会校验目标项目确为魔改版，避免误刷）。令牌仅在本次请求中使用，不存储不回显；需要哪些令牌权限见页面「创建令牌」一页的图文教程。

### 手动部署

1. 创建一个 R2 桶。
2. 创建 Pages 项目，构建输出目录设为 `page`，构建命令留空。
3. 上传 [`page/`](page/) 目录的全部部署文件（`_worker.js`、`_routes.json`、`_headers`、`config.json`、`gallery.html`、`core.js`、`client.js`、`sync.js`、`images.js`、`gallery.js`、`h3-video.js`、`adapter/rp-hub-v2.js`，共 12 个）。保留 `adapter/` 子目录结构，`adapter/rp-hub.js` 可留作旧版契约存档。也可推送到仓库让 Pages 自动部署。
4. 在项目设置里绑定 R2 桶为 `RP_SYNC_R2`。

### 访问密码（可选）

设置环境变量 `RP_SYNC_PASSWORD` 后，站点打开时先显示验证锁页：输一次密码即可，之后同步与图片管理共用。不设置则免密开放——**公网部署建议设置**。

### 启用 H3 视频

打开首页的「🎬 H3」面板，可以直接在顶部 **H3 卡密** 输入框粘贴卡密并点「保存」（保存在当前浏览器本地，同时自动复用到你的 `RP_SYNC_R2` 桶）；也可以在 Cloudflare Pages「设置 → 变量和机密」为 Production 配置加密变量 `H3_CARD_CODE` 实现全设备免填。H3 默认免口令直接可用。

如需给 H3 视频单独加访问口令，可额外配置 `H3_ACCESS_TOKEN`。需要切换 H3 上游时，可选用 `H3_BASE_URL` 覆盖下方的默认配置。

### 配置（page/config.json）

- `adapter.externalUrl`：外部适配脚本 URL，留空则使用部署兜底脚本。
- `image.ynai`：YNAI 中转端点（base/modelsPath/generatePath/defaultModel）。
- `video.h3.base` 设置 H3 上游地址，默认值为 `https://h3.coolhs.com`。

### 在线自检

- 首页导航里出现"同步"和"图片管理"，设置中出现"固定生图"。
- `GET /__rphub/adapter.json` 返回适配脚本链摘要：`{"ok":true,"origin":"external|bundled|last-good","sha256":"...","bytes":123}`；全部源失败时返回 503。
- 上传少量数据，在另一个浏览器（或隐身窗口）恢复一次，数据一致。
- 启用 H3 后访问 `GET /__h3/api/status`，确认 `cardConfigured` 和 `r2Enabled` 均为 `true`。

## 本地开发与测试

```text
npm install
npm test          # 全部回归（协议/端到端/图库/H3/锚点审计/部署器）
npm run h3        # H3 Worker 路由与 Shadow DOM 交互
npm run scale     # 300MiB 规模模拟
npm run serve     # 本地验收服务器（作者源站=内置仿真），浏览器打开 http://127.0.0.1:18791/
# 真实线上版 fixture 作为作者源站：bash 用 RP_FIXTURE=1 npm run serve；
# PowerShell 用 $env:RP_FIXTURE=1; npm run serve
npm run lint      # 死代码门禁
```

## 来源与协议

- **基座仓库**：本仓库 Fork 并基于 [cy-2-u/rp](https://github.com/cy-2-u/rp)（RP Hub 魔改版，提供云同步、R2 图片托管、图库、CDN 兜底与一键部署器）二次开发，在其基础上新增 H3 视频生成、R2 成片归档与对话模型分镜功能。
- **原版前端**：反向代理的原版角色扮演前端来自 [STA1N156/RP-Hub](https://github.com/STA1N156/RP-Hub)，版权归原作者 STA1N156 所有。
- **开源协议（禁止商用）**：本项目严格遵循 **[CC BY-NC 4.0（知识共享 署名-非商业性使用 4.0 国际许可协议）](LICENSE)**。
  - **必须署名**：分享或二次修改时必须保留上述原作者与上游仓库链接，并标明所作修改。
  - **禁止商业用途**：明确禁止任何形式的商业化使用（包括但不限于作为收费服务提供、打包进付费产品售卖、植入广告盈利等）。

## 致谢

- [cy-2-u/rp](https://github.com/cy-2-u/rp) —— RP Hub 魔改版基座作者
- [STA1N156/RP-Hub](https://github.com/STA1N156/RP-Hub) —— RP-Hub 原项目作者
