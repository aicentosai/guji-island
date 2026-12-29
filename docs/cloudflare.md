# 咕叽岛轻量版

轻量版和本机完整版共用世界引擎、造物库、法则沙箱及存档格式。用同一份源码构建两个版本，分别部署。

| | 轻量版 | 本机完整版 |
| --- | --- | --- |
| 构建 | `pnpm build:lite` → `dist-lite/` | `pnpm build` → `dist/` |
| 启动 | HTTPS 静态站点 | `python3 guji_island.py` |
| 创作 | 英语快捷指令、造物库、互动组合 | 还可接入 AI、语音、翻译、修复及短片回放 |
| 存档 | 当前站点的 IndexedDB | 本机服务地址的 IndexedDB |

## 在本机验证

按 [README](../README.md) 准备 Node.js 和 pnpm。静态版不需要 Python、密钥或 AI 服务。

```sh
pnpm install --frozen-lockfile
pnpm build:lite
npx wrangler@4 dev --local --ip 127.0.0.1 --port 8787
```

打开 [本地轻量版](http://127.0.0.1:8787/)，从输入框旁的「指令」试试 `Make it rain.`。在「万物 → 从造物库添加 → 组合」选择「星空鲸的金色雨」，到「法则」查看触发记录。刷新页面后检查世界和造物。用「我的世界」导出，再在另一个浏览器档案中导入副本。

轻量版在构建时关闭本机服务。构建脚本检查产物文件和服务调用，并写入 [静态响应头](../deploy/_headers)。可在开发者工具里确认没有请求 `/status`、`/imagine`、`/english`、`/voice`、`/speak`，也没有麦克风权限请求。加载造型时按需下载公开的脚本、图像和 WebAssembly，游戏逻辑在浏览器中运行。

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
