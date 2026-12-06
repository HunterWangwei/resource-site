# 交接文档（HANDOVER）

> 本文档用于把当前工作状态完整交接给新会话/新窗口。
> 最后更新：2026-12-05

---

## 一、项目定位

**项目名**：六合资料站复刻（目录名）
**任务来源**：仿写目标站点 `http://204.0.57.174:1111`（前台）+ `http://204.0.57.174:5239/Home/jcvipadmin`（后台）。

**目标站点技术栈（逆向结论）**：
- 前台：Vue 2 + Vant（移动端 H5，uni-app/webpack 打包）
- 后台：ASP.NET Core (Kestrel) + layui
- 后台系统名：「嘉诚科技 · 多合一系统」

**复刻版技术栈**：
- 前台：Vue 3 + Vite + Vant 4
- 后台：Node.js + Express + layui 2.9
- 数据库：**MySQL**（实际用 MariaDB 11.4 便携版，完全兼容 MySQL 语法）

---

## 二、当前运行状态（已验证）

| 服务 | 地址 | 状态 |
|------|------|------|
| MariaDB | `127.0.0.1:3306` | ✅ 运行中 |
| 后端（含后台管理 + 生产前端托管） | `http://127.0.0.1:5239` | ✅ 运行中 |
| 前端 dev server | `http://localhost:5173` | ✅ 运行中 |

### 访问入口

| 入口 | 地址 |
|------|------|
| 前台（开发） | `http://localhost:5173` |
| 前台（生产，后端托管 dist） | `http://127.0.0.1:5239/record` 等前端路由 |
| 后台管理 | `http://127.0.0.1:5239/Home/jcvipadmin` |

### 后台登录（两步验证）

```
用户名：ceshi
密码：  ceshi
安全码：ceshi5201314
```

> 安全码留空时只需账号密码即可登录（已实现）。注意：测试「用户管理」编辑功能时容易把安全码覆盖成空，需留意。

### 数据库连接

```
host: 127.0.0.1
port: 3306
user: jcvip
pass: jcvip123456
db:   jcvip
(root 密码: root，仅初始化脚本使用)
```

---

## 三、目录结构

```
六合资料站复刻/
├── start.bat                  # 一键启动（DB+后端+前端）
├── init-db.bat                # 初始化数据库（导入全部 seed）
├── README.md                  # 项目说明
├── HANDOVER.md                # 本文档
├── sql/
│   ├── schema.sql             # 表结构（26 张表）
│   ├── seed.sql               # 管理员/菜单/彩种/生肖年份/论坛/公告/微信/导航
│   ├── seed_cms_type.sql      # 242 个资料类型（含 category 分类）
│   ├── seed_extra.sql         # 分享/广告/白名单/生肖图/图库/模板/开奖时间
│   ├── seed_opendata.sql      # 真实开奖数据（香港811期 + 澳门2453期）
│   └── seed_zodiac_real.sql   # 真实生肖/五行映射（2020-2026）
├── server/                    # 后端
│   └── src/
│       ├── index.js           # 入口（含 SPA 回退、静态托管、body 归一化）
│       ├── config.js          # 端口/数据库/会话配置
│       ├── db.js              # MySQL 连接池（含 undefined→'' 安全化）
│       ├── util.js            # 工具函数
│       ├── middleware/auth.js # requireLogin / checkLoginStatus
│       ├── routes/
│       │   ├── home.js        # 登录（两步）/主框架/菜单
│       │   ├── systeam.js     # 系统管理模块
│       │   ├── cms.js         # 彩票管理/资料/模板/图库/同步开奖
│       │   ├── traffic.js     # 流量/IP封禁
│       │   └── api.js         # 公开 API（前端调用）
│       └── public/
│           ├── admin/         # 后台 UI（layui）
│           │   ├── login.html / main.html / welcome.html
│           │   ├── common.js  # 通用 CRUD 引擎（关键文件）
│           │   ├── layui/     # layui 2.9 + 图标字体
│           │   └── pages/     # 34 个管理页面
│           └── static/        # 图库占位图 / 号码球图
├── web/                       # 前端
│   ├── vite.config.js         # /api /Traffic /static/gallery 代理到 5239
│   ├── public/static/
│   │   ├── img/               # 49 张号码球 PNG（从原站下载）
│   │   └── gallery/           # 8 张图库占位 SVG
│   └── src/
│       ├── App.vue            # 全局框架（TabBar/公告/微信浮窗/返回栏/主题）
│       ├── main.js            # Vant + @vant/icons 注册
│       ├── api/index.js       # axios 封装（含防缓存时间戳）
│       ├── router/index.js    # 13 条路由
│       ├── components/NumberBall.vue  # 桌球样式号码球（CSS 波色球）
│       └── views/             # Home/Record/Video/Gallery/Zoushi/Forum/
│                              # LotteryHelper/Login/Cesu/ShareUrl/Maintenance...
├── _tools/                    # MariaDB 便携版（非交付物）
└── _recon/                    # 逆向分析产物、临时脚本（非交付物）
```

