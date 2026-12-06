// =====================================================================
// 工具函数
// =====================================================================
const crypto = require('crypto');
const config = require('./config');

// 密码加密（与原系统兼容的简单散列，用于演示/复刻）
function hashPassword(pwd) {
  return crypto.createHash('md5').update(pwd + config.pwdSalt).digest('hex');
}

function md5(str) {
  return crypto.createHash('md5').update(String(str)).digest('hex');
}

function sha256(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex');
}

function now() {
  return new Date();
}

function fmtDate(d) {
  const t = d || new Date();
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, '0');
  const day = String(t.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function fmtDateTime(d) {
  const t = d || new Date();
  const y = t.getFullYear();
  const m = String(t.getMonth() + 1).padStart(2, '0');
  const day = String(t.getDate()).padStart(2, '0');
  const hh = String(t.getHours()).padStart(2, '0');
  const mm = String(t.getMinutes()).padStart(2, '0');
  const ss = String(t.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${day} ${hh}:${mm}:${ss}`;
}

// 分页参数解析（layui table 风格）
function parsePage(req) {
  const page = Math.max(1, parseInt(req.query.page || req.body.page || 1, 10));
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit || req.body.limit || 20, 10)));
  return { page, limit, offset: (page - 1) * limit };
}

// layui table 统一返回格式
function tableResult(count, list) {
  return { code: 0, msg: '', count, data: list };
}

function ok(data = {}, msg = '') {
  return { code: 0, msg, data };
}

function fail(msg = '操作失败', code = 1) {
  return { code, msg, data: null };
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  return req.socket.remoteAddress || '';
}

module.exports = {
  hashPassword, md5, sha256, now, fmtDate, fmtDateTime,
  parsePage, tableResult, ok, fail, getClientIp
};
