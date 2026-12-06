// =====================================================================
// 鉴权中间件
// =====================================================================
const { queryOne } = require('../db');

// 后台登录态检查
async function requireLogin(req, res, next) {
  if (req.session && req.session.adminUser) {
    return next();
  }
  // AJAX 请求返回 JSON
  if (req.xhr || req.headers.accept === 'application/json' || (req.query.format === 'json')) {
    return res.json({ code: 401, msg: '未登录或登录已过期', data: null });
  }
  return res.redirect('/Home/jcvipadmin');
}

// 登录状态检查（供前端轮询）
async function checkLoginStatus(req, res) {
  const isLogin = !!(req.session && req.session.adminUser);
  res.json({ isLogin });
}

module.exports = { requireLogin, checkLoginStatus };