---

## 四、当前数据现状

| 表 | 数量 | 说明 |
|----|------|------|
| `cms_opendata` | 3729 | 开奖数据（香港 811 + 澳门 2453 + 新澳门 338 + 香港特码 127） |
| `cms_type` | 242 | 资料类型，含 `category` 分类字段 |
| `cms_content` | 243 | 资料内容（242 条为各类型最新期内容，按类型语义生成） |
| `cms_forum` | 3 | 论坛导航（⚠️ 用户已从 16 条删到 3 条，属正常操作） |
| `cms_forumtuku` | 8 | 图库（均带 `/static/gallery/*.svg` 占位图） |
| `cms_game` | 5 | hk6 / am6 / xam6 / hktj / **test**（用户新建的测试彩种） |
| `sys_menu` | 52 | 8 个一级菜单组 |
| `cms_shengxiao_num` | 84 | 生肖映射（2020-2026 共 7 年 × 12 生肖） |
| `cms_template` | 2 | 模板 |

### 资料类型分类（11 组，自动归类）

生肖类 46 / 肖码组合 34 / 平特复式 27 / 单双波色 26 / 绝杀类 22 / 六合神话系列 20 / 名家推荐 18 / 号码类 14 / 尾数类 12 / 玄机解特 12 / 头数类 11

### 后台菜单结构（8 组）

```
前端内容 (9)   ← 前端各页面对应的管理入口（集中放最前）
系统管理 (13)
彩票管理 (9)
彩票资料 (1)   ← 「资料管理（242种）」单一入口，页面内按分类组织
手动资料 (1)
用户管理 (3)
模板管理 (4)
流量管理 (4)
```

---

## 五、采集接口（重要）

从运营站点 `https://4849op.top` 逆向出的真实开奖接口（后端域名 `k496677.top`）：

| 用途 | 接口 |
|------|------|
| **历史开奖（同步用）** | `/api/history/getHistory?year=YYYY&type=N` |
| 最新一期 | `/api/xtlhc/hongkong_last` `/macau_last` `/index_last` |
| 彩票资料 | `/api/ziliao2` `/api/ziliao3` `/api/ziliao7` `/getAllZiliaoData` |
| 站点配置 | `/api/index/getSiteConfig` |
| 广告 | `/api/index/getAdvBySite?type=2&tab_type=N` |

`type` 参数：`1`=新澳门加时彩、`2`=澳门六合彩、`3`=香港六合彩

已配置到 `cms_game.api_url`（`{year}` 占位符自动替换当前年份）：
```
hk6  → https://k496677.top/api/history/getHistory?year={year}&type=3
am6  → https://k496677.top/api/history/getHistory?year={year}&type=2
xam6 → https://k496677.top/api/history/getHistory?year={year}&type=1
hktj → https://k496677.top/api/history/getHistory?year={year}&type=3
```

**返回格式**（同步逻辑已兼容全部）：
```jsonc
// A. 历史数组（code===0）
{"code":0,"data":[{"turn":"2026338","openTime":"2026-12-04",
  "numbers":[{"num":"02","sx":"蛇","color":"red","index":0}, ...共7个]}]}

// B. 最新一期（code===1）
{"code":1,"data":{"last_data":{"expect":"2026127","code1":"06",..."code7":"46",
  "openTime":"2026-12-04 05:55:54"}}}

// C. data.list / data.rows 通用格式
```

⚠️ 香港历史接口的 `turn` 是当年序号（如 `"127"`），已做期号规范化补成 `2026127`。
⚠️ 备用域名（bundle 里看到）：`w4949oo.top`。若主域名失效，改 `api_url` 即可。

---

## 六、已修复的问题清单（避免重复踩坑）

