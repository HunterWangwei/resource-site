// =====================================================================
// Systeam 控制器：系统管理模块
// =====================================================================
const express = require('express');
const path = require('path');
const { query, queryOne, insert, execute } = require('../db');
const { parsePage, tableResult, ok, fail, hashPassword } = require('../util');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();
// 所有后台页面与接口都需登录
router.use(requireLogin);

// ===== 页面渲染（layui 管理页） =====
const pages = {
  '/SysConfig': 'sysconfig.html',
  '/MenuNav': 'menunav.html',
  '/Notice': 'notice.html',
  '/WxList': 'wxlist.html',
  '/QyWxList': 'qywxlist.html',
  '/daohang': 'daohang.html',
  '/baimingdan': 'baimingdan.html',
  '/FenxiangList': 'fenxiang.html',
  '/shengxiaotu': 'shengxiaotu.html',
  '/UserManage': 'usermanage.html',
  '/UserLog': 'userlog.html',
  '/IPLock': 'iplock.html',
  '/TelegramAdmin': 'telegram.html',
  '/GGzhutu': 'ggzhutu.html',
  '/EditPwd': 'editpwd.html',
  '/GoogleAuth': 'googleauth.html'
};
for (const [route, file] of Object.entries(pages)) {
  router.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, `../public/admin/pages/${file}`));
  });
}

// ===== 系统设置 =====
router.get('/getSysConfig', async (req, res) => {
  const row = await queryOne('SELECT * FROM sys_config ORDER BY id ASC LIMIT 1');
  res.json(ok(row || {}));
});

router.post('/saveSysConfig', async (req, res) => {
  const b = req.body;
  const existing = await queryOne('SELECT id FROM sys_config ORDER BY id ASC LIMIT 1');
  const fields = ['FSiteName','FSiteURL','FKeyWords','FDescription','FService','FAndroidUrl','FiOSUrl','FTJjs','Websitestatus','FIsWX','FIsQyWX','FIsGg','ImageToggle','FPingUrl','FMaintenanceTip'];
  const data = {};
  for (const f of fields) data[f] = b[f] !== undefined ? b[f] : '';
  if (existing) {
    const sets = fields.map(f => `${f} = ?`).join(', ');
    await query(`UPDATE sys_config SET ${sets} WHERE id = ?`, [...fields.map(f => data[f]), existing.id]);
  } else {
    await query(`INSERT INTO sys_config (${fields.join(',')}) VALUES (${fields.map(() => '?').join(',')})`, fields.map(f => data[f]));
  }
  res.json(ok({}, '保存成功'));
});

