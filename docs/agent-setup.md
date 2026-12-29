# 用 Agent 安装咕叽岛

这是 [README](../README.md) 中推荐启动方式的执行步骤。目标是在玩家自己的电脑上打开游戏，留下可重复使用的本机启动入口。AI 接入是可选项，不能因为缺少模型或授权而中断基础游戏安装。

## 1. 找到项目并检查环境

- 确认当前环境能访问玩家的本机文件、终端和浏览器。如果 Agent 只在云端运行，说明限制并提供 README 的手动步骤。不要把游戏公开部署到网络。
- 优先复用已有的 `mu-2025/guji-island` 工作目录。检查远端、分支、未提交改动和本机启动脚本，保留已有配置和数据。若目录同名但用途不同，换一个空目录。
- 如果还没有源码，执行下面两条命令。阅读 [AGENTS.md](../AGENTS.md) 和已有的本机协作约定。

```sh
git clone https://github.com/mu-2025/guji-island.git
cd guji-island
```

确认 Git、Node.js 24、pnpm 11、Python 3.11+ 可用。优先使用已安装的版本管理工具。缺少依赖时按本机权限安装，不要替换已有的全局环境。若 Git 不可用，也可解压 [main 分支源码](https://github.com/mu-2025/guji-island/archive/refs/heads/main.zip)。

## 2. 安装与构建

在包含 `package.json` 的仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm build
```

确认 `dist/index.html` 已生成。基础游戏只依赖 Python 标准库，不用下载模型权重。需要的是真正提供同源 API 的 Python 服务，单独启动 Vite 无法完成全部功能。

## 3. 选择游戏内的 AI

用户指定的接入方式优先。否则，按以下顺序检查。只对本次启动进程设置环境变量，不要改写用户的全局配置。

1. **已有的本机启动入口。** 优先复用玩家已经配置的模式和端口。检查命令和文件是否存在，不要读取或输出密钥。不要覆盖已有启动器。
2. **Codex。** 如果本机有 `codex`，运行 `codex login status`。需要登录且用户选择 Codex 时，运行 `codex login`，让用户在官方页面自行授权。不要索取验证码、读取凭据文件或退出已有账号。用户暂时无法登录时，先继续离线启动。
3. **用户指定的 API 或自定义程序。** 按 [接入指南](providers.md) 设置。不要自动复用其他项目的密钥，也不要把普通聊天 CLI 直接当作兼容的游戏适配器。
4. **没有可用模型。** 使用 `GENESIS_PROVIDER=off`。说明稍后可以配置 AI。示例 Agent 只支持演示指令，不代表已接入生成模型。

| 选定模式 | 需要传给服务进程的配置 |
| --- | --- |
| `codex` | `GENESIS_PROVIDER=codex`、`GENESIS_MODEL` 为当前账号可用的准确模型 ID |
| `chat` | `GENESIS_PROVIDER=chat`、`GENESIS_API_URL` 为完整的 Chat Completions 接口地址、`GENESIS_MODEL` 为该服务提供的模型 ID。需要鉴权时由用户在本机安全注入 `GENESIS_API_KEY` |
| `agent` | `GENESIS_PROVIDER=agent`、`GENESIS_AGENT` 为可信适配器的 JSON 命令数组。适配器须遵守[标准输入输出协议](providers.md#自定义-agent) |
| `off` | `GENESIS_PROVIDER=off` |

**如何选择 Codex 模型？** 核对 [Codex 适配器](../service/providers/codex.py) 使用的同一个 CLI 和账号。通过 app-server 的 `model/list` 获取可用模型，优先选择用户指定的模型，否则选账号当前可用、支持长上下文和代码生成的默认模型。使用返回的 `model` 字段，不要猜型号或填显示名称。无法确认时先用离线模式。检查登录和模型列表即可，不要发起 `turn/start` 或付费探测。

默认保持 `GENESIS_ALLOW_AUDIO=0`。配置文本模型不等于开启语音。只有用户另行要求，且目标模型和适配器都支持音频输入时，才可开启原声外发。[本地英语助手、识别和朗读](development.md#可选的离线组件) 是独立的可选组件。

## 4. 留下启动入口并运行

- 已有启动器时优先复用。新安装可在被 Git 忽略的 `private/` 下生成符合本机系统的启动脚本。脚本应从自身位置定位项目根目录，使用已确认的 Python 解释器，保留选定的非敏感配置。不要在脚本、命令参数或仓库中写入密钥。服务不会自动读取 `.env`。
- 从项目根目录运行 `python3 guji_island.py`。Windows 可用 `py -3 guji_island.py`。使用本机终端或可持续运行的后台进程，确保交付后服务仍在。
- 默认使用 `http://127.0.0.1:4398/`。先检查原端口是否已有咕叽岛服务。如果其他程序占用，不要终止它。新安装可以用 `GENESIS_PORT` 指定空闲端口并记入启动脚本。已有存档时优先保留原地址，换端口会看到另一套存档。

## 5. 验证后交付

1. 请求同一地址下的 `/status`，确认 `app` 为 `guji-island`，`provider`、`allowAudio` 符合预期。状态页仅报告配置，不能证明模型已成功生成内容。
2. 检查首页可以访问。如果能操作本机浏览器，用 `/?profile=setup-check` 进入独立档案，确认 3D 场景加载。离线模式下可输入 `Make it rain.` 检查天气。不要在玩家原档上造物或为验收调用外部模型。
3. 打开不带测试参数的游戏首页，交付实际地址、启动入口、停止方法、AI 模式和已验证的范围。若未接入 AI，说明缺少的具体条件。不要把未验证的配置描述为已成功调用模型。
