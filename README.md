<p align="center"><img src="assets/icon.png" alt="" width="72" height="72"></p>

# Persona / Shell · 互动更新手账

从第一间多人格聊天室翻起，看鲸鲸和同伴们怎样接话、记住约定，也替你把工作报告讲清楚。

**[打开互动手账](https://crisvollerei.github.io/dsh-persona-shell-release-notes/)** · [阅读本期 Markdown](docs/0.5.6.md) · [查看插件发行版](https://github.com/crisvollerei/dsh-persona-shell/releases)

## 本期 · 0.5.6

**2026 年 12 月 3 日记。** 告诉鲸鲸你平常喝冰茶，换个房间与她单独聊，点单说「照旧」也可以接上。后来改喝常温，去成员面板的「她记得的事」核对新旧记录，确认后就能更新这份习惯。

| 想了解什么 | 从这里读起 |
| --- | --- |
| 换个私聊还记得吗？习惯变了从哪里改？ | [跨会话记忆](docs/0.5.6.md#跨会话记忆) |
| 同伴的问题夹在几条气泡里，谁会接着说？ | [群聊接话](docs/0.5.6.md#群聊接话) |
| 模型不支持思考，顺畅阅读稿还能生成吗？ | [报告阅读与转述](docs/0.5.6.md#报告阅读与转述) |
| 滚轮、深色表单、Esc 有哪些变化？ | [界面与操作](docs/0.5.6.md#界面与操作) |

本期依据插件 `v0.5.6` 的更新记录及源码整理，对应提交 `9906abf`。安装包见插件发行页。

## 版本归档

| 版本 | 记录日期 | 这一期可以读到 |
| --- | --- | --- |
| [**0.5.6**](docs/0.5.6.md) | 2026-12-03 | 跨会话记忆与原话核对、多人接话与收口、顺畅阅读单次重试 |
| [0.5.5](docs/0.5.5.md) | 2026-11-28 | 从用户原话保存约定和经历，群聊成员接同伴的话，接力可附交接卡 |
| [0.5.4](https://crisvollerei.github.io/dsh-persona-shell-release-notes/#release-0-5-4) | 2026-11-23 | 新消息排队、工作引句保留来源与轮次、网页读取与报告校验 |
| [0.5.3](https://crisvollerei.github.io/dsh-persona-shell-release-notes/#release-0-5-3) | 2026-11-13 | 图片进入聊天室，调查与推演按需启用，浮窗可移动和缩放 |
| [0.5.2](https://crisvollerei.github.io/dsh-persona-shell-release-notes/#release-0-5-2) | 2026-11-12 | 生成人格、用多轮示例调语气、对照原文检查汇报 |
| [0.5.1](https://crisvollerei.github.io/dsh-persona-shell-release-notes/#release-0-5-1) | 2026-11-10 | 独立报告阅读页、顺畅阅读、统一的聊天室调度 |
| [0.5.0](https://crisvollerei.github.io/dsh-persona-shell-release-notes/#release-0-5-0) | 2026-11-07 | 多人格聊天室、会话人格与手动接力、记忆与用量 |

## 在手账里试一试

从角色名册选一位主理人，她会出现在封面、表达对照和互动浮窗里。版本探索支持方向键、Home / End 和触屏轻扫；完整记录可以按版本、主题和关键词查找。[翻到版本探索](https://crisvollerei.github.io/dsh-persona-shell-release-notes/#journey)

在体验区，可以并排看原文与人格稿，拖入本机图片预览，或启动、暂停一次模拟调查。演示使用预置回复，图片只留在当前页面内存，真实聊天室和工作会话保持独立。[进入体验区](https://crisvollerei.github.io/dsh-persona-shell-release-notes/#playground)

## 本地阅读与维护

下载或克隆仓库后，用浏览器打开根目录的 `index.html` 即可离线阅读。脚本、样式、图片与第三方库均随站点提供，页面可直接通过 GitHub Pages 发布。

| 要更新的内容 | 对应文件 |
| --- | --- |
| 封面、日期与本期速读 | `index.html`、`edition.css` |
| 版本探索、完整记录与交互 | `app.js`、`experience.js`、`studio.js`、`playground.js` |
| GitHub 阅读版与目录 | 本 README、[本期更新正文](docs/0.5.6.md) |
| 角色素材与第三方许可 | [角色素材说明](assets/avatars/README.md)、[本地第三方库](vendor/README.md) |

维护后可在浏览器里点封面的阅读按钮，检查是否打开本期；在完整记录里搜索本期的新功能，再将窗口缩窄，确认旧版本仍能切换。插件源码与安装说明见[主项目](https://github.com/crisvollerei/dsh-persona-shell)。