// ===== 公告中心 =====
router.get('/NoticeList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const kw = String(req.query.FName || req.body.FName || '').trim();
  let where = 'WHERE 1=1', params = [];
  if (kw) { where += ' AND title LIKE ?'; params.push(`%${kw}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM sys_notice ${where}`, params)).c;
  const list = await query(`SELECT * FROM sys_notice ${where} ORDER BY is_top DESC, sort ASC, id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveNotice', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_notice SET title=?, content=?, sort=?, status=?, is_top=? WHERE id=?',
      [b.title, b.content, b.sort || 0, b.status || 0, b.is_top || 0, b.id]);
  } else {
    await query('INSERT INTO sys_notice (title, content, sort, status, is_top) VALUES (?,?,?,?,?)',
      [b.title, b.content, b.sort || 0, b.status || 0, b.is_top || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delNotice', async (req, res) => {
  await query('DELETE FROM sys_notice WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 微信号管理 =====
router.get('/WxList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM sys_wx')).c;
  const list = await query('SELECT * FROM sys_wx ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveWx', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_wx SET wx_id=?, name=?, image=?, tip=?, sort=?, status=? WHERE id=?',
      [b.wx_id, b.name, b.image, b.tip, b.sort || 0, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO sys_wx (wx_id, name, image, tip, sort, status) VALUES (?,?,?,?,?,?)',
      [b.wx_id, b.name, b.image, b.tip, b.sort || 0, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delWx', async (req, res) => {
  await query('DELETE FROM sys_wx WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 企业微信管理 =====
router.get('/QyWxList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM sys_qywx')).c;
  const list = await query('SELECT * FROM sys_qywx ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveQyWx', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_qywx SET wx_id=?, name=?, image=?, tip=?, sort=?, status=? WHERE id=?',
      [b.wx_id, b.name, b.image, b.tip, b.sort || 0, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO sys_qywx (wx_id, name, image, tip, sort, status) VALUES (?,?,?,?,?,?)',
      [b.wx_id, b.name, b.image, b.tip, b.sort || 0, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delQyWx', async (req, res) => {
  await query('DELETE FROM sys_qywx WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 导航管理 =====
router.get('/daohangList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM sys_nav')).c;
  const list = await query('SELECT * FROM sys_nav ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveNav', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_nav SET name=?, url=?, icon=?, sort=?, status=? WHERE id=?',
      [b.name, b.url, b.icon, b.sort || 0, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO sys_nav (name, url, icon, sort, status) VALUES (?,?,?,?,?)',
      [b.name, b.url, b.icon, b.sort || 0, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delNav', async (req, res) => {
  await query('DELETE FROM sys_nav WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 前端白名单 =====
router.get('/baimingdanList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM sys_whitelist')).c;
  const list = await query('SELECT * FROM sys_whitelist ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveWhitelist', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_whitelist SET domain=?, remark=?, status=? WHERE id=?', [b.domain, b.remark, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO sys_whitelist (domain, remark, status) VALUES (?,?,?)', [b.domain, b.remark, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delWhitelist', async (req, res) => {
  await query('DELETE FROM sys_whitelist WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 分享地址 =====
router.get('/FenxiangList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM sys_share')).c;
  const list = await query('SELECT * FROM sys_share ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveShare', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_share SET title=?, url=?, remark=?, sort=?, status=? WHERE id=?', [b.title, b.url, b.remark, b.sort || 0, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO sys_share (title, url, remark, sort, status) VALUES (?,?,?,?,?)', [b.title, b.url, b.remark, b.sort || 0, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delShare', async (req, res) => {
  await query('DELETE FROM sys_share WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 广告寻宝 =====
router.get('/GGList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM sys_gg')).c;
  const list = await query('SELECT * FROM sys_gg ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveGG', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_gg SET title=?, image=?, url=?, sort=?, status=? WHERE id=?', [b.title, b.image, b.url, b.sort || 0, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO sys_gg (title, image, url, sort, status) VALUES (?,?,?,?,?)', [b.title, b.image, b.url, b.sort || 0, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delGG', async (req, res) => {
  await query('DELETE FROM sys_gg WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 用户管理 =====
router.get('/UserList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const kw = String(req.query.FName || req.body.FName || '').trim();
  let where = 'WHERE 1=1', params = [];
  if (kw) { where += ' AND (username LIKE ? OR nickname LIKE ?)'; params.push(`%${kw}%`, `%${kw}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM sys_user ${where}`, params)).c;
  const list = await query(`SELECT id, username, nickname, role, status, security_code, google_secret, last_login_ip, last_login_time, create_time FROM sys_user ${where} ORDER BY id ASC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveUser', async (req, res) => {
  const b = req.body;
  if (b.id) {
    const sets = ['nickname=?', 'role=?', 'status=?', 'security_code=?'];
    const vals = [b.nickname || '', b.role || 1, b.status || 0, b.security_code || ''];
    if (b.password) { sets.push('password=?'); vals.push(hashPassword(b.password)); }
    vals.push(b.id);
    await query(`UPDATE sys_user SET ${sets.join(',')} WHERE id=?`, vals);
  } else {
    if (!b.username || !b.password) return res.json(fail('用户名和密码不能为空'));
    const exist = await queryOne('SELECT id FROM sys_user WHERE username=?', [b.username]);
    if (exist) return res.json(fail('用户名已存在'));
    await query('INSERT INTO sys_user (username, password, security_code, nickname, role, status) VALUES (?,?,?,?,?,?)',
      [b.username, hashPassword(b.password), b.security_code || '', b.nickname || '', b.role || 1, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delUser', async (req, res) => {
  if (req.body.id == req.session.adminUser.id) return res.json(fail('不能删除当前登录账号'));
  await query('DELETE FROM sys_user WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 用户日志 =====
router.get('/UserLogList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM user_log')).c;
  const list = await query('SELECT * FROM user_log ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

// ===== 机器人 =====
router.get('/RobotList', async (req, res) => {
  const rows = await query('SELECT * FROM sys_robot ORDER BY id DESC');
  res.json(tableResult(rows.length, rows));
});

router.post('/saveRobot', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_robot SET bot_token=?, chat_id=?, enable=?, remark=? WHERE id=?', [b.bot_token, b.chat_id, b.enable || 0, b.remark, b.id]);
  } else {
    await query('INSERT INTO sys_robot (bot_token, chat_id, enable, remark) VALUES (?,?,?,?)', [b.bot_token, b.chat_id, b.enable || 0, b.remark]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delRobot', async (req, res) => {
  await query('DELETE FROM sys_robot WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 年份生肖图 =====
router.get('/shengxiaotuList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM cms_yearzodiac')).c;
  const list = await query('SELECT * FROM cms_yearzodiac ORDER BY year DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveYearZodiac', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE cms_yearzodiac SET year=?, zodiac=?, image=?, sort=? WHERE id=?', [b.year, b.zodiac, b.image, b.sort || 0, b.id]);
  } else {
    await query('INSERT INTO cms_yearzodiac (year, zodiac, image, sort) VALUES (?,?,?,?)', [b.year, b.zodiac, b.image, b.sort || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delYearZodiac', async (req, res) => {
  await query('DELETE FROM cms_yearzodiac WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 谷歌验证器 =====
router.get('/GoogleAuthInfo', async (req, res) => {
  const user = await queryOne('SELECT google_secret FROM sys_user WHERE id = ?', [req.session.adminUser.id]);
  res.json(ok(user || {}));
});

router.post('/saveGoogleAuth', async (req, res) => {
  const secret = String(req.body.secret || '').trim();
  await query('UPDATE sys_user SET google_secret = ? WHERE id = ?', [secret, req.session.adminUser.id]);
  res.json(ok({}, '保存成功'));
});

// ===== 菜单管理 =====
router.get('/MenuList', async (req, res) => {
  const rows = await query('SELECT * FROM sys_menu ORDER BY sort ASC, id ASC');
  res.json(tableResult(rows.length, rows));
});

router.post('/saveMenu', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE sys_menu SET parent_id=?, title=?, url=?, icon=?, sort=?, status=? WHERE id=?',
      [b.parent_id || 0, b.title, b.url, b.icon, b.sort || 0, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO sys_menu (parent_id, title, url, icon, sort, status) VALUES (?,?,?,?,?,?)',
      [b.parent_id || 0, b.title, b.url, b.icon, b.sort || 0, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delMenu', async (req, res) => {
  await query('DELETE FROM sys_menu WHERE id = ? OR parent_id = ?', [req.body.id, req.body.id]);
  res.json(ok({}, '删除成功'));
});

// ===== 类目管理 (cms_type) =====
router.get('/CMSTypeList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM cms_type')).c;
  const list = await query('SELECT * FROM cms_type ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveCMSType', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE cms_type SET parent_id=?, type_no=?, name=?, sort=?, status=? WHERE id=?',
      [b.parent_id || 0, b.type_no || 0, b.name, b.sort || 0, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO cms_type (parent_id, type_no, name, sort, status) VALUES (?,?,?,?,?)',
      [b.parent_id || 0, b.type_no || 0, b.name, b.sort || 0, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delCMSType', async (req, res) => {
  await query('DELETE FROM cms_type WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

module.exports = router;
