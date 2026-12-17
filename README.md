# PotatoVN 游玩报告 · Play Report & Almanac

<p align="left">
  <img src="https://img.shields.io/badge/PotatoVN-v1.10%2B-638FFF?style=flat-square" alt="PotatoVN v1.10+" />
  <img src="https://img.shields.io/badge/.NET-8.0%20WinUI%203-512BD4?style=flat-square" alt=".NET 8 WinUI 3" />
  <img src="https://img.shields.io/badge/Renderer-WebView2%20Offline-2F9E66?style=flat-square" alt="Pure Offline WebView2" />
  <img src="https://img.shields.io/badge/License-MIT-D8A94B?style=flat-square" alt="MIT License" />
</p>

面向 **[PotatoVN](https://github.com/GoldenPotato137/PotatoVN)** 的**周报 / 月报 / 年报三合一**高颜值游玩统计与个人视觉小说年鉴插件。

采用 **Apple / Linear 风格 Bento Grid（便当盒网格）** 与杂志编辑排版设计语言，纯离线渲染、自动适配宿主深色/浅色双主题，让你的每一段视觉小说阅读时光都拥有一本克制、直观且富有仪式感的个人年鉴，并支持一键导出 **`2x` 高清总结长图（PNG）**。

---

## 界面预览

> 注：以下展示图使用高口碑全年龄视觉小说（如《命运石之门》《CLANNAD》《魔法使之夜》《海市蜃楼之馆》《Summer Pockets RB》等）与合成示例游玩数据生成，不包含任何个人游玩隐私记录。

### 1. 年度游玩年鉴（Annual Almanac）
涵盖年度叙事卷首巨幕、GitHub 风格 53 周单色阶推作日历热力图、12 个月趋势峰值柱状图、2×2 年度高光里程碑，以及 Top 1–4 竖版海报墙、完整荣誉殿堂排行、偏爱制作会社 Top 榜与高频题材 Tag 画像。

![年度年鉴总览与热力图](docs/images/annual-overview-dark.png)

![年度作品海报墙与制作会社画像](docs/images/annual-posters-dark.png)

### 2. 月度报告（Monthly Report）
支持 **当月每日堆叠柱状图 / 月历热力图** 一键切换，整合 `#01` 本月主打横幅与双列紧凑作品排行，搭配 `W1–W5` 月内推进走势、周一至周日习惯分布、鉴赏状态概览与常驻会社/题材印记。

![月度报告视图](docs/images/monthly-report-dark.png)

### 3. 自然周报 & 深浅双主题自适应（Weekly Brief · Dark & Light）
跟随宿主 PotatoVN 主题实时无闪烁切换，精准呈现周一至周日各作品每日投入明细与悬停浮层。

| 深色模式（Dark Theme） | 浅色模式（Light Theme） |
| :---: | :---: |
| ![自然周报深色主题](docs/images/weekly-brief-dark.png) | ![自然周报浅色主题](docs/images/weekly-brief-light.png) |

### 4. 一键导出 `2x` 视网膜级总结长图（PNG）
无需联网或截图拼接，内置纯离线 HTML5 Canvas 杂志排版引擎，一键生成适合个人留念或社群分享的高清总结长图。

| 年度年鉴导出长图 | 月度报告导出长图 |
| :---: | :---: |
| ![年度年鉴导出长图](docs/images/exported-annual-poster.png) | ![月度报告导出长图](docs/images/exported-monthly-poster.png) |

---

## 核心特性

- **克制高级的 Bento Grid 视觉体系**
  - 每张卡片只讲清一件事，零重复排行榜、零大面积无意义留白。
  - 从当期主打作品封面实时提取低饱和度**氛围光晕（Ambient Glow）**，结合协调的莫兰迪色阶区分不同作品、制作会社与题材标签。
- **真实严谨的统计口径**
  - **活跃日均 vs 自然日均分离**：主指标展示真实游玩强度（总时长 ÷ 活跃天数），副标签按当期已过自然日计，进行中周期绝不被未来日期稀释。
  - **诚实比例映射**：所有占比/覆盖率进度条均严格对应当期总时长的真实 `0%–100%` 比例，绝不将 `20%` 强行拉满为 `100%`。
  - **智能题材去噪**：自动过滤 `Galgame / PC / ADV / 汉化` 等平台通用噪音词，并自动剔除与制作会社重名的冗余标签。
- **丝滑联动与稳健架构**
  - **直达详情页**：点击任意作品封面或排行卡片，直接通过 PotatoVN 公开导航接口跳转对应游戏详情页。
  - **纯离线零外部依赖**：不加载任何外部 CDN 字体、图标或脚本，断网秒开、100% 本地只读统计，零隐私数据外传。
  - **严格线程安全与 MSIX 沙盒兼容**：UI 注册与导航全程经 `InvokeOnMainThread` 调度；WebView2 显式绑定 `LocalState\PluginData\PlayReport\WebView2` 独立可写目录；导出长图兼容原生 `FileSavePicker` 主窗口句柄绑定与本地「图片 / 下载」目录自动兜底保存。

---

## 安装与使用

### 方式一：通过 PotatoVN 插件商店安装
在 PotatoVN 客户端内打开 **插件 → 插件商店**，搜索 **「游玩报告」** 一键安装即可。

### 方式二：通过 Release 压缩包本地导入
1. 前往本仓库 **[Releases](../../releases)** 下载最新的 `PotatoVN-PlayReport.pvnplugin.zip`（或 `PotatoVN-PlayReport.zip`）。
2. 打开 PotatoVN → **插件** 页面 → 点击 **添加插件（本地压缩包）** 并选择该 `.zip` 文件。
3. 导入后点击左侧导航栏 **「游玩报告」** 即可使用。

### 方式三：开发者目录加载（适合二次开发）
1. 在 PotatoVN **设置** 中开启开发者模式。
2. 编译本项目后，在 **插件** 页面点击 **添加插件（开发者）**，选择输出目录 `dist\PotatoVN-PlayReport`。

---

## 从源码构建

### 环境要求
- Windows 10 (1809+) / Windows 11
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)（或 .NET 9 / 10 SDK）
- PowerShell 5.1+ 或 PowerShell 7+

