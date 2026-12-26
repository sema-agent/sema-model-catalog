<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/lockup-dark.svg">
  <img src="assets/brand/lockup-light.svg" alt="Sema Agent" height="40">
</picture>

[English](README.md) · 中文

# Sema Agent Model Catalog（模型目录）

一个 JSON 文件，列出各家模型服务商：怎样连接，以及每个模型的上下文窗口和输出上限。

[Sema Agent](https://github.com/sema-agent/sema) 是装在你自己机器上的智能体（agent，下文称“代理”）系统：在终端（`sema` 命令）里直接用，作为服务成批跑，或者嵌进你自己的产品。模型你自己带。什么放行、什么先问、什么不许，由你定。

> **状态：** 稳定 · JSON 数据，`schemaVersion` 1，不是 npm 包 · MIT · 文档 → [sema-agent.com/zh/models/](https://sema-agent.com/zh/models/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/map-dark.svg">
  <img src="assets/brand/map-light.svg" alt="系统图：sema-model-catalog 位于工具（Tools）。sema-cli 和 sema-client-core 读取这份目录。这份 JSON 数据没有运行时依赖。" width="100%">
</picture>

**怎么看图：** 请求从客户端（Clients）进来，先过信号（Signal），由它决定放行、询问还是拒绝。大脑（Brain）负责规划，在现场（Context）读写会话和记忆，经双手（Env）动手。工具（Tools）那一栏的仓库为各层服务。

## 它是什么

Sema Agent 用哪个模型由你选，这份目录就是选模型时用的参考数据，你自己的工具也可以读。它为每家提供商列出接口地址、协议、存放 API 密钥的环境变量名，以及常用模型的上下文窗口和输出上限。里面没有密钥，也没有价格。

谁读哪一份：

| 谁来读 | 用哪一份 |
|---|---|
| 你的脚本或模型选择界面 | 自己下载的 `dist/catalog.json` |
| `sema doctor`（终端的自检命令），以及用 [`@sema-agent/client-core`](https://sema-agent.com/zh/packages/client-core/) 做的客户端 | 先在线读取这个文件，读不到就用上次的缓存，再没有就用自带的那一份 |
| Sema 终端里的提供商列表 | 始终用终端自带的那一份，所以可能比本仓旧 |

目录只负责描述，改动它不会影响你已经在用的模型。要在终端里连接一个模型，运行 `sema model`。在系统图里，目录在工具（Tools）这一栏，放的是帮你开发、配置和检查 Sema 的仓库。

## 快速开始

目录本身不用安装，也不需要密钥。你需要 `curl` 和 [`jq`](https://jqlang.org/)（用 `brew install jq` 或 `sudo apt-get install jq` 安装）。下载这个文件，查一家提供商和它的第一个模型：

```sh
curl -fsSL https://raw.githubusercontent.com/sema-agent/sema-model-catalog/main/dist/catalog.json -o catalog.json
jq '.providers[] | select(.id == "deepseek") | {baseUrl, api, authEnv, model: .models[0]}' catalog.json
```

你会看到接口地址、协议、密钥变量名和这个模型。上下文窗口和输出上限的单位是 token：

```json
{
  "baseUrl": "https://api.deepseek.com/v1",
  "api": "openai-completions",
  "authEnv": "DEEPSEEK_API_KEY",
  "model": {
    "id": "deepseek-v4-pro",
    "contextWindow": 1000000,
    "maxTokens": 384000
  }
}
```

具体的值会随时间变化。`api` 只有 `openai-completions` 和 `anthropic-messages` 两种，也就是 Sema 支持的两种协议。如果什么都没输出，说明目录里没有这个 ID。列出全部 ID：

```sh
jq -r '.providers[].id' catalog.json
```

这些命令只读文件，不会访问提供商，也不检查密钥。

连 GitHub 慢的话，用镜像：`https://cdn.jsdelivr.net/gh/sema-agent/sema-model-catalog@main/dist/catalog.json`。要让 `sema doctor` 和基于 `client-core` 的客户端读你自己的那一份，把 `SEMA_CATALOG_SOURCES` 设成它的 HTTPS 地址，多个地址用逗号分隔。`catalog.sha256` 要和它放在同一个目录里。`sema doctor` 打印的 `Catalog` 一行会显示目录来自哪里：

```sh
export SEMA_CATALOG_SOURCES="https://models.example.com/catalog.json"
sema doctor
```

## 里面有什么

| 路径 | 内容 |
|---|---|
| `dist/catalog.json` | 各处读取的就是这个文件，包含所有提供商。[每个字段的说明](https://sema-agent.com/zh/models/catalog-format/) |
| `dist/catalog.sha256` | `dist/catalog.json` 的 SHA-256 校验和。能发现下载损坏，不能防止篡改 |
| `catalog/providers/<id>.json` | 同一份数据，每家一个文件，方便审阅 |
| `scripts/validate.mjs` | 每次改动都要通过的检查 |

## 文档

- [模型目录](https://sema-agent.com/zh/models/)：每家提供商的接口地址和协议。
- [全部模型](https://sema-agent.com/zh/models/all-models/)：比较上下文窗口和输出上限。
- [模型目录格式](https://sema-agent.com/zh/models/catalog-format/)：字段参考、来源顺序，以及怎么托管自己的目录。
- [接入自己的模型端点](https://sema-agent.com/zh/models/bring-your-own-model/)：接上目录里没有的提供商。

## 开发

只有要修改目录时才需要 Git 和 Node.js 22。检查用的校验器与 Sema 各客户端用的是同一个，包含在 `@sema-agent/client-core` 里：

```sh
git clone https://github.com/sema-agent/sema-model-catalog.git
cd sema-model-catalog
npm init -y
npm install @sema-agent/client-core
node scripts/validate.mjs
```

最后一行是 `catalog validate: all green`。`npm` 在这里生成的文件已被 Git 忽略。

修改一家提供商的信息：

1. 改 `catalog/providers/<id>.json`，并在 `dist/catalog.json` 里做同样的改动。**两处是否一致要自己核对**：没有脚本由其中一份生成另一份，检查只比较提供商的数量，内容不同也照样通过。
2. 写入新的校验和：

   ```sh
   node -e 'const f=require("fs"),c=require("crypto");f.writeFileSync("dist/catalog.sha256",c.createHash("sha256").update(f.readFileSync("dist/catalog.json")).digest("hex")+"\n")'
   ```

3. 再运行一次 `node scripts/validate.mjs`，然后提 pull request。

`baseUrl` 必须用 `https`，只有 `localhost` 和 `127.0.0.1` 例外。不要写入密钥、客户端 ID 或登录端点。

## 相关仓库

<!-- repos-table:start -->

| 仓库 | 用途 | 交付物 | 状态 |
| --- | --- | --- | --- |
| [sema](https://github.com/sema-agent/sema) | Sema Agent 的总入口：安装脚本、路线图和 issue 都在这里。 | 安装脚本 | 稳定 |
| [sema-cli](https://github.com/sema-agent/sema-cli) | `sema` 命令：在终端里运行的编码代理，会读代码、改文件、运行命令，按你定的规则办事。 | `@sema-agent/cli` 及其[配套包](https://sema-agent.com/zh/packages/) | 稳定 |
| [sema-core](https://github.com/sema-agent/sema-core) | 引擎：在你自己的程序里运行代理的 TypeScript 库，负责调用模型、运行工具，如此反复。 | `@sema-agent/core` 及其[配套包](https://sema-agent.com/zh/packages/) | 稳定 |
| [sema-server](https://github.com/sema-agent/sema-server) | 服务：把引擎放到 HTTP 接口后面，应用、脚本和整个团队都能用它运行代理任务。 | `@sema-agent/server` | 稳定 |
| [sema-sdk](https://github.com/sema-agent/sema-sdk) | 服务的 TypeScript 客户端：在你自己的后端里提交任务、跟进进度、答复审批请求。 | `@sema-agent/sdk` | 稳定 |
| [sema-client-core](https://github.com/sema-agent/sema-client-core) | 用来做聊天界面的库：把服务发来的事件变成消息、审批卡和界面更新。 | `@sema-agent/client-core` | 稳定 |
| [sema-settings-schema](https://github.com/sema-agent/sema-settings-schema) | 检查 Sema Agent 配置文件的库，在部署之前找出写错的地方。 | `@sema-agent/settings-schema` | 稳定 |
| [sema-connectors](https://github.com/sema-agent/sema-connectors) | 通过 MCP（Model Context Protocol，模型上下文协议，给代理接工具的标准方式）让代理用上 GitHub、Gitea 和浏览器。 | `@sema-agent/connectors` 及其[配套包](https://sema-agent.com/zh/packages/) | 稳定 |
| [sema-deploy](https://github.com/sema-agent/sema-deploy) | 给团队部署用的安装脚本，还不能用。目前请用服务包 `@sema-agent/server` 自带的安装器。 | Shell 脚本 | 预览 |
| [sema-web-admin](https://github.com/sema-agent/sema-web-admin) | 管理台：部署在自己机器上的网页，团队在这里管理模型、规则、成员和正在运行的服务。 | 容器镜像，要自己构建；还没有公开的镜像仓库 | 稳定 |
| [sema-web-client](https://github.com/sema-agent/sema-web-client) | 在浏览器里使用代理：发任务、看进展、答复审批请求。 | 网页应用，要从源码运行；还没有公开的构建包 | 预览 |
| [sema-desktop](https://github.com/sema-agent/sema-desktop) | macOS 和 Windows 的桌面应用：在窗口里给代理派活，自带本机引擎。 | 桌面应用，要从源码构建；还没有公开下载 | 预览 |
| [sema-computer-use](https://github.com/sema-agent/sema-computer-use) | 让代理在你电脑的桌面应用里看窗口、点击和输入的程序。 | 包含在桌面端里 | 预览 |
| **[sema-model-catalog](https://github.com/sema-agent/sema-model-catalog)** | **一个 JSON 文件，列出各家模型服务商的接口地址、协议和模型上限。** | **一个文件，`dist/catalog.json`** | **稳定** |
| [sema-test](https://github.com/sema-agent/sema-test) | 像用户那样运行已发布的版本，再检查结果的测试和基准评测。 | 脚本，从源码运行 | 预览 |
| [sema-websearch](https://github.com/sema-agent/sema-websearch) | 给代理用的网页搜索和网页读取，跑在你自己的机器上，一个程序接多家搜索来源。 | 程序，要从源码构建；还没有公开下载 | 预览 |

稳定：已经发布，可以日常使用。预览：能用，但可能改动，或者还缺一部分。即将推出：还没有代码。

<!-- repos-table:end -->

## 安全 · 许可 · 参与

- **安全：** 发现漏洞请按[安全策略](https://github.com/sema-agent/sema/blob/main/SECURITY.md#sema-agent-安全策略)私下报告。
- **许可：** [MIT](LICENSE)。任何用途都可以，包括商业产品，只要保留版权和许可声明。数据和脚本都适用。
- **参与：** 欢迎在本仓提 pull request，修正链接、模型列表或上限。贡献代码需要签署贡献者许可协议（CLA）。新增提供商由维护者审核后加入，因为用户会把 API 密钥发到这里列出的地址。先读[参与方式](https://github.com/sema-agent/sema/blob/main/CONTRIBUTING.md#参与方式)。报告问题和提问请到[主仓](https://github.com/sema-agent/sema/issues/new/choose)。
