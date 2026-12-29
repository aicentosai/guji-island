# 咕叽岛·造物计划

**Guji Island: Project Genesis**

用英语，创造你的世界。

试试输入 `Plant three blue flowers.`，再说 `Make it rain.`。花会生长，居民会在岛上找食物、躲雨、休息。把时间推到明早，去「足迹」看这一夜发生了什么。想看看另一种结果？从昨天的书签分出一条时间线。

![晴芽岛的初始画面，咕叽和两只绒团站在橡果屋前](docs/island.png)

咕叽岛（Guji Island）是一个单人 3D 英语沙盘。安装后可以离线探索、拖动居民、改变天气、回溯和录制短片。接入自己的 Agent 或模型 API 后，还能用自然语言设计新物种、动画和持续生效的法则。

## 启动第一座岛

准备 Node.js 24、pnpm 11、Python 3.11+ 和支持 WebGL 2 的现代浏览器。基础运行只用 Python 标准库，无需账号、密钥或模型权重。

```sh
git clone https://github.com/mu-2025/guji-island.git
cd guji-island
pnpm install --frozen-lockfile
pnpm build
python3 guji_island.py
```

打开 [127.0.0.1:4398](http://127.0.0.1:4398/)。保留终端，按 Ctrl+C 退出。下次只需运行 `python3 guji_island.py`。在 Windows 上可把 `python3` 换成 `py -3`。

| 想做什么 | 试一试 |
| --- | --- |
| 用英文控制小岛 | 输入 `Make it rain.`、`Add a rabbit.` 或 `Make it night.`，按回车发送 |
| 搬家或改色 | 拖动物体，或在「万物」里选中它再调整。拖空白处旋转视角 |
| 看看明早 | 点时钟，选「推演到明早」。点「足迹」追溯变化 |
| 记录一次创作 | 打开「对话记录」→「回放」，选镜头、画幅和声音。没有本机配音时可选仅音效 |

## 打开公共造物库

进入 **万物 → 从造物库添加**，可以挑选 23 款内置造物，或一键放入 7 组带法则的互动组合。安装后可离线使用，无需登录或配置 AI。

| ![星空鲸宝宝](src/collection/images/whale.webp) | ![彩虹拱桥](src/collection/images/arch.webp) | ![踏步小象](src/collection/images/elephant.webp) | ![发条孔雀](src/collection/images/peacock.webp) |
| :---: | :---: | :---: | :---: |
| 星空鲸宝宝 | 彩虹拱桥 | 踏步小象 | 发条孔雀 |

- 在「内置」中搜索「鲸」或 `whale`，点卡片即可放置。也可以直接输入 `Add a sky whale.` 或 `Add a clockwork peacock.`。
- 在「组合」中选择「星空鲸的金色雨」。等小鲸落下后，选中它并点「轻触」，让它再次跃起。还可以试试「彩虹桥上的小猴」和「风里的热气球」。
- 个人作品仍在「我的」里。游戏不会自动把你的作品、对话或存档加入公共库。

每座岛最多容纳 72 个物体，其中内置和自创造物合计最多 12 件。隐藏仍占名额，尚未放上岛的造型不占名额。[查看全部互动和造物贡献方法](docs/collection.md)。

## 接入自己的 AI

默认 `GENESIS_PROVIDER=off`。想先验证接入流程，可以停止服务，用下面的命令启动一个**不联网、不计费的示例 Agent**。以下命令适用于 Bash 和 zsh。

```sh
GENESIS_PROVIDER=agent GENESIS_AGENT='["python3","examples/agent.py"]' python3 guji_island.py
```

刷新页面，输入 `Bring the mist.`。看到 “The mist is here!” 和雾气，就跑通了从英文请求到世界变化的完整流程。示例只演示这一条指令。

| 模式 | 用途 |
| --- | --- |
| `off` | 本机快捷指令、世界模拟、编辑和回放 |
| `agent` | 通过标准输入输出调用自定义程序，改写 [示例](examples/agent.py) 即可对接自己的 SDK |
| `chat` | 调用兼容 Chat Completions 的本地或远端 HTTP API |
| `codex` | 可选的本机 Codex 适配器，需自行安装、登录和选择模型 |

[接入指南](docs/providers.md) 包含 API 配置、Agent 输入输出、语音开关和排错步骤。接入支持自由创作的模型后，可以试试 `Create a flower that glows only when it rains.`，再用本机指令切换天气，观察它是否遵守约定。

**接着咕叽的问题回答。** 点击气泡里的「回复」或对话记录里的「回复咕叽」，这次回答会连同原始目标和引用的问答交给已配置的 AI。遇到移除提议时，可以先选一句英文再编辑。若回复方案需要移除物体或法则，游戏会列出名称，等你确认后再执行。

## 数据与费用

- 服务只监听本机。世界、对话和书签保存在浏览器。升级时保持原地址即可继续使用已有存档，旧版世界备份也可以导入。更换浏览器、主机名或端口前，先从「我的世界」导出备份。**备份包含文字和创作代码**，只导入可信文件。
- 开启 AI 后，未命中本机快捷指令的创作可能把指令、世界状态、近期对话、足迹和相关代码发送给配置的服务。点星光可让下一句直接走 AI。主动返修也可能发起请求。用量由接入方计费。
- **发送原声和保存原声分别控制，默认都关闭。** 世界备份不带录音，导出的视频可包含所选声音。请勿在公开 Issue 中粘贴密钥、私人存档、录音或完整请求。
- 自由创作依赖模型遵守场景协议。客户端会检查变更，并在隔离的 QuickJS 环境中试运行生成的造型和法则。仍应谨慎选择模型和 Agent。

## 参与开发

| 路径 | 职责 |
| --- | --- |
| [src/collection](src/collection) | 可离线使用的造型、预览图和互动组合 |
| [src/engine](src/engine) | 世界状态、生态模拟、寻路、操作校验、存档和分支 |
| [src/bridge](src/bridge) | 快捷指令、创作协议、麦克风、QuickJS 执行器 |
| [src/art](src/art) · [src/ui](src/ui) | Three.js 场景与 React 界面 |
| [src/repair](src/repair) · [src/cinema](src/cinema) | 故障复现、返修检查、回放和视频编码 |
| [guji_island.py](guji_island.py) · [service](service) | 本机 HTTP 服务、可选语音和英语助手、[AI 适配器](service/providers) |
| [scripts](scripts) · [tests](tests) | 构建隔离环境所需的 Three.js 代码、离线隐私测试 |

修改前端后跑 `pnpm build` 并刷新页面。Python 改动需要重启服务。提交前运行 `pnpm test` 和 `pnpm build`。详见[开发说明](docs/development.md)。

## 许可证

沿用仓库的 [GNU GPL v3](LICENSE)。第三方依赖的许可证见 [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt)。仓库不包含模型权重、私人存档或预配置的推理服务。