| # | 问题 | 根因 | 修复方式 |
|---|------|------|----------|
| 1 | 后台登录点"下一步"没反应 | layui 实际在 `/admin/layui/`，页面引用 `/layui/` → 404 | index.js 加静态映射 `app.use('/layui', ...)` |
| 2 | 所有列表页操作列空白 | `common.js` 用 `document.body.innerHTML = ...` 覆盖 body，清掉了 `#opBar` 模板 | 改为 `appendChild` 追加，并内置兜底 opBar 模板 |
| 3 | 保存表单报 `Column 'xxx' cannot be null` | 表单未提交的字段是 `undefined`，写 NOT NULL 列报错 | `db.js` 加 `safeParams()`：`undefined → ''`（保留 null 语义） |
| 4 | 行内编辑报错/无效 | `updateFData`/`updateFGames` 传的是 `lotteryNo`，DB 列是 `lottery_no` | 加前端字段名 → DB 列名映射表 |
| 5 | `/CMS/TrafficIPBan` 500 | 缺 `trafficipban.html` | 补页面文件 |
| 6 | 模板列表 `parsererror` | 页面路由 `/TemplateList` 与数据接口 `/TemplateList` **同名**，页面路由在前 → 接口返回 HTML | 数据接口改名 `/TemplateDataList`，两个页面 `listUrl` 同步改 |
| 7 | 模板页面中文乱码 | PowerShell 批量替换把文件写成 UTF-8 BOM 且内容被 GBK 破坏 | 用编辑工具完整重写两个文件 |
| 8 | `cms.js` 中文全毁、后端起不来 | PowerShell 正则替换破坏 UTF-8 中文 | 用编辑工具完整重写 `cms.js` |
| 9 | 前台子页面无法返回上一页 | 无返回栏 | App.vue 加 sticky 返回栏（`showBack` 计算属性 + `router.back()`） |
| 10 | TabBar 点"首页"回不去 | 手写 `active`/`@change` 状态同步有竞态 | 改用 Vant `route` 模式（`<van-tabbar route>` + `<van-tabbar-item to>`） |
| 11 | 号码球不好辨认 | 用 49 张 PNG 小图显示 | 改为 **CSS 桌球样式**（波色渐变 + 白色数字 + 高光） |
| 12 | 后台发布后前端看不到更新 | keep-alive 缓存 + 浏览器缓存 | 首页加 `onActivated` 刷新 + API 加 `_t=Date.now()` |
| 13 | 前后端图标缺失 | layui 图标字体未下载；Vant 4 图标需单独引入 | 下载 layui `font/iconfont.*` 5 个文件；装 `@vant/icons` + `less` |
| 14 | 242 个资料菜单平铺 | 设计错误 | 改为单一入口「资料管理（242种）」，页面内按分类（下拉+chips+搜索）组织 |
| 15 | 资料内容各分类看起来一样 | ① layui `where` 写成函数（参数丢失，永远返回全量）② 242 条内容用同一模板 | ① 改 `where` 为对象 ② 按类型语义重新生成（解析"三肖""12码""七肖"等数量，不同类型不同模板） |
| 16 | 删了安全码仍强制要填 | 后端 `else` 分支无条件校验安全码 | 改为 `else if (user.security_code)`，两者皆空则直接登录；登录页加 `res==='1'` 分支 |
| 17 | 私彩开奖"新增没反应" | 后端接口正常；`common.js` 弹窗取值选择器 + 浏览器缓存旧版 | 加 `.last()` 兜底；31 个页面 `common.js` 加 `?v=20261205b` 版本号 |
| 18 | 找不到前端数据的后台入口 | 入口分散（图库藏在"模板管理"下） | 新增「前端内容」一级菜单组（9 项），集中所有前端数据入口 |

---

## 七、重要注意事项（务必遵守）

### 1. 绝对不要用 PowerShell 正则批量修改中文源码文件

本会话有两次事故（问题 #7、#8）都源于此。PowerShell 默认编码会破坏 UTF-8 中文。

**正确做法**：用编辑工具（write/edit）直接写文件。需要批量时用 Node 脚本。

### 2. layui 相关坑

- layui 文件实际位置：`server/src/public/admin/layui/`，页面引用 `/layui/...`，靠 index.js 的静态映射桥接
- `layui.use` 的 `layer.open` 返回 index，弹窗 DOM id 是 `layui-layer{index}`
- layui table 的 `where` **必须传对象**，不能传函数
- 行内工具栏用 `cols` 里的 `toolbar: '#opBar'`，模板 `<script type="text/html" id="opBar">` 必须在页面 DOM 中（这就是问题 #2 的教训）

### 3. 路由撞名检查

Express 路由按注册顺序匹配。**页面路由和数据接口不能同名**。
目前 `cms.js` 的页面路由（`pages` 对象）和数据接口（`router.get/post`）已无冲突，但新增时要注意。

### 4. `_tools/` 和 `_recon/` 不是交付物

- `_tools/`：MariaDB 便携版（约 500MB）
- `_recon/`：逆向分析产物 + 临时脚本，可随时删除

交付时只需要：`sql/`、`server/`、`web/`、`README.md`、`HANDOVER.md`、`start.bat`、`init-db.bat`

### 5. 生产部署

前端 `npm run build` 后，后端会自动托管 `web/dist`（index.js 里有 SPA 回退），一个 5239 端口即可跑通前后端。

---

## 八、待办 / 可优化项

