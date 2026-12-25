<div align="center">
  <img src="docs/images/icon.png" width="84" height="84" alt="PotatoVN 游玩报告" />
  <h1>PotatoVN 游玩报告</h1>
  <p>面向 PotatoVN 的纯原生 WinUI 3 游玩统计插件，支持透出宿主 Mica / 亚克力与自定义壁纸背景，提供周报、月报、年报与生涯总览四个视图及 2x PNG 长图导出。纯本地离线运行，无外部网络请求。</p>
  <p>
    <a href="https://github.com/Fl4tsnark/PotatoVN-PlayReport/releases"><img src="https://img.shields.io/github/v/release/Fl4tsnark/PotatoVN-PlayReport?style=flat-square&color=436EE8" alt="Release" /></a>
    <img src="https://img.shields.io/badge/PotatoVN-v1.10%2B-638FFF?style=flat-square" alt="PotatoVN v1.10+" />
    <img src="https://img.shields.io/badge/.NET-8.0%20WinUI%203-512BD4?style=flat-square" alt=".NET 8 WinUI 3" />
    <img src="https://img.shields.io/badge/License-MIT-D8A94B?style=flat-square" alt="MIT License" />
  </p>
</div>

## 界面预览

> 示例图使用公开全年龄作品封面与合成数据渲染，不含个人游玩记录。

| 自然周报（深色主题） | 自然周报（浅色主题） |
| :---: | :---: |
| ![自然周报深色主题](docs/images/weekly-brief-dark.png) | ![自然周报浅色主题](docs/images/weekly-brief-light.png) |

| 月度报告 2x 长图（月历热力图） | 年度年鉴 2x 长图 | 游玩总览 2x 长图 |
| :---: | :---: | :---: |
| ![月度报告 2x 长图](docs/images/exported-monthly-poster.png) | ![年度年鉴 2x 长图](docs/images/exported-annual-poster.png) | ![游玩总览 2x 长图](docs/images/exported-overview-poster.png) |

## 功能

- **原生 WinUI 3 界面**：采用纯原生控件树与宿主主题画刷构建，透明背景直接透出 PotatoVN 的 Mica、亚克力或自定义壁纸，支持深浅主题即时切换。
- **四个周期视图**：支持 `周报`、`月报`、`年报`、`总览` 切换。周报展示 7 日投入与平日/周末分布；月报支持每日柱状图与月历热力图切换（自动记住偏好）及周次/星期习惯；年报提供 53 周推作热力图、12 个月趋势与年度里程碑；总览汇总全库历史时长、历年演进与生涯里程碑。
- **周期跳转与下钻**：顶栏内置周/月/年快速翻页、点击周期标题弹出原生日历跳转弹窗及「回到当期」按钮，游玩状态变更时自动刷新；月报周柱、年报月柱与总览时间轴柱体均支持点击下钻至对应周期。
- **作品排行与偏好画像**：四个视图统一采用自适应排行结构（随 1/2/3/4+ 部作品自动切换封面卡、阶梯排行与双列目录），同步统计主创会社占比与过滤通用词后的高频题材 Tag；点击任意作品卡片可跳转至 PotatoVN 详情页。
- **真实统计口径**：区分「活跃日均」与「自然日均」，进行中周期按已过天数统计，不被未来日期稀释；状态标签与宿主原生定义（`在玩` / `玩过` / `搁置` / `抛弃` / `想玩` / `未设置`）保持一致。
- **原生 2x 长图导出**：基于 WinUI 3 离屏渲染与 `BitmapEncoder` 直接导出 2x PNG 总结长图（月报导出同步当前柱状图或月历热力图模式），自动匹配当前深浅主题与宿主背景材质。

## 安装

- **插件商店（推荐）**：打开 PotatoVN → `插件` → `插件商店`，搜索 **游玩报告** 安装，完成后点击左侧导航栏入口打开。
- **本地压缩包导入**：前往 [Releases](https://github.com/Fl4tsnark/PotatoVN-PlayReport/releases) 下载 `PotatoVN-PlayReport.pvnplugin.zip`，在 `插件` → `添加插件（本地压缩包）` 中选择导入。

## 说明与限制

- 仅支持 Windows 10 / 11，需 PotatoVN v1.10+，无需 WebView2 运行时。
- 插件仅读取本地游戏库与游玩日志，不修改宿主数据，不向外部服务器发送任何信息。
- 仅记录总时长而无逐日日志的记录（如 Steam 同步时长或早期存档）仅汇总至「总览」，不会反推计入单周或单月柱状图。

## 本地构建

环境要求：Windows 10 / 11、.NET 8+ SDK、PowerShell、已安装 PotatoVN。

```powershell
git clone https://github.com/Fl4tsnark/PotatoVN-PlayReport.git
cd PotatoVN-PlayReport
powershell -ExecutionPolicy Bypass -File .\build-package.ps1
```

构建完成后，商店/本地导入包生成于 `artifacts\PotatoVN-PlayReport.pvnplugin.zip`，开发者模式加载目录位于 `dist\PotatoVN-PlayReport\`。

## 许可

[MIT License](LICENSE)
