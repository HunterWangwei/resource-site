# 六合彩图库论坛 / 嘉诚科技多合一系统（复刻版）

完全复刻原项目「六合彩图库论坛」的前后端功能，使用 **MySQL** 数据库，后端 Node.js + Express，前端 Vue 3 + Vite。

## 一、项目结构

```
六合资料站复刻/
├── sql/                          # 数据库脚本
│   ├── schema.sql                # 表结构（26 张表）
│   ├── seed.sql                  # 基础数据（管理员/菜单/彩种/生肖年份/论坛/公告/微信/导航）
│   ├── seed_cms_type.sql         # 242 个彩票资料类型
│   ├── seed_extra.sql            # 分享/广告/白名单/生肖图/图库/模板/开奖时间
│   ├── seed_opendata.sql         # 真实开奖数据（香港 811 期 + 澳门 2453 期）
│   └── seed_zodiac_real.sql      # 真实生肖/五行映射（2020-2026 全年份）
├── server/                       # 后端（Node.js + Express + mysql2）
│   └── src/
│       ├── index.js              # 入口
│       ├── config.js             # 配置（端口/数据库）
│       ├── db.js                 # MySQL 连接池
│       ├── util.js               # 工具函数
│       ├── middleware/auth.js    # 登录鉴权
│       ├── routes/
│       │   ├── home.js           # 登录/主框架/菜单
│       │   ├── systeam.js        # 系统管理模块
│       │   ├── cms.js            # 彩票管理/资料/模板/图库
│       │   ├── traffic.js        # 流量统计/IP封禁
│       │   └── api.js            # 公开 API（前端调用）
│       └── public/admin/         # 后台管理界面（layui）
├── web/                          # 前端（Vue 3 + Vite）
│   └── src/
│       ├── App.vue               # 全局框架（导航/公告/微信浮窗/皮肤/维护）
│       ├── router/               # 路由
│       ├── api/                  # API 封装
│       └── views/                # 页面（首页/开奖/图库/走势/论坛/助手等）
└── README.md
```

## 二、技术栈（与原项目对照）

| 模块 | 原项目 | 复刻版 |
|------|--------|--------|
| 前端 | Vue 2 + Vant（移动端 H5）| Vue 3 + Vite + **Vant 4** |
| 后端 | ASP.NET Core (Kestrel) | Node.js + Express |
| 数据库 | （原系统可替换） | **MySQL 8 / MariaDB** |
| 后台 UI | layui | layui 2.9（本地化） |

> 原项目前端为 Vue 2 + **Vant（移动端优先 H5）**，含底部 TabBar（首页/开奖历史/开奖直播/图库/走势图）、49 个生肖号码球、红蓝绿波色、微信/企业微信弹窗浮窗；复刻版使用 Vue 3 + Vant 4 完整还原这些视觉与交互，后端为 ASP.NET Core 换成 Node.js，数据库按需求使用 MySQL。

## 三、数据库

### 建库与导入

```bash
# 1. 启动 MySQL（本机已提供 MariaDB 便携版，兼容 MySQL 语法）
#    MariaDB 位于 _tools/mariadb/，root 密码：root，端口 3306
#    mysqld --datadir=_tools/mariadb/data --port=3306 --bind-address=127.0.0.1

# 2. 导入（使用 mysql 客户端 source 命令，避免编码问题）
mysql --host=127.0.0.1 --port=3306 --user=root --password=root --default-character-set=utf8mb4
> source sql/schema.sql;
> source sql/seed.sql;
> source sql/seed_cms_type.sql;
> source sql/seed_opendata.sql;
```

应用连接账号（已在 seed 阶段创建）：

```
用户：jcvip
密码：jcvip123456
数据库：jcvip
```

### 数据表（26 张）

- **系统**：sys_user（管理员）、sys_menu（菜单）、sys_config（系统设置）、sys_notice（公告）、sys_wx / sys_qywx（微信/企业微信）、sys_nav（导航）、sys_whitelist（白名单）、sys_share（分享）、sys_gg（广告）、sys_robot（机器人）
- **彩票**：cms_game（彩种）、cms_opendata（开奖数据）、cms_opentime（开奖时间）、cms_handopen（私彩开奖）、cms_shengxiao / cms_shengxiao_num（生肖）、cms_wuxing（五行）、cms_yearzodiac（年份生肖图）
- **资料/内容**：cms_type（资料类型，242 个）、cms_content（资料内容）、cms_forum（论坛列表）、cms_forumtuku（图库）、cms_template（模板）
- **流量/日志**：traffic_stat、traffic_daily、traffic_ipban、user_log

## 四、启动步骤

### 1. 启动数据库

```bash
# MariaDB 便携版
_tools\mariadb\mariadb-11.4.4-winx64\bin\mysqld.exe --datadir=_tools/mariadb/data --port=3306 --bind-address=127.0.0.1
```

