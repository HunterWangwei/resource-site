// =====================================================================
// Home 控制器：后台登录、主框架、菜单
// =====================================================================
const express = require('express');
const path = require('path');
const { query, queryOne } = require('../db');
const { hashPassword, getClientIp, tableResult } = require('../util');
const { requireLogin, checkLoginStatus } = require('../middleware/auth');

const router = express.Router();

// 后台登录页
router.get('/jcvipadmin', (req, res) => {
  if (req.session && req.session.adminUser) {
    return res.redirect('/Home/Main');
  }
  res.sendFile(path.join(__dirname, '../public/admin/login.html'));
});

// 登录第一步：账号密码校验
router.post('/CheckLoginStep1', async (req, res) => {
  const uName = String(req.body.uName || '').trim();
  const uPwd = String(req.body.uPwd || '').trim();
  if (!uName || !uPwd) return res.send('请输入用户名和密码');

  const user = await queryOne(
    'SELECT * FROM sys_user WHERE username = ? AND status = 0 LIMIT 1',
    [uName]
  );
  if (!user) return res.send('账号不存在或已被禁用');
  if (user.password !== hashPassword(uPwd)) return res.send('密码错误');

  // 保存临时登录信息到会话
  req.session.tempLogin = { userId: user.id, username: user.username };

  // 判断第二步验证方式
  if (user.google_secret) {
    return res.send('GOOGLE');
  }
  if (user.security_code) {
    return res.send('SECURITY');
  }
  // 无任何二次验证 → 直接通过
  req.session.adminUser = {
    id: user.id, username: user.username,
    nickname: user.nickname || user.username, role: user.role
  };
  req.session.tempLogin = null;
  await query('UPDATE sys_user SET last_login_ip=?, last_login_time=NOW() WHERE id=?', [getClientIp(req), user.id]);
  await query('INSERT INTO user_log (user_id, username, action, ip) VALUES (?,?,?,?)',
    [user.id, user.username, '登录后台(无二次验证)', getClientIp(req)]);
  return res.send('1');
});

// 登录第二步：安全码校验
router.post('/CheckLoginStep2', async (req, res) => {
  const uName = String(req.body.uName || '').trim();
  const uPwd = String(req.body.uPwd || '').trim();
  const securityCode = String(req.body.SecurityCode || '').trim();
  const googleCode = String(req.body.GoogleCode || '').trim();

  const user = await queryOne(
    'SELECT * FROM sys_user WHERE username = ? AND status = 0 LIMIT 1',
    [uName]
  );
  if (!user) return res.send('账号不存在或已被禁用');
  if (user.password !== hashPassword(uPwd)) return res.send('密码错误');

  // 谷歌验证
  if (user.google_secret) {
    if (!googleCode) return res.send('请输入谷歌验证码');
    if (!verifyGoogleCode(user.google_secret, googleCode)) return res.send('谷歌验证码错误');
  } else if (user.security_code) {
    // 仅当设置了安全码才校验
    if (!securityCode) return res.send('请输入安全码');
    if (user.security_code !== securityCode) return res.send('安全码错误');
  }
  // 若既没设谷歌密钥也没设安全码 → 只需账号密码即可登录

  // 登录成功
  req.session.adminUser = {
    id: user.id,
    username: user.username,
    nickname: user.nickname || user.username,
    role: user.role
  };
  req.session.tempLogin = null;

  await query(
    'UPDATE sys_user SET last_login_ip = ?, last_login_time = NOW() WHERE id = ?',
    [getClientIp(req), user.id]
  );
  await query(
    'INSERT INTO user_log (user_id, username, action, ip) VALUES (?,?,?,?)',
    [user.id, user.username, '登录后台', getClientIp(req)]
  );

  res.send('1');
});

// 谷歌验证码校验（TOTP 简化实现）
function verifyGoogleCode(secret, code) {
  const crypto = require('crypto');
  if (!/^\d{6}$/.test(code)) return false;
  // 简化 TOTP 实现（基于 base32 密钥 + 30s 时间窗）
  const base32 = require('../util/base32');
  const key = base32.decode(secret);
  const period = 30;
  const now = Math.floor(Date.now() / 1000);
  for (let offset = -1; offset <= 1; offset++) {
    const counter = Math.floor(now / period) + offset;
    const buf = Buffer.alloc(8);
    buf.writeUInt32BE(counter >>> 0, 4);
    const hmac = crypto.createHmac('sha1', key).update(buf).digest();
    const o = hmac[hmac.length - 1] & 0x0f;
    const bin = ((hmac[o] & 0x7f) << 24) | ((hmac[o + 1] & 0xff) << 16) | ((hmac[o + 2] & 0xff) << 8) | (hmac[o + 3] & 0xff);
    const otp = String(bin % 1000000).padStart(6, '0');
    if (otp === code) return true;
  }
  return false;
}

// 后台主框架
router.get('/Main', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin/main.html'));
});

// 欢迎页
router.get('/Welcome', requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/admin/welcome.html'));
});

// 菜单导航
router.post('/getMenuNav', requireLogin, async (req, res) => {
  const rows = await query('SELECT * FROM sys_menu WHERE status = 0 ORDER BY sort ASC, id ASC');
  // 构建树
  const parents = rows.filter(r => !r.parent_id);
  const children = rows.filter(r => r.parent_id);
  const data1 = parents.map(p => ({
    title: p.title,
    pIcon: p.icon,
    children: children.filter(c => c.parent_id === p.id).map(c => ({
      id: c.id,
      pName: c.title,
      pUrl: c.url,
      pIcon: c.icon
    }))
  }));
  res.json({ count: parents.length, data1 });
});

// 登录状态检查
router.post('/CheckLoginStatus', checkLoginStatus);

// 程序运行时间
router.get('/GetProgramRunTime', (req, res) => {
  res.send(String(Math.floor(process.uptime())));
});

// 退出登录
router.get('/Logout', (req, res) => {
  req.session.destroy(() => {});
  res.redirect('/Home/jcvipadmin');
});

// 修改密码
router.post('/ChangePwd', requireLogin, async (req, res) => {
  const oldPwd = String(req.body.oldPwd || '');
  const newPwd = String(req.body.newPwd || '');
  const user = await queryOne('SELECT * FROM sys_user WHERE id = ?', [req.session.adminUser.id]);
  if (!user) return res.json({ code: 1, msg: '用户不存在' });
  if (user.password !== hashPassword(oldPwd)) return res.json({ code: 1, msg: '原密码错误' });
  if (!newPwd || newPwd.length < 4) return res.json({ code: 1, msg: '新密码不能少于4位' });
  await query('UPDATE sys_user SET password = ? WHERE id = ?', [hashPassword(newPwd), user.id]);
  res.json({ code: 0, msg: '修改成功' });
});

module.exports = router;
