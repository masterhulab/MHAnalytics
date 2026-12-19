# MHAnalytics

<div align="center">

![MHAnalytics](https://socialify.git.ci/masterhulab/mhanalytics/image?description=1&font=Inter&language=1&name=1&owner=1&pattern=Circuit%20Board&theme=Auto)

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-orange.svg?logo=cloudflare)](https://pages.cloudflare.com)
[![D1 Database](https://img.shields.io/badge/Cloudflare-D1-orange.svg?logo=cloudflare)](https://developers.cloudflare.com/d1/)
[![Hono](https://img.shields.io/badge/Framework-Hono-E36002.svg?logo=hono)](https://hono.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg?logo=typescript)](https://www.typescriptlang.org/)

[English](README_EN.md) | [中文](README.md)

</div>

**MHAnalytics** 是一个基于 **Cloudflare Pages Functions** 与 **D1 Database** 构建的轻量级、隐私友好型网站分析工具。

设计上开箱即用：通过 GitHub 一键部署到 Cloudflare Pages 后，所有常用配置均可直接在环境变量或内置管理后台 `/admin` 完成，无需修改业务代码。

## 核心特性

- **无服务器 & 免费层友好**：运行于 Cloudflare 全球边缘网络（Pages Functions + D1），冷启动极快、适配免费额度。
- **隐私优先**：零 Cookie，不持久化个人身份信息；服务端基于每日本地零点轮换的 `SHA-256` 会话哈希计算 UV，同时尊重浏览器 `Do Not Track`（DNT）。
- **抗拦截采集**：使用通用路径 `/api/event`、`/api/info` 及 `/tracker.js`（兼容别名 `/main.js`），客户端采集脚本**零第三方依赖**。
- **全面可视化仪表盘**：支持实时在线人数、PV/UV、跳出率、人均浏览页数、平均停留时长与**周期环比徽章**，单 Y 轴流量趋势图、热门页面、访问渠道、来源域名、本地化国家/地区全称、**自定义事件排行**、设备类型、操作系统及浏览器分布；支持多域名筛选、7 档时间范围、**CSV / JSON 导出菜单**及快捷接入代码弹窗；UI 采用 Tailwind CSS、Chart.js、Inter 字体与 `flag-icons` CDN，品牌/功能图标内联 SVG 本地渲染。
- **内置管理后台 (`/admin`)**：支持在线可视化修改站点名称、带城市提示的 **UTC 时区选择**、CORS 白名单、9 项模块显隐开关（含自定义事件）、**一键复制接入代码**、IP/路径过滤规则、自定义键值变量，以及**实时数据库概览**、可选保留期（30/90/180/365 天）清理、清空与 D1 查询优化（`PRAGMA optimize`）。
- **双语与主题自适应**：全站（仪表盘 + 管理后台）支持中/英文一键切换及浅色/深色玻璃拟态主题同步。
- **D1 性能优化**：统计查询与写入使用 `db.batch()` 单次往返批处理，结合内存 TTL 缓存与 `waitUntil` 异步写入。
- **安全加固**：内置严格 CSP 响应头、恒定时间密钥比对、支持通配符的 CORS 校验、CSV 公式注入防护；在未配置 `API_KEY` 时主动锁定破坏性与导出接口（返回 `403` 提示先配置密钥）。

## 快速部署 (Cloudflare Pages + D1)

### 1. 准备与连接仓库

1. **Fork** 本仓库到你的 GitHub 账号。
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)，进入 **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**。
3. 选择你 Fork 的仓库：
   - **Framework preset**：`None`
   - **Build command**：留空
   - **Build output directory**：`.`（或 `public`）
4. 点击 **Save and Deploy** 完成首次部署。

### 2. 创建并绑定 D1 数据库

1. 在 Cloudflare 控制台 **Storage & Databases** -> **D1 SQL Database** 中新建数据库（例如 `analytics-db`）。
2. 进入你的 Pages 项目 **Settings** -> **Bindings**（或 **Functions**），添加 **D1 database**：
   - **Variable name**：`DB`
   - **D1 database**：选择刚创建的数据库
3. 重新部署一次项目使绑定生效。

### 3. 初始化表结构

在本地安装依赖后执行（或直接在 Cloudflare D1 Console 中运行 `schema.sql` 内容）：

```bash
npx wrangler d1 execute analytics-db --remote --file=./schema.sql
```

### 4. 配置密钥并开始使用

建议前往 `https://your-project.pages.dev/admin` 或直接在 Cloudflare Pages 环境变量中设置 `API_KEY`，以保护仪表盘与后台管理数据。

## 配置说明

支持两级配置覆盖，优先级为：**管理后台数据库设置 (`/admin`) > 环境变量 > 默认值**。

| 变量名            | 描述                                                      | 示例 / 默认值                            |
| :---------------- | :-------------------------------------------------------- | :--------------------------------------- |
| `API_KEY`         | **(强烈推荐)** 访问仪表盘与管理接口的密钥。               | `your-secret-key`                        |
| `ALLOWED_ORIGINS` | CORS 允许上报的来源，逗号分隔，支持 `*` 或域名/协议通配符。 | `https://example.com,https://*.blog.com` |
| `TZ_OFFSET`       | 时区偏移量（小时，范围 `-12` ~ `14`）。                   | `8`（默认 UTC+8）                        |
| `IGNORE_IPS`      | 忽略统计的 IP 列表（逗号分隔）。                          | `127.0.0.1, 192.168.1.1`                 |
| `IGNORE_PATHS`    | 忽略统计的路径前缀（逗号分隔）。                          | `/admin, /preview`                       |
| `SITE_NAME`       | 仪表盘与管理后台显示的站点标题。                          | `MHAnalytics`                            |
| `AUTHOR_NAME`     | 页脚与导航副标题显示的作者名称。                          | `masterhulab`                            |

> **提示**：通过 Cloudflare Dashboard 修改环境变量后需重新部署生效；通过 `/admin` 修改的设置将在缓存过期（最多 60 秒）或保存后立即生效。

## 客户端集成

### 1. 基础埋点脚本

在目标网站的 `<head>` 或 `<body>` 中引入以下脚本（将域名替换为你的部署地址）：

```html
<script defer src="https://your-analytics-project.pages.dev/tracker.js"></script>
```

如使用独立自定义域名或反代路径，可通过 `data-endpoint` 指定上报地址：

```html
<script
  defer
  src="https://your-analytics-project.pages.dev/tracker.js"
  data-endpoint="https://analytics.yourdomain.com/api/event">
</script>
```

脚本内置支持 SPA 路由切换（`pushState` / `replaceState` / `popstate`）及页面离开时的停留时长更新。

### 2. 自定义事件跟踪

脚本加载后会在全局暴露 `window.mh.track` 方法：

```js
window.mh?.track('signup', { plan: 'pro' });
```

### 3. 页面公开统计徽章

在 HTML 中添加 `data-mh-stat` 属性（连字符与下划线写法均兼容），脚本会自动填充当前页或全站计数：

```html
当前页 PV: <span data-mh-stat="pv">-</span>
当前页 UV: <span data-mh-stat="uv">-</span>
今日页 PV: <span data-mh-stat="page-today-pv">-</span>
全站总 PV: <span data-mh-stat="site-pv">-</span> <!-- 也兼容 site_pv -->
全站总 UV: <span data-mh-stat="site-uv">-</span> <!-- 也兼容 site_uv -->
全站今日 PV: <span data-mh-stat="site-today-pv">-</span>
```

同时兼容旧版固定 `id` 写法：`mh_page_pv`、`mh_page_uv`、`mh_site_pv`、`mh_site_uv`、`mh_today_pv`、`mh_today_uv`。

## API 接口

需要认证的接口支持在请求头中传入 `Authorization: Bearer <API_KEY>`（推荐）或 `X-API-Key: <API_KEY>`。

| 接口路径                     | 方法   | 认证要求          | 说明                                               |
| :--------------------------- | :----- | :---------------- | :------------------------------------------------- |
| `/api/event`                 | `GET` / `POST` | 无（受 CORS/过滤保护） | 上报页面访问、停留时长更新及自定义事件             |
| `/api/info?url=<URL>`        | `GET`  | 无                | 获取指定页面与全站的 PV / UV / 今日统计            |
| `/api/stats`                 | `GET`  | 若已配置 `API_KEY` | 获取仪表盘汇总、趋势及明细（`range`, `domain`）    |
| `/api/admin/settings`        | `GET` / `POST` | 若已配置 `API_KEY` | 读取或批量更新系统配置                             |
| `/api/admin/settings/:key`   | `DELETE` | 若已配置 `API_KEY` | 删除指定配置变量                                   |
| `/api/admin/cleanOldData`    | `POST` | **必须已配置 Key** | 清理超过 `days` 天的数据（服务端限制最少保留 7 天） |
| `/api/admin/clearData`       | `POST` | **必须已配置 Key** | 清空 `visits` 表全部记录                           |
| `/api/admin/optimize`        | `POST` | **必须已配置 Key** | 执行 `PRAGMA optimize`                             |
| `/api/admin/export`          | `GET`  | **必须已配置 Key** | 导出报表（`range`, `domain`, `format=csv\|json`）  |

> **安全策略说明**：即使尚未设置 `API_KEY`，所有破坏性操作及数据导出接口也会返回 `403`（`API_KEY_NOT_CONFIGURED`）提示先前往 `/admin` 或环境变量配置密钥，确保新部署站点不会暴露历史访问日志或遭遇误清空。

## 本地开发与测试

```bash
# 1. 安装依赖
npm install

# 2. TypeScript 严格类型检查
npm run lint

# 3. 运行基于 SQLite 内存引擎的完整测试套件（无需 Cloudflare 账号）
npm test

# 4. 一键初始化本地 D1 表结构并灌入 1000 条模拟访问数据（可选）
npm run seed

# 5. 启动本地开发服务器 (默认 http://localhost:8788)
npm run dev
```

## 项目结构

```text
├── .github/workflows/
│   └── ci.yml               # GitHub Actions 自动化 lint 与测试工作流
├── functions/
│   └── [[path]].ts          # Cloudflare Pages Functions 入口 (Hono 适配器)
├── scripts/
│   ├── generate_seed.js     # 生成测试种子数据 (seed.sql)
│   └── run_tests.js         # 跨平台编译并运行测试套件
├── src/
│   ├── admin.ts             # [View] 管理后台 HTML 渲染
│   ├── admin-css.ts         # [View] 管理后台样式
│   ├── admin-js.ts          # [View] 管理后台交互逻辑
│   ├── analytics.ts         # [Service] D1 统计查询、批处理与缓存服务
│   ├── controllers.ts       # [Controller] 请求校验、认证与路由控制器
│   ├── dashboard.ts         # [View] 仪表盘 HTML 渲染
│   ├── dashboard-css.ts     # [View] 仪表盘样式
│   ├── dashboard-js.ts      # [View] 仪表盘图表与前端交互
│   ├── icons.ts             # 精简内联 SVG 图标集
│   ├── index.ts             # [Router] Hono 应用入口、安全头与 CORS 中间件
│   ├── tracker.ts           # 零依赖客户端采集脚本 (tracker.js)
│   ├── types.ts             # TypeScript 类型定义
│   └── utils.ts             # 安全对比、Origin 校验、URL 脱敏与分类工具
├── tests/
│   └── app.test.js          # 单元测试、SQLite 集成测试与 SSR 脚本语法校验
├── schema.sql               # D1 数据库表与索引结构
├── wrangler.toml            # Wrangler 部署配置
├── tsconfig.json            # TypeScript 严格编译配置
├── tsconfig.test.json       # 测试构建配置
└── package.json             # 项目脚本与依赖清单
```

## 开源协议

[MIT License](LICENSE) © 2026 [masterhulab](https://github.com/masterhulab)