### 2. 启动后端（端口 5239）

```bash
cd server
npm install
npm start        # node src/index.js
```

### 3. 启动前端（端口 5173，开发模式）

```bash
cd web
npm install
npm run dev      # 开发模式，已配置 /api 代理到 5239
```

**生产模式**（一个端口跑通前后端）：

```bash
cd web && npm run build     # 构建到 web/dist
cd ../server && npm start   # 后端自动托管 web/dist（SPA 回退已配置）
```

### 4. 访问

| 入口 | 地址 | 账号 |
|------|------|------|
| 前台（前端，开发） | http://localhost:5173 | - |
| 前台（前端，生产） | http://127.0.0.1:5239/record 等路由 | - |
| 后台管理 | http://127.0.0.1:5239/Home/jcvipadmin | ceshi / ceshi |

> 一键启动：运行根目录 `start.bat`（启动数据库+后端+前端 dev server）。
> 初始化数据库：运行根目录 `init-db.bat`。

## 五、后台登录

两步验证（还原原系统）：

1. **账号**：`ceshi`
2. **密码**：`ceshi`
3. **安全码**：`ceshi5201314`

登录后进入「嘉诚科技 · 多合一系统」主框架，左侧菜单共 **7 大模块**：

1. **系统管理**：菜单管理、**论坛导航管理**、系统设置、类目管理、机器人、导航管理、前端白名单、公告中心、广告寻宝、分享地址、年份生肖图、微信号管理、企业微信管理
2. **彩票管理**：彩种列表、生肖年份、号码生肖、号码五行、开奖时间、私彩开奖、开奖数据、开奖数据(新)、同步开奖

   > **开奖数据**（`/CMS/OpenData`）：双击单元格直接改「开奖号码 / 开奖时间」，顶部可按彩种筛选。
   > **同步开奖**（`/CMS/Tongbu`）：彩种表格支持**双击行内编辑**（名称 / 采集源URL / 开奖说明 / 隐藏状态）；每行「同步」按钮按该彩种采集源拉取；顶部「全部同步」「手动录入开奖」「新增彩种」。
   >
   > **已内置可用的真实采集源**（来自运营站点 `4849op.top` 的同源接口 `k496677.top`）：
   > - 香港六合彩：`https://k496677.top/api/history/getHistory?year={year}&type=3`
   > - 澳门六合彩：`https://k496677.top/api/history/getHistory?year={year}&type=2`
   > - 新澳门加时彩：`https://k496677.top/api/history/getHistory?year={year}&type=1`
   >
   > 支持两种返回格式：历史数组 `{code:0,data:[{turn,openTime,numbers:[{num}]}]}` 与最新一期 `{code:1,data:{last_data:{expect,code1..code7,openTime}}}`。`{year}` 占位符自动替换为当前年份。
3. **彩票资料**：242 种资料类型（3肖4尾、二码平特、四肖四码、平特一肖……六合神话系列）
4. **手动资料**：主页手动资料
5. **用户管理**：用户列表、用户日志、IP锁定管理
6. **模板管理**：模板列表、新增模板、图库列表、图库生成
7. **流量管理**：流量统计、每日统计、IP封禁管理、访客IP分析

## 六、前端功能

### 前端页面 ↔ 后台管理入口 对照表

后台菜单第一组 **「前端内容」** 集中了所有前端数据的管理入口：

| 前端页面 | 显示内容 | 后台管理入口 |
|----------|----------|--------------|
| 首页 · 开奖结果 | 各彩种最新一期 | 前端内容 → 首页·开奖数据 / 开奖同步 |
| 首页 · 论坛导航 | 16 个论坛站点 | 前端内容 → 首页·论坛导航 |
| 首页 · 通知公告 | 公告列表 | 前端内容 → 首页·公告 |
| 首页 · 微信客服浮窗 | 微信号/企业微信 | 前端内容 → 首页·微信客服 |
| 首页 · 生肖对照 | 生肖号码表 | 前端内容 → 首页·生肖图 / 彩票管理→号码生肖 |
| `/record` 开奖历史 | 开奖记录列表 | 前端内容 → 首页·开奖数据 / 开奖同步 |
| `/video` 开奖直播 | 视频列表 | 前端内容 → 视频管理 |
| `/gallery` 图库 | 图库缩略图 | 前端内容 → 图库管理 |
| `/zoushi` 走势图 | 走势+波色+生肖 | 前端内容 → 首页·开奖数据 |
| `/forum` 资料 | 242 种资料内容 | 前端内容 → 资料内容（或 彩票资料 → 具体类型） |
| 顶部/底部导航 | 节省栏 | 前端内容 → 首页·顶部导航 |

