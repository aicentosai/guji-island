# 咕叽岛轻量版

轻量版和本机完整版共用世界引擎、造物库、法则沙箱及存档格式。用同一份源码构建两个版本，分别部署。

| | 轻量版 | 本机完整版 |
| --- | --- | --- |
| 构建 | `pnpm build:lite` → `dist-lite/` | `pnpm build` → `dist/` |
| 启动 | HTTPS 静态站点 | `python3 guji_island.py` |
| 创作 | 英语指令、造物库、组合、浏览器语音、可选 AI 接口 | 还可使用本机模型、Agent、翻译、修复及短片回放 |
| 存档 | 当前站点的 IndexedDB | 本机服务地址的 IndexedDB |

## 在本机验证

按 [README](../README.md) 准备 Node.js 和 pnpm。静态版不需要 Python、密钥或 AI 服务。

```sh
pnpm install --frozen-lockfile
pnpm build:lite
npx wrangler@4 dev --local --ip 127.0.0.1 --port 8787
```

打开 [本地轻量版](http://127.0.0.1:8787/)，点击「进入小岛」，从输入框旁的「指令」试试 `Make it rain.`。在「万物 → 从造物库添加 → 组合」选择「星空鲸的金色雨」，到「法则」查看触发记录。刷新页面后检查世界和造物。用「我的世界」导出，再在另一个浏览器档案中导入副本。

轻量版在构建时关闭 Python 服务入口。构建脚本检查产物文件和服务调用，并写入 [静态响应头](../deploy/_headers)。可在开发者工具里确认没有请求 `/status`、`/imagine`、`/english`、`/voice`、`/speak`。首次听写须先同意语音提示。加载造型时按需下载公开的脚本、图像和 WebAssembly，游戏逻辑在浏览器中运行。

## 浏览器语音和 AI

点麦克风，阅读提示后同意听写并授权麦克风。一次说一句英语，点方块结束，点 × 或按 Esc 取消。文字会追加到输入框，核对后再发送。游戏不保存或转发录音，浏览器可能把音频发给它的识别服务。识别支持情况与设备、语言和网络有关，无法听写时可以打字或点「指令」。参见 [MDN 的语音识别说明](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)。

点击咕叽回复、对话或足迹旁的喇叭朗读，再点一次停止。优先使用[设备本地的英语音色](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService)。没有检测到本地英语音色时，会先询问是否允许浏览器使用可能联网的朗读服务。

AI 默认关闭。可以从首页「AI 配置」、游戏输入框旁的星光或「我的世界」打开设置。

1. 填写可信的兼容 OpenAI Chat Completions 的 HTTPS 地址、模型 ID 和所需的 Bearer 密钥。可填以 `/v1` 结尾的地址，也可填完整的 `/chat/completions` 地址。服务需支持非流式文本回答和游戏的造物协议。
2. 由浏览器直接请求该地址。服务商需要[允许站点跨域访问](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)，包括 POST、Content-Type、Authorization 和相应的预检请求。请求不携带站点 Cookie，不跟随重定向。不要在地址中填写密钥。不要在共享设备或不可信站点输入密钥。建议用限额、可撤销的临时密钥。
3. 了解发送范围后勾选同意，点击「启用 AI」。启用时不发测试请求，首次创作才知道接口是否可用。优先执行内置指令。其余英语输入和主动回复会连同当前场景、对象、法则、相关造型代码和所引用的对话一起发给所填服务，可能被留存和计费。未使用的造物、其他世界、完整历史、录音和备份文件不会作为上下文发送。
4. 「关闭 AI 并清除配置」可断开。页面内存中的地址、模型和密钥不写入游戏存档，刷新或关闭页面即清除。对话和造物结果仍会随世界保存在本机，导出备份可能包含这些内容。

构建时 [模拟服务检查](../scripts/check-browser-ai.mjs) 验证地址限制、上下文和切换配置后的队列隔离，不消耗模型额度。在干净副本中运行 `pnpm exec vite --mode lite --host 127.0.0.1`，打开 [配图工具](../scripts/cover.html) 对应的 `/scripts/cover.html`，可从固定种子的空白测试档案重新渲染首页配图。

## 发布到 Cloudflare

[Wrangler 配置](../wrangler.jsonc) 只选择 `dist-lite/`，使用 [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/get-started/) 提供静态文件。没有后端入口、数据库绑定或自定义域名配置。不要上传整个源码目录或本机服务配置。构建后运行预检。

```sh
npx wrangler@4 deploy --dry-run
```

发布者本人在浏览器完成授权。确认账户、项目名称和发布内容，首次部署前检查是否已有同名 Worker。自行托管时先把配置里的名字换成自己的项目名。

```sh
npx wrangler@4 login
npx wrangler@4 whoami
npx wrangler@4 deploy
```

使用命令输出的 HTTPS 地址访问。后续发布前重新构建和预检。推送 Git 提交不会自动发布，也不需要将 Cloudflare 登录信息写入仓库。

## 存档和域名

- 无需账户。每个浏览器档案可以有多个世界。同一档案里的使用者共享这个站点的世界和造物库。显示偏好等少量设置留在浏览器本地。
- 清理网站数据、浏览器回收存储空间或退出隐私窗口都可能导致存档丢失。定期从「我的世界」逐个导出。导出文件可能包含对话和个人造物，请私下保管。
- 建议推广前确定[正式域名](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)。换域名后浏览器不共享原来的 IndexedDB。迁移时先保留旧入口，玩家在旧网址导出，在新网址「我的世界 → 导入副本」，核对成功后再考虑停用旧入口。直接重定向会让玩家无法在原网址导出。

## 世界地图

点输入框左边的地球，或从「我的世界」进入。当前只展示岛名和示意图，「同步到世界地图」不可点击。没有上传、公开索引、其他玩家数据或互动接口。

后续联接应由岛主逐个世界主动选择，先预览将公开的造物和玩法，再确认发布，并可随时取消。公开内容应单独生成，排除私人备份、世界标识、录音、对话、回放和未选择的造物。浏览其他岛屿和玩家互动分别设计权限。
