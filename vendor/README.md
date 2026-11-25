# 本地第三方库

运行时直接加载此目录中的脚本，不请求 CDN，不需要 npm 或构建步骤。

| 库 | 版本 | 用途 | 下载来源 |
| --- | --- | --- | --- |
| GSAP | 3.12.5 | 入场、角色卡片浮动、透视跟随、版本过渡、展开收起动画 | https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js |
| Lucide | 0.468.0 | 界面与功能插画中的 SVG 图标 | https://cdn.jsdelivr.net/npm/lucide@0.468.0/dist/umd/lucide.min.js |

GSAP 构建文件顶部保留原始版权与许可声明，许可地址 https://gsap.com/standard-license 。该库不按 MIT 许可发布。

Lucide 的 ISC 许可随目录保留于 `LUCIDE-LICENSE.txt`，来源 https://cdn.jsdelivr.net/npm/lucide@0.468.0/LICENSE 。

动画库缺失时页面仍显示内容，版本切换、搜索、筛选、对照和角色演示继续使用原生 JavaScript。图标库缺失时文字内容和原生示意插画仍可阅读。