### 页面路由

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 最新开奖（号码球）+ 彩种切换 + 论坛导航 + 资料入口 + 生肖对照 |
| `/record/:id?` | 开奖历史 | 各彩种开奖记录（TabBar 第 2 项）|
| `/video/:id?` | 开奖直播 | 视频列表（TabBar 第 3 项）|
| `/gallery/:id?` | 图库 | 图片图库（TabBar 第 4 项）|
| `/gallery/detail/:id` | 图库详情 | 图库详情页 |
| `/zoushi/:id?` | 走势图 | 开奖走势 + 波色 + 生肖（TabBar 第 5 项）|
| `/lottery-helper` | 工具箱 | 生肖/五行对照表 |
| `/forum/:id?` | 论坛/资料 | 按资料类型查看 242 种资料 |
| `/login` | 登录 | 登录页 |
| `/cesu` | 测速 | 站点测速 |
| `/share-url` | 分享 | 分享地址列表 |
| `/maintenance` | 维护页 | 维护模式 |

**子页面返回**：除首页和 5 个 TabBar 主页面外，所有二级页面（图库详情、资料、工具箱、测速、分享等）顶部都会显示「← 返回」栏，可直接返回上一页。

全局能力：**底部 TabBar**（首页/开奖历史/开奖直播/图库/走势图）、**皮肤主题**（theme-bb111~bb666）、**维护模式**、**公告栏**、**微信/企业微信弹窗浮窗**、**桌球样式号码球**（波色红/蓝/绿）、**子页面返回栏**。

## 七、公开 API（前端调用）

| 路径 | 说明 |
|------|------|
| `/api/system/sysconfig` | 系统配置 + 微信/企业微信 |
| `/api/user/getSysInfo` | 系统信息（兼容原格式） |
| `/api/forum/list` `/api/forum/detail` | 论坛列表/详情 |
| `/api/open/data` | 开奖数据 |
| `/api/game/list` `/api/open/time` | 彩种/开奖时间 |
| `/api/notice/list` `/api/nav/list` | 公告/导航 |
| `/api/cms/types` `/api/cms/list` | 资料类型/资料内容 |
| `/api/gallery/list` `/api/gg/list` | 图库/广告 |
| `/api/shengxiao/list` `/api/wuxing/list` | 生肖/五行 |
| `/api/yearzodiac/list` `/api/share/list` | 年份生肖图/分享 |
| `/api/ping.txt` | 探活 |
| `/Traffic/Report` `/Traffic/CheckIpBan` | 流量埋点/IP封禁检查 |

## 八、真实数据说明

- **开奖数据（真实）**：香港六合彩 **811 期**（2020001–2026127）+ 澳门六合彩 **2453 期**（2020067–2026338），共 **3264 条**真实历史开奖记录，号码为「6 正码 + 1 特码」。数据来源 [marksixdata/marksix-draws-dataset](https://github.com/marksixdata/marksix-draws-dataset)（原始来源彩友圈 cyq369.com，CC BY 4.0）。
- **生肖/五行映射（真实）**：从真实数据集逐期提取，覆盖 2020–2026 共 7 个年份的号码→生肖映射，以及标准号码→五行映射（金10/木10/水9/火12/土8）。
- **资料类型**：242 个真实资料类型，完整还原原系统菜单（含「六合神话」「白小姐」「曾道人」「财神爷」等系列）。
- **资料内容**：242 条资料内容已按最新真实期号（2026127）填充，内容基于真实开奖号码生成。
- **论坛列表**：16 个真实论坛/资料站名称（财神论坛、通天论坛、澳门大三巴、118图库、六合宝典等）。
- 「同步开奖」功能支持配置采集源（`cms_game.api_url`）自动拉取实时开奖。
- 所有数据均可在后台进行增删改查，前端实时同步展示。

## 九、配置项（server/src/config.js）

| 环境变量 | 默认值 | 说明 |
|----------|--------|------|
| PORT | 5239 | 后端端口 |
| DB_HOST | 127.0.0.1 | 数据库地址 |
| DB_PORT | 3306 | 数据库端口 |
| DB_USER | jcvip | 数据库用户 |
| DB_PASSWORD | jcvip123456 | 数据库密码 |
| DB_NAME | jcvip | 数据库名 |
| SESSION_SECRET | jcvip-admin-secret-2026 | 会话密钥 |
| SYNC_SOURCE | （空） | 开奖采集源 |

## 十、注意事项

1. 数据库使用 MariaDB 11.4 便携版（`_tools/` 目录），与 MySQL 8 完全兼容；如使用自有 MySQL，只需改 `server/src/config.js` 的数据库连接即可。
2. 后台密码采用 `md5(密码 + 'jcvip@2026')` 散列，初始账号密码见上文。
3. 前端开发模式已配置 `/api` 代理到后端 5239，无需额外配置跨域。
4. 本项目为学习/技术复刻用途，彩票资料仅供娱乐参考。