### 克隆与一键打包

本项目通过 Git Submodule 引用官方公开契约库 `GalgameManager.WinApp.Base`，请使用 `--recurse-submodules` 克隆：

```powershell
git clone --recurse-submodules https://github.com/Fl4tsnark/PotatoVN-PlayReport.git
cd PotatoVN-PlayReport
powershell -ExecutionPolicy Bypass -File .\build-package.ps1
```

构建完成后将生成：
- `artifacts\PotatoVN-PlayReport.pvnplugin.zip`：标准插件中心上传包 / 本地导入包
- `dist\PotatoVN-PlayReport.zip`：本地压缩包导入文件
- `dist\PotatoVN-PlayReport\`：开发者模式加载目录

> **兼容无子模块快速构建**：若未拉取子模块但本机已安装 PotatoVN 客户端，`build-package.ps1` 会自动探测本机 MSIX 宿主公开程序集完成构建，也可手动传入 `-PotatoVnInstallDir "<path>"`。

### 自定义插件 GUID（插件中心上架适配）

若在 [PotatoVN 插件中心](https://plugin.potatovn.net/) 创建插件后分配了新的官方 GUID，只需同步更新以下两处后重新执行 `build-package.ps1`：
1. `Plugin.cs` 中的 `PluginId` 常量
2. `PotatoVN.PlayReport.Plugin.csproj` 中的 `<PluginId>` 属性（程序集名称会自动生成为规范的 `A{PluginId}`）

---

## 项目结构

```text
PotatoVN-PlayReport/
├── Models/
│   └── ReportModels.cs          # 前后端传输 DTO 与游戏快照模型
├── Services/
│   ├── HostGameExtractor.cs     # UI 线程安全的游戏库只读快照提取器
│   └── PlayReportAnalytics.cs   # 周/月/年聚合统计、热力图分位数与标签去噪引擎
├── UI/
│   └── PlayReportPage.cs        # WinUI 3 + WebView2 离线虚拟主机与导出桥接页
├── web/
│   ├── index.html               # Bento Grid 语义化视图骨架
│   ├── styles.css               # 深浅双主题设计令牌与响应式网格样式
│   ├── app.js                   # 周/月/年视图渲染、封面光晕提取与丝滑浮层交互
│   └── poster-export.js         # 纯离线 2x HTML5 Canvas 杂志感总结长图绘制引擎
├── PotatoVN/                    # 官方 PotatoVN 子模块 (GalgameManager.WinApp.Base)
├── Plugin.cs                    # IPlugin & IPluginSetting 插件入口与侧边栏注册
├── PotatoVN.PlayReport.Plugin.csproj
├── PotatoVN.PlayReport.sln
└── build-package.ps1            # 跨环境一键编译与插件包生成脚本
```

## 开源许可

本项目基于 [MIT License](LICENSE) 开源。