- [ ] 私彩开奖（`cms_handopen`）与开奖记录（`cms_opendata`）是两套数据，前端 `/record` 只读后者。如需手工录入直接上前端，用「同步开奖 → 手动录入开奖」（写 `cms_opendata`）
- [ ] 视频管理（`/CMS/Video`）目前 0 条数据，需自行添加
- [ ] 图库 8 张为 SVG 占位图，可换成真实图片
- [ ] 论坛导航用户已删到 3 条，如需恢复可从 `sql/seed.sql` 重新导入 16 条
- [ ] 「同步开奖」依赖外部接口 `k496677.top`，域名可能变更
- [ ] 未做自动化测试
- [ ] 前端未做移动端真机适配验证

---

## 九、常用命令

### 启动全部服务

```bat
start.bat
```

### 单独启动

```bash
# 数据库
_tools\mariadb\mariadb-11.4.4-winx64\bin\mysqld.exe --datadir=_tools/mariadb/data --port=3306 --bind-address=127.0.0.1

# 后端
cd server && npm start

# 前端
cd web && npm run dev
```

### 重新初始化数据库

```bat
init-db.bat
```

### 前端生产构建

```bash
cd web && npm run build
```

### 数据库查看

```bash
_tools\mariadb\mariadb-11.4.4-winx64\bin\mysql.exe --host=127.0.0.1 --port=3306 --user=root --password=root --default-character-set=utf8mb4 -e "USE jcvip; SHOW TABLES;"
```

---

## 十、后端 API 一览（供新会话参考）

### 公开 API（`/api/*`，前端调用）

| 路径 | 说明 |
|------|------|
| `/api/system/sysconfig` | 系统配置 + 微信/企业微信 |
| `/api/user/getSysInfo` | 系统信息 |
| `/api/forum/list` `/api/forum/detail` | 论坛导航 |
| `/api/open/data` `/api/game/list` `/api/open/time` | 开奖数据/彩种/开奖时间 |
| `/api/notice/list` `/api/nav/list` | 公告/导航 |
| `/api/cms/types` `/api/cms/list` | 资料类型/内容 |
| `/api/gallery/list` `/api/gg/list` | 图库/广告 |
| `/api/shengxiao/list` `/api/wuxing/list` | 生肖/五行 |
| `/api/yearzodiac/list` `/api/share/list` | 年份生肖图/分享 |
| `/api/ping.txt` | 探活 |

### 后台接口（`/CMS/*` 主要）

| 路径 | 说明 |
|------|------|
| `GET /CMS/GameList` · `POST /CMS/saveGame` · `/delGame` · `/updateFGames` | 彩种 CRUD |
| `GET /CMS/OpenDataList` · `POST /CMS/updateFData` · `/saveOpenData` · `/DelData` | 开奖数据 |
| `POST /CMS/syncOpenData` | 同步开奖（读 `cms_game.api_url`） |
| `GET /CMS/CmsCategories` · `/CmsTypesByCategory` · `/CmsTypeSearch` | 资料分类/类型 |
| `GET /CMS/CMSList` · `POST /CMS/saveCMS` · `/delCMS` | 资料内容 CRUD |
| `POST /CMS/GenerateCMSByPeriod` | 按期号批量生成资料 |
| `GET /CMS/ForumList` · `POST /CMS/saveForum` · `/delForum` | 论坛导航 CRUD |
| `GET /CMS/ForumtukuList` · `/saveForumtuku` · `/delForumtuku` | 图库 CRUD |
| `GET /CMS/VideoList` · `POST /CMS/saveVideo` | 视频 CRUD |
| `GET /CMS/TemplateDataList` · `POST /CMS/saveTemplate` · `/delTemplate` | 模板 CRUD（注意：不是 `/TemplateList`） |
| `POST /CMS/saveHandOpen` · `GET /CMS/HandOpenList` · `/delHandOpen` | 私彩开奖 |

### 系统管理接口（`/Systeam/*`）

`/getSysConfig` `/saveSysConfig` `/NoticeList` `/saveNotice` `/delNotice` `/WxList` `/saveWx` `/delWx` `/QyWxList` `/saveQyWx` `/delQyWx` `/daohangList` `/saveNav` `/delNav` `/baimingdanList` `/saveWhitelist` `/delWhitelist` `/FenxiangList` `/saveShare` `/delShare` `/GGList` `/saveGG` `/delGG` `/UserList` `/saveUser` `/delUser` `/UserLogList` `/RobotList` `/saveRobot` `/delRobot` `/shengxiaotuList` `/saveYearZodiac` `/delYearZodiac` `/MenuList` `/saveMenu` `/delMenu` `/CMSTypeList` `/saveCMSType` `/delCMSType` `/GoogleAuthInfo` `/saveGoogleAuth`