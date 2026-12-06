// =====================================================================
// 六合彩图库论坛 / 嘉诚科技多合一系统 - 后端入口
// =====================================================================
const express = require('express');
const session = require('express-session');
const path = require('path');
const config = require('./config');

const app = express();

// 会话
app.use(session({
  name: '.jcvip.Session',
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: true,
  cookie: { httpOnly: true, maxAge: 8 * 60 * 60 * 1000 }
}));

// 解析请求体
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 请求体归一化：把表单未提交的字段(undefined/null)统一为空串，
// 避免写入 NOT NULL 列时出现 "Column 'xxx' cannot be null"
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    for (const k of Object.keys(req.body)) {
      if (req.body[k] === undefined || req.body[k] === null) req.body[k] = '';
    }
  }
  next();
});

// 静态资源
app.use(express.static(path.join(__dirname, 'public')));
// layui 映射（页面引用 /layui/...，实际位于 public/admin/layui/...）
app.use('/layui', express.static(path.join(__dirname, 'public/admin/layui')));
// admin 静态资源
app.use('/admin', express.static(path.join(__dirname, 'public/admin')));

// 前端生产构建产物托管（web/dist，若已构建则一个端口跑通前后端）
const webDist = path.join(__dirname, '../../web/dist');
app.use(express.static(webDist));

// ===== 路由 =====
app.use('/Home', require('./routes/home'));
app.use('/Systeam', require('./routes/systeam'));
app.use('/CMS', require('./routes/cms'));
app.use('/Cms', require('./routes/cms'));
app.use('/Traffic', require('./routes/traffic'));
app.use('/api', require('./routes/api'));

// 首页重定向到后台（前台由 /web 或前端 dev server 提供）
app.get('/', (req, res) => res.redirect('/Home/jcvipadmin'));

// SPA 回退：非 API/Home/Systeam/CMS/Traffic 路径回退到前端 index.html
const fs = require('fs');
const spaIndex = path.join(webDist, 'index.html');
app.get(/^\/(?!api\/|Home|Systeam|CMS|Cms|Traffic|layui|admin|Content).*/, (req, res) => {
  if (fs.existsSync(spaIndex)) {
    res.sendFile(spaIndex);
  } else {
    res.status(404).send('Not Found (前端未构建，请先运行 web 目录 npm run build)');
  }
});

// 404
app.use((req, res) => {
  res.status(404).send('Not Found');
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ code: 1, msg: '服务器内部错误: ' + err.message, data: null });
});

app.listen(config.port, () => {
  console.log(`[jcvip-server] 后端已启动: http://127.0.0.1:${config.port}`);
  console.log(`[jcvip-server] 后台入口: http://127.0.0.1:${config.port}/Home/jcvipadmin`);
});

// 全局未捕获异常处理，避免单个请求错误导致进程退出
process.on('unhandledRejection', (err) => {
  console.error('[unhandledRejection]', err && err.message);
});
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err && err.message);
});
