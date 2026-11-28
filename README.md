<p align="center"><img src="assets/icon.png" alt="" width="72" height="72"></p>

# Persona / Shell · 互动更新手账

从第一间多人格聊天室翻起，看鲸鲸和同伴们怎样接话、记住约定，也替你把工作报告讲清楚。

**[打开互动手账](https://crisvollerei.github.io/dsh-persona-shell-release-notes/)** · [阅读本期 Markdown](docs/0.5.5.md) · [查看插件发行版](https://github.com/crisvollerei/dsh-persona-shell/releases)

## 本期 · 0.5.5

**2026 年 11 月 28 日记。** 点自己气泡旁的书签，可以让一位角色记住这句原话。下次聊到同一个话题，从她的回复就能翻回依据，写错了也能当场更正。

| 想了解什么 | 从这里读起 |
| --- | --- |
| 聊天里的约定由谁记得，换机后怎么带走？ | [原话、范围与备份](docs/0.5.5.md#聊天记忆) |
| 点了鲸鲸，正文又说到小肥鱼，谁能接话？ | [群聊接话与参考资料](docs/0.5.5.md#群聊接话) |
| 接棒的角色如何知道前情，小肥鱼怎么转达「我做了什么」？ | [工作汇报与人格](docs/0.5.5.md#工作汇报与人格) |

本期依据插件仓库 `codex/v0.5.5` 的提交 `bb203e4` 整理。记录日期取自该版本更新日志，安装包与正式发布日期以插件的发行页为准。

## 版本归档

| 版本 | 记录日期 | 这一期可以读到 |
| --- | --- | --- |
| [**0.5.5**](docs/0.5.5.md) | 2026-11-28 | 从用户原话保存约定和经历，群聊成员接同伴的话，接力可附交接卡 |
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
| GitHub 阅读版与目录 | 本 README、[本期更新正文](docs/0.5.5.md) |
| 角色素材与第三方许可 | [角色素材说明](assets/avatars/README.md)、[本地第三方库](vendor/README.md) |

维护后可在浏览器里点封面的阅读按钮，检查是否打开本期；在完整记录里搜索本期的新功能，再将窗口缩窄，确认旧版本仍能切换。插件源码与安装说明见[主项目](https://github.com/crisvollerei/dsh-persona-shell)。
