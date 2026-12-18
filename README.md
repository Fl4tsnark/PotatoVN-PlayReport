<div align="center">
  <img src="docs/images/icon.png" width="84" height="84" alt="PotatoVN 游玩报告" />
  <h1>PotatoVN 游玩报告</h1>
  <p>周报 / 月报 / 年报三合一 · 个人 Galgame 游玩统计与视觉小说年鉴插件</p>
  <p>
    <img src="https://img.shields.io/badge/PotatoVN-v1.10%2B-638FFF?style=flat-square" alt="PotatoVN v1.10+" />
    <img src="https://img.shields.io/badge/.NET-8.0%20WinUI%203-512BD4?style=flat-square" alt=".NET 8 WinUI 3" />
    <img src="https://img.shields.io/badge/Offline-100%25%20Local-2F9E66?style=flat-square" alt="100% Local Offline" />
    <img src="https://img.shields.io/badge/License-MIT-D8A94B?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## 功能亮点

- **三合一周期视图**：自然周报（7 日作品堆叠分布）、月度报告（每日柱状图 / 月历热力图切换、周走势与星期习惯）、年度年鉴（53 周推作热力图、12 个月趋势与高光里程碑）。
- **作品与偏好画像**：主打作品封面氛围光晕、年度 Top 海报墙、偏爱制作会社排行，以及自动过滤平台通用词后的高频题材 Tag 画像。
- **真实统计口径**：区分「活跃日均」与「自然日均」（进行中周期不被未来日期稀释），所有占比条均严格映射真实时长比例。
- **纯离线长图导出**：零外部网络请求、零隐私外传，内置离线排版引擎一键导出 `2x` 高清 PNG 总结长图，点击任意作品卡片可直达宿主详情页。

## 界面预览

> 示例图基于公开全年龄作品封面与合成数据生成，不含任何个人游玩记录。

![年度年鉴总览](docs/images/annual-overview-dark.png)
![年度海报墙与排行](docs/images/annual-posters-dark.png)
![月度报告视图](docs/images/monthly-report-dark.png)

| 自然周报（深色） | 自然周报（浅色） |
| :---: | :---: |
| ![周报深色](docs/images/weekly-brief-dark.png) | ![周报浅色](docs/images/weekly-brief-light.png) |

| 年度年鉴导出长图 | 月度报告导出长图 |
| :---: | :---: |
| ![年度导出长图](docs/images/exported-annual-poster.png) | ![月度导出长图](docs/images/exported-monthly-poster.png) |

## 安装方式

- **插件商店安装（推荐）**：打开 PotatoVN → **插件 → 插件商店**，搜索 **「游玩报告」** 安装，完成后点击左侧导航栏入口即可使用。
- **离线压缩包安装**：前往 **[Releases](../../releases)** 下载 `PotatoVN-PlayReport.pvnplugin.zip`，在 **插件 → 添加插件（本地压缩包）** 中导入。

## 源码构建

环境要求：Windows 10/11、.NET 8+ SDK、PowerShell。

```powershell
git clone --recurse-submodules https://github.com/Fl4tsnark/PotatoVN-PlayReport.git
cd PotatoVN-PlayReport
powershell -ExecutionPolicy Bypass -File .\build-package.ps1
```

构建产物位于 `artifacts\PotatoVN-PlayReport.pvnplugin.zip`（商店/本地导入包）与 `dist\PotatoVN-PlayReport\`（开发者模式加载目录）。

## 开源许可

[MIT License](LICENSE)
